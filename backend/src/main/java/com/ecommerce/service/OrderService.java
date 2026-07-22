package com.ecommerce.service;

import com.ecommerce.dto.request.CheckoutRequest;
import com.ecommerce.dto.request.OrderStatusRequest;
import com.ecommerce.dto.response.OrderItemResponse;
import com.ecommerce.dto.response.OrderResponse;
import com.ecommerce.dto.response.PageResponse;
import com.ecommerce.entity.*;
import com.ecommerce.exception.BadRequestException;
import com.ecommerce.exception.ResourceNotFoundException;
import com.ecommerce.repository.CartRepository;
import com.ecommerce.repository.OrderRepository;
import com.ecommerce.repository.ProductRepository;
import com.ecommerce.repository.ShopRepository;
import com.ecommerce.util.CurrentUser;
import com.ecommerce.util.OrderNumberGenerator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final ProductRepository productRepository;
    private final ShopRepository shopRepository;
    private final CurrentUser currentUser;
    private final OrderNumberGenerator orderNumberGenerator;

    @Transactional
    public List<OrderResponse> checkout(CheckoutRequest request) {
        User user = currentUser.getCurrentUser();
        Cart cart = cartRepository.findByUserId(user.getId())
                .orElseThrow(() -> new BadRequestException("Cart is empty"));

        if (cart.getCartItems().isEmpty()) {
            throw new BadRequestException("Cart is empty");
        }

        // Validate all products have a shop
        for (CartItem item : cart.getCartItems()) {
            if (item.getProduct().getShop() == null) {
                throw new BadRequestException("Product " + item.getProduct().getName() + " does not belong to a shop.");
            }
        }

        // Group cart items by shop
        Map<Shop, List<CartItem>> itemsByShop = cart.getCartItems().stream()
                .collect(Collectors.groupingBy(item -> item.getProduct().getShop()));

        List<Order> createdOrders = new ArrayList<>();

        for (Map.Entry<Shop, List<CartItem>> entry : itemsByShop.entrySet()) {
            Shop shop = entry.getKey();
            List<CartItem> shopItems = entry.getValue();

            BigDecimal totalAmount = BigDecimal.ZERO;
            for (CartItem cartItem : shopItems) {
                Product product = cartItem.getProduct();
                if (product.getStockQuantity() < cartItem.getQuantity()) {
                    throw new BadRequestException("Insufficient stock for product: " + product.getName());
                }
                totalAmount = totalAmount.add(product.getPrice().multiply(BigDecimal.valueOf(cartItem.getQuantity())));
            }

            Order order = Order.builder()
                    .orderNumber(orderNumberGenerator.generateOrderNumber())
                    .user(user)
                    .shop(shop)
                    .status(OrderStatus.PENDING)
                    .totalAmount(totalAmount)
                    .deliveryAddress(request.getDeliveryAddress())
                    .deliveryPincode(request.getDeliveryPincode())
                    .customerPhone(request.getCustomerPhone())
                    .mapLocation(request.getMapLocation())
                    .build();

            for (CartItem cartItem : shopItems) {
                Product product = cartItem.getProduct();
                
                // Reduce stock
                product.setStockQuantity(product.getStockQuantity() - cartItem.getQuantity());
                productRepository.save(product);

                // Create order item
                OrderItem orderItem = OrderItem.builder()
                        .order(order)
                        .product(product)
                        .quantity(cartItem.getQuantity())
                        .unitPrice(product.getPrice())
                        .subtotal(product.getPrice().multiply(BigDecimal.valueOf(cartItem.getQuantity())))
                        .build();
                
                order.getOrderItems().add(orderItem);
            }

            createdOrders.add(orderRepository.save(order));
        }

        // Clear cart
        cart.getCartItems().clear();
        cartRepository.save(cart);

        log.info("Checkout completed. Created {} orders for user: {}", createdOrders.size(), user.getEmail());
        return createdOrders.stream().map(this::mapToOrderResponse).collect(Collectors.toList());
    }

    public List<OrderResponse> getMyOrders() {
        User user = currentUser.getCurrentUser();
        return orderRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(this::mapToOrderResponse)
                .collect(Collectors.toList());
    }

    public List<OrderResponse> getVendorOrders() {
        String currentEmail = null;
        org.springframework.security.core.Authentication authentication = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof com.ecommerce.security.UserPrincipal) {
            currentEmail = ((com.ecommerce.security.UserPrincipal) authentication.getPrincipal()).getEmail();
        }
        
        if (currentEmail == null) {
            return new java.util.ArrayList<>();
        }
        
        Shop shop = shopRepository.findByOwnerEmail(currentEmail).orElse(null);
                
        if (shop != null) {
            return orderRepository.findByShopIdOrderByCreatedAtDesc(shop.getId()).stream()
                    .map(this::mapToOrderResponse)
                    .collect(Collectors.toList());
        }
        // Return empty list if shop not found for this vendor
        return new java.util.ArrayList<>();
    }

    public OrderResponse getOrderById(Long id) {
        String currentEmail = null;
        Long currentUserId = null;
        org.springframework.security.core.Authentication authentication = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof com.ecommerce.security.UserPrincipal) {
            currentEmail = ((com.ecommerce.security.UserPrincipal) authentication.getPrincipal()).getEmail();
            currentUserId = ((com.ecommerce.security.UserPrincipal) authentication.getPrincipal()).getId();
        }

        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + id));

        boolean isCustomer = currentUserId != null && order.getUser().getId().equals(currentUserId);
        boolean isVendor = currentEmail != null && order.getShop() != null && order.getShop().getOwnerEmail().equals(currentEmail);

        if (!isCustomer && !isVendor) {
            throw new BadRequestException("You don't have permission to view this order");
        }

        return mapToOrderResponse(order);
    }

    public PageResponse<OrderResponse> getAllOrders(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Order> orderPage = orderRepository.findAllByOrderByCreatedAtDesc(pageable);
        return PageResponse.<OrderResponse>builder()
                .content(orderPage.getContent().stream()
                        .map(this::mapToOrderResponse)
                        .collect(Collectors.toList()))
                .pageNumber(orderPage.getNumber())
                .pageSize(orderPage.getSize())
                .totalElements(orderPage.getTotalElements())
                .totalPages(orderPage.getTotalPages())
                .last(orderPage.isLast())
                .build();
    }

    @Transactional
    public OrderResponse updateOrderStatus(Long id, OrderStatusRequest request) {
        String currentEmail = null;
        org.springframework.security.core.Authentication authentication = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof com.ecommerce.security.UserPrincipal) {
            currentEmail = ((com.ecommerce.security.UserPrincipal) authentication.getPrincipal()).getEmail();
        }

        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + id));

        boolean isVendor = currentEmail != null && order.getShop() != null && order.getShop().getOwnerEmail().equals(currentEmail);
        if (!isVendor) {
            throw new BadRequestException("You don't have permission to update this order");
        }// }

        order.setStatus(request.getStatus());
        if (request.getEstimatedDeliveryMinutes() != null) {
            order.setEstimatedDeliveryTime(java.time.LocalDateTime.now().plusMinutes(request.getEstimatedDeliveryMinutes()));
        }
        Order updated = orderRepository.save(order);
        log.info("Order status updated: {} -> {}", order.getOrderNumber(), request.getStatus());
        return mapToOrderResponse(updated);
    }

    @Transactional
    public void deleteOrder(Long id) {
        String currentEmail = null;
        org.springframework.security.core.Authentication authentication = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof com.ecommerce.security.UserPrincipal) {
            currentEmail = ((com.ecommerce.security.UserPrincipal) authentication.getPrincipal()).getEmail();
        }

        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + id));

        boolean isVendor = currentEmail != null && order.getShop() != null && order.getShop().getOwnerEmail().equals(currentEmail);
        if (!isVendor) {
            throw new BadRequestException("You don't have permission to delete this order");
        }

        if (order.getStatus() == OrderStatus.CANCELLED) {
            order.setStatus(OrderStatus.ARCHIVED_CANCELLED);
        } else {
            order.setStatus(OrderStatus.ARCHIVED);
        }
        orderRepository.save(order);
        log.info("Order archived (deleted by vendor): {}", order.getOrderNumber());
    }

    private OrderResponse mapToOrderResponse(Order order) {
        List<OrderItemResponse> items = order.getOrderItems().stream()
                .map(this::mapToOrderItemResponse)
                .collect(Collectors.toList());

        return OrderResponse.builder()
                .id(order.getId())
                .orderNumber(order.getOrderNumber())
                .customerName(order.getUser().getFullName())
                .shopName(order.getShop() != null ? order.getShop().getName() : "Unknown Shop")
                .shopId(order.getShop() != null ? order.getShop().getId() : null)
                .status(order.getStatus())
                .totalAmount(order.getTotalAmount())
                .deliveryAddress(order.getDeliveryAddress())
                .deliveryPincode(order.getDeliveryPincode())
                .customerPhone(order.getCustomerPhone())
                .mapLocation(order.getMapLocation())
                .items(items)
                .createdAt(order.getCreatedAt())
                .updatedAt(order.getUpdatedAt())
                .estimatedDeliveryTime(order.getEstimatedDeliveryTime())
                .build();
    }

    private OrderItemResponse mapToOrderItemResponse(OrderItem orderItem) {
        Product product = orderItem.getProduct();
        return OrderItemResponse.builder()
                .id(orderItem.getId())
                .productId(product.getId())
                .productName(product.getName())
                .productImageUrl(product.getImageUrl())
                .quantity(orderItem.getQuantity())
                .unitPrice(orderItem.getUnitPrice())
                .subtotal(orderItem.getSubtotal())
                .build();
    }
}