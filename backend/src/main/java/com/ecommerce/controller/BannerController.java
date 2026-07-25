package com.ecommerce.controller;

import com.ecommerce.dto.request.BannerDto;
import com.ecommerce.dto.response.ApiResponse;
import com.ecommerce.entity.Banner;
import com.ecommerce.repository.BannerRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Tag(name = "Banners", description = "Banner Management APIs")
public class BannerController {

    private final BannerRepository bannerRepository;

    @GetMapping("/banners")
    @Operation(summary = "Get all banners")
    public ResponseEntity<ApiResponse<List<Banner>>> getAllBanners() {
        return ResponseEntity.ok(ApiResponse.success(bannerRepository.findAll()));
    }

    @PutMapping("/admin/banners")
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Update or create a banner (Admin only)")
    public ResponseEntity<ApiResponse<Banner>> updateBanner(@RequestBody BannerDto dto) {
        Banner banner = bannerRepository.findByPosition(dto.getPosition()).orElseGet(() -> 
            Banner.builder().position(dto.getPosition()).build()
        );

        banner.setSubtitle(dto.getSubtitle());
        banner.setTitle(dto.getTitle());
        banner.setDescription(dto.getDescription());
        banner.setButtonText(dto.getButtonText());
        banner.setImageUrl(dto.getImageUrl());
        banner.setLink(dto.getLink());

        return ResponseEntity.ok(ApiResponse.success(bannerRepository.save(banner)));
    }
}
