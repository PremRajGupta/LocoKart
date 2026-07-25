package com.ecommerce.controller;

import com.ecommerce.dto.request.PlatformSettingDto;
import com.ecommerce.dto.response.ApiResponse;
import com.ecommerce.entity.PlatformSetting;
import com.ecommerce.repository.PlatformSettingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class PlatformSettingController {

    private final PlatformSettingRepository platformSettingRepository;

    @GetMapping("/settings")
    public ResponseEntity<ApiResponse<PlatformSetting>> getSettings() {
        PlatformSetting setting = platformSettingRepository.findAll().stream().findFirst().orElseGet(() -> {
            PlatformSetting defaultSetting = PlatformSetting.builder()
                    .supportEmail("support@locokart.com")
                    .supportPhone("+91 1800-123-4567")
                    .faqUrl("/faqs")
                    .contactMessage("Drop us an email and we'll get back to you within 24 hours.")
                    .build();
            return platformSettingRepository.save(defaultSetting);
        });
        return ResponseEntity.ok(ApiResponse.success("Settings fetched successfully", setting));
    }

    @PutMapping("/admin/settings")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PlatformSetting>> updateSettings(@RequestBody PlatformSettingDto dto) {
        PlatformSetting setting = platformSettingRepository.findAll().stream().findFirst().orElseGet(() -> new PlatformSetting());
        setting.setSupportEmail(dto.getSupportEmail());
        setting.setSupportPhone(dto.getSupportPhone());
        setting.setFaqUrl(dto.getFaqUrl());
        setting.setContactMessage(dto.getContactMessage());
        PlatformSetting savedSetting = platformSettingRepository.save(setting);
        return ResponseEntity.ok(ApiResponse.success("Settings updated successfully", savedSetting));
    }
}
