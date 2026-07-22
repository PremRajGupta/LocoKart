package com.ecommerce.controller;

import com.ecommerce.dto.request.OrderStatusRequest;
import com.ecommerce.dto.response.ApiResponse;
import com.ecommerce.dto.response.OrderResponse;
import com.ecommerce.dto.response.PageResponse;
import com.ecommerce.service.OrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Admin", description = "Admin APIs")
public class AdminController {
    private final OrderService orderService;
    private final com.ecommerce.service.UserService userService;
    private final com.ecommerce.repository.AdminRepository adminRepository;

    @GetMapping("/orders")
    @Operation(summary = "View all orders (Admin only)")
    public ResponseEntity<ApiResponse<PageResponse<OrderResponse>>> getAllOrders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        PageResponse<OrderResponse> orders = orderService.getAllOrders(page, size);
        return ResponseEntity.ok(ApiResponse.<PageResponse<OrderResponse>>success(orders));
    }

    @PutMapping("/orders/{id}/status")
    @Operation(summary = "Update order status (Admin only)")
    public ResponseEntity<ApiResponse<OrderResponse>> updateOrderStatus(@PathVariable Long id,
            @Valid @RequestBody OrderStatusRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Order status updated", 
                orderService.updateOrderStatus(id, request)));
    }

    @GetMapping("/users")
    @Operation(summary = "View users by role (Admin only)")
    public ResponseEntity<ApiResponse<PageResponse<com.ecommerce.dto.response.UserResponse>>> getUsersByRole(
            @RequestParam com.ecommerce.entity.Role role,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.success(userService.getUsersByRole(role, page, size)));
    }

    @GetMapping("/vendors")
    @Operation(summary = "View all vendors (Admin only)")
    public ResponseEntity<ApiResponse<java.util.List<com.ecommerce.entity.Admin>>> getAllVendors() {
        return ResponseEntity.ok(ApiResponse.success(adminRepository.findAll()));
    }

    @PutMapping("/users/{id}/status")
    @Operation(summary = "Toggle user active status (Admin only)")
    public ResponseEntity<ApiResponse<com.ecommerce.dto.response.UserResponse>> toggleUserStatus(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("User status toggled", userService.toggleUserStatus(id)));
    }

    @PutMapping("/vendors/{id}/status")
    @Operation(summary = "Toggle vendor active status (Admin only)")
    public ResponseEntity<ApiResponse<com.ecommerce.entity.Admin>> toggleVendorStatus(@PathVariable Long id) {
        com.ecommerce.entity.Admin admin = adminRepository.findById(id)
                .orElseThrow(() -> new com.ecommerce.exception.ResourceNotFoundException("Vendor not found"));
        admin.setActive(!admin.isActive());
        return ResponseEntity.ok(ApiResponse.success("Vendor status toggled", adminRepository.save(admin)));
    }

    @DeleteMapping("/users/{id}")
    @Operation(summary = "Delete user (Admin only)")
    public ResponseEntity<ApiResponse<Void>> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.ok(ApiResponse.success("User deleted successfully", null));
    }

    @DeleteMapping("/vendors/{id}")
    @Operation(summary = "Delete vendor (Admin only)")
    public ResponseEntity<ApiResponse<Void>> deleteVendor(@PathVariable Long id) {
        adminRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.success("Vendor deleted successfully", null));
    }
}