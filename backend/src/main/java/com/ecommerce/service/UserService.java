package com.ecommerce.service;

import com.ecommerce.dto.request.UpdateProfileRequest;
import com.ecommerce.dto.response.UserResponse;
import com.ecommerce.entity.User;
import com.ecommerce.repository.UserRepository;
import com.ecommerce.util.CurrentUser;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import com.ecommerce.security.UserPrincipal;
import com.ecommerce.entity.Role;
import com.ecommerce.entity.Admin;
import com.ecommerce.repository.AdminRepository;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final AdminRepository adminRepository;
    private final CurrentUser currentUser;

    public UserResponse getProfile() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        
        if (principal.getRole() == Role.ADMIN) {
            Admin admin = adminRepository.findById(principal.getId()).orElseThrow(() -> new RuntimeException("Vendor not found"));
            return mapAdminToUserResponse(admin);
        } else {
            User user = userRepository.findById(principal.getId()).orElseThrow(() -> new RuntimeException("User not found"));
            return mapToUserResponse(user);
        }
    }

    @Transactional
    public UserResponse updateProfile(UpdateProfileRequest request) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();

        if (principal.getRole() == Role.ADMIN) {
            Admin admin = adminRepository.findById(principal.getId()).orElseThrow(() -> new RuntimeException("Vendor not found"));
            if (request.getFullName() != null) {
                admin.setFullName(request.getFullName());
            }
            if (request.getPhoneNumber() != null) {
                admin.setPhoneNumber(request.getPhoneNumber());
            }
            if (request.getShopLocation() != null) {
                admin.setShopLocation(request.getShopLocation());
            }
            if (request.getProfileImageUrl() != null) {
                admin.setProfileImageUrl(request.getProfileImageUrl());
            }
            Admin updatedAdmin = adminRepository.save(admin);
            log.info("Profile updated for vendor: {}", updatedAdmin.getEmail());
            return mapAdminToUserResponse(updatedAdmin);
        } else {
            User user = userRepository.findById(principal.getId()).orElseThrow(() -> new RuntimeException("User not found"));
            if (request.getFullName() != null) {
                user.setFullName(request.getFullName());
            }
            if (request.getPhoneNumber() != null) {
                user.setPhoneNumber(request.getPhoneNumber());
            }
            User updatedUser = userRepository.save(user);
            log.info("Profile updated for user: {}", updatedUser.getEmail());
            return mapToUserResponse(updatedUser);
        }
    }

    public com.ecommerce.dto.response.PageResponse<UserResponse> getUsersByRole(com.ecommerce.entity.Role role, int page, int size) {
        org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(page, size, org.springframework.data.domain.Sort.by("createdAt").descending());
        org.springframework.data.domain.Page<User> usersPage = userRepository.findByRole(role, pageable);
        
        java.util.List<UserResponse> content = usersPage.getContent().stream()
                .map(this::mapToUserResponse)
                .collect(java.util.stream.Collectors.toList());
                
        return com.ecommerce.dto.response.PageResponse.<UserResponse>builder()
                .content(content)
                .pageNumber(usersPage.getNumber())
                .pageSize(usersPage.getSize())
                .totalElements(usersPage.getTotalElements())
                .totalPages(usersPage.getTotalPages())
                .last(usersPage.isLast())
                .build();
    }

    @Transactional
    public UserResponse toggleUserStatus(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new com.ecommerce.exception.ResourceNotFoundException("User not found"));
        
        user.setActive(!user.isActive());
        User updatedUser = userRepository.save(user);
        log.info("Status toggled for user: {} to active: {}", user.getEmail(), user.isActive());
        
        return mapToUserResponse(updatedUser);
    }

    @Transactional
    public void deleteUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new com.ecommerce.exception.ResourceNotFoundException("User not found"));
        userRepository.delete(user);
        log.info("Deleted user: {}", user.getEmail());
    }

    private UserResponse mapToUserResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .phoneNumber(user.getPhoneNumber())
                .shopName(user.getShopName())
                .role(user.getRole())
                .isActive(user.isActive())
                .createdAt(user.getCreatedAt())
                .build();
    }

    private UserResponse mapAdminToUserResponse(Admin admin) {
        return UserResponse.builder()
                .id(admin.getId())
                .fullName(admin.getFullName())
                .email(admin.getEmail())
                .phoneNumber(admin.getPhoneNumber())
                .shopName(admin.getShopName())
                .shopLocation(admin.getShopLocation())
                .profileImageUrl(admin.getProfileImageUrl())
                .role(Role.ADMIN)
                .isActive(true)
                .createdAt(admin.getCreatedAt())
                .build();
    }
}