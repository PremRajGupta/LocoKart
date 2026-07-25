package com.ecommerce.dto.response;

import com.ecommerce.entity.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserResponse {

    private Long id;
    private String fullName;
    private String email;
    private String phoneNumber;
    private String shopName;
    private String shopLocation;
    private String profileImageUrl;
    private Role role;
    private boolean isActive;
    private LocalDateTime createdAt;
}
