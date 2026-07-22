package com.ecommerce.controller;

import com.ecommerce.dto.response.ApiResponse;
import com.ecommerce.entity.Shop;
import com.ecommerce.repository.ShopRepository;
import com.ecommerce.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/shops")
@RequiredArgsConstructor
@Tag(name = "Shop API", description = "Shop management endpoints")
public class ShopController {

    private final ShopRepository shopRepository;

    @PutMapping("/me/image")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update shop image URL")
    public ResponseEntity<ApiResponse<String>> updateShopImage(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @RequestBody Map<String, String> payload) {
            
        String imageUrl = payload.get("imageUrl");

        Shop shop = shopRepository.findByOwnerEmail(currentUser.getEmail())
                .orElseThrow(() -> new RuntimeException("Shop not found for current vendor"));

        shop.setImageUrl(imageUrl);
        shopRepository.save(shop);

        return ResponseEntity.ok(ApiResponse.<String>builder()
                .success(true)
                .message("Shop image updated successfully")
                .data(imageUrl)
                .build());
    }
}
