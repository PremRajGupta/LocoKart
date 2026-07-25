package com.ecommerce.service;

import com.ecommerce.dto.request.ProductRequest;
import com.ecommerce.dto.response.CategoryResponse;
import com.ecommerce.dto.response.PageResponse;
import com.ecommerce.dto.response.ProductResponse;
import com.ecommerce.entity.Category;
import com.ecommerce.entity.Product;
import com.ecommerce.exception.ResourceNotFoundException;
import com.ecommerce.repository.CategoryRepository;
import com.ecommerce.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final com.ecommerce.repository.ShopRepository shopRepository;
    private final NotificationService notificationService;

    public PageResponse<ProductResponse> getAllProducts(int page, int size, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("desc") 
                ? Sort.by(sortBy).descending() 
                : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<Product> productPage = productRepository.findByIsActiveTrue(pageable);

        return mapToPageResponse(productPage);
    }

    public ProductResponse getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        return mapToResponse(product);
    }

    public PageResponse<ProductResponse> getVendorProducts(int page, int size, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("desc") 
                ? Sort.by(sortBy).descending() 
                : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        String currentEmail = null;
        org.springframework.security.core.Authentication authentication = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof com.ecommerce.security.UserPrincipal) {
            currentEmail = ((com.ecommerce.security.UserPrincipal) authentication.getPrincipal()).getEmail();
        }

        if (currentEmail != null) {
            com.ecommerce.entity.Shop shop = shopRepository.findByOwnerEmail(currentEmail).orElse(null);
            if (shop != null) {
                Page<Product> productPage = productRepository.findByShopId(shop.getId(), pageable);
                return mapToPageResponse(productPage);
            }
        }
        // Return empty page if shop not found
        return mapToPageResponse(Page.empty(pageable));
    }

    public PageResponse<ProductResponse> searchProducts(String keyword, Long categoryId, 
            BigDecimal minPrice, BigDecimal maxPrice, String pincode, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Product> productPage = productRepository.searchProducts(keyword, categoryId, minPrice, maxPrice, pincode, pageable);
        return mapToPageResponse(productPage);
    }

    public PageResponse<ProductResponse> getProductsByShop(Long shopId, int page, int size, String sortBy, String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("desc") 
                ? Sort.by(sortBy).descending() 
                : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<Product> productPage = productRepository.findByShopIdAndIsActiveTrue(shopId, pageable);
        return mapToPageResponse(productPage);
    }

    @Transactional
    public ProductResponse createProduct(ProductRequest request) {
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseGet(() -> {
                    String catName = "General " + request.getCategoryId();
                    return categoryRepository.findByName(catName).orElseGet(() -> {
                        Category newCat = Category.builder().name(catName).description("Auto-created category").build();
                        return categoryRepository.save(newCat);
                    });
                });

        String currentEmail = null;
        org.springframework.security.core.Authentication authentication = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() instanceof com.ecommerce.security.UserPrincipal) {
            currentEmail = ((com.ecommerce.security.UserPrincipal) authentication.getPrincipal()).getEmail();
        }

        com.ecommerce.entity.Shop shop = null;
        if (currentEmail != null) {
            shop = shopRepository.findByOwnerEmail(currentEmail).orElse(null);
        }

        Product product = Product.builder()
                .name(request.getName())
                .description(request.getDescription())
                .price(request.getPrice())
                .stockQuantity(request.getStockQuantity())
                .imageUrl(request.getImageUrl())
                .category(category)
                .shop(shop)
                .isActive(request.getIsActive() != null ? request.getIsActive() : true)
                .build();

        Product saved = productRepository.save(product);
        log.info("Product created: {}", saved.getName());
        
        // Trigger global notification
        String notificationMessage = "New product '" + saved.getName() + "' added by " + shop.getName() + "!";
        notificationService.createGlobalNotification(notificationMessage, "/product/" + saved.getId());
        
        return mapToResponse(saved);
    }

    @Transactional
    public ProductResponse updateProduct(Long id, ProductRequest request) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + request.getCategoryId()));

        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setStockQuantity(request.getStockQuantity());
        product.setImageUrl(request.getImageUrl());
        product.setCategory(category);
        if (request.getIsActive() != null) {
            product.setActive(request.getIsActive());
        }

        Product updated = productRepository.save(product);
        log.info("Product updated: {}", updated.getName());
        return mapToResponse(updated);
    }

    @Transactional
    public void deleteProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        productRepository.delete(product);
        log.info("Product deleted: {}", id);
    }

    @Transactional
    public ProductResponse toggleProductStatus(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        product.setActive(!product.isActive());
        Product updated = productRepository.save(product);
        log.info("Product status toggled for id: {}. New status: {}", id, updated.isActive());
        return mapToResponse(updated);
    }

    @Transactional
    public ProductResponse updateProductImage(Long id, String imageUrl) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        product.setImageUrl(imageUrl);
        Product updated = productRepository.save(product);
        log.info("Product image updated: {}", id);
        return mapToResponse(updated);
    }

    private ProductResponse mapToResponse(Product product) {
        return ProductResponse.builder()
                .id(product.getId())
                .name(product.getName())
                .description(product.getDescription())
                .price(product.getPrice())
                .stockQuantity(product.getStockQuantity())
                .imageUrl(product.getImageUrl())
                .category(CategoryResponse.builder()
                        .id(product.getCategory().getId())
                        .name(product.getCategory().getName())
                        .description(product.getCategory().getDescription())
                        .createdAt(product.getCategory().getCreatedAt())
                        .build())
                .vendorName(product.getShop() != null ? product.getShop().getName() : "LocoKart Vendor")
                .shopId(product.getShop() != null ? product.getShop().getId() : null)
                .shopImageUrl(product.getShop() != null ? product.getShop().getImageUrl() : null)
                .isActive(product.isActive())
                .createdAt(product.getCreatedAt())
                .build();
    }

    private PageResponse<ProductResponse> mapToPageResponse(Page<Product> productPage) {
        return PageResponse.<ProductResponse>builder()
                .content(productPage.getContent().stream()
                        .map(this::mapToResponse)
                        .collect(Collectors.toList()))
                .pageNumber(productPage.getNumber())
                .pageSize(productPage.getSize())
                .totalElements(productPage.getTotalElements())
                .totalPages(productPage.getTotalPages())
                .last(productPage.isLast())
                .build();
    }
}