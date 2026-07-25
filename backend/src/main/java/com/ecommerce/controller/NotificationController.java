package com.ecommerce.controller;

import com.ecommerce.dto.response.ApiResponse;
import com.ecommerce.entity.Notification;
import com.ecommerce.service.NotificationService;
import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping
    @Operation(summary = "Get latest unread global notifications for user")
    public ResponseEntity<ApiResponse<List<Notification>>> getLatestNotifications(java.security.Principal principal) {
        String email = principal != null ? principal.getName() : null;
        return ResponseEntity.ok(ApiResponse.success(notificationService.getLatestNotifications(email)));
    }

    @org.springframework.web.bind.annotation.PostMapping("/{id}/read")
    @Operation(summary = "Mark notification as read for user")
    public ResponseEntity<ApiResponse<String>> markAsRead(@org.springframework.web.bind.annotation.PathVariable Long id, java.security.Principal principal) {
        if (principal != null) {
            notificationService.markAsRead(id, principal.getName());
        }
        return ResponseEntity.ok(ApiResponse.success("Marked as read"));
    }
}
