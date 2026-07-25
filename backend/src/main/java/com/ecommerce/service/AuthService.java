package com.ecommerce.service;

import com.ecommerce.dto.request.LoginRequest;
import com.ecommerce.dto.request.RegisterRequest;
import com.ecommerce.dto.request.ForgotPasswordRequest;
import com.ecommerce.dto.request.ResetPasswordRequest;
import com.ecommerce.dto.response.AuthResponse;
import com.ecommerce.entity.Role;
import com.ecommerce.entity.User;
import com.ecommerce.exception.BadRequestException;
import com.ecommerce.entity.Admin;
import com.ecommerce.repository.AdminRepository;
import com.ecommerce.repository.UserRepository;
import com.ecommerce.repository.ShopRepository;
import com.ecommerce.entity.Shop;
import com.ecommerce.security.JwtTokenProvider;
import com.ecommerce.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final AdminRepository adminRepository;
    private final ShopRepository shopRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail()) || adminRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email already registered. Please use a different email.");
        }

        User user = User.builder()
                .fullName(request.getFullName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .phoneNumber(request.getPhoneNumber())
                .pincode(request.getPincode())
                .address(request.getAddress())
                .shopLocation(request.getShopLocation())
                .role(Role.CUSTOMER)
                .build();

        User savedUser = userRepository.save(user);
        log.info("User registered successfully: {}", savedUser.getEmail());

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));

        String token = jwtTokenProvider.generateToken(authentication);

        return AuthResponse.builder()
                .token(token)
                .userId(savedUser.getId())
                .fullName(savedUser.getFullName())
                .email(savedUser.getEmail())
                .role(savedUser.getRole())
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));

        String token = jwtTokenProvider.generateToken(authentication);
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();

        log.info("User logged in: {}", principal.getEmail());

        return AuthResponse.builder()
                .token(token)
                .userId(principal.getId())
                .fullName(principal.getFullName())
                .email(principal.getEmail())
                .role(principal.getRole())
                .build();
    }

    @Transactional
    public AuthResponse adminRegister(RegisterRequest request) {
        if (adminRepository.existsByEmail(request.getEmail()) || userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email already registered. Please use a different email.");
        }

        Admin admin = Admin.builder()
                .fullName(request.getFullName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .phoneNumber(request.getPhoneNumber())
                .shopName(request.getShopName())
                .pincode(request.getPincode())
                .address(request.getAddress())
                .shopLocation(request.getShopLocation())
                .build();

        Admin savedAdmin = adminRepository.save(admin);
        log.info("Admin registered successfully: {}", savedAdmin.getEmail());

        // Create Shop for Vendor
        if (request.getShopName() != null && !request.getShopName().isEmpty()) {
            Shop shop = Shop.builder()
                    .name(request.getShopName())
                    .pincode(request.getPincode())
                    .address(request.getAddress())
                    .ownerEmail(savedAdmin.getEmail())
                    .build();
            shopRepository.save(shop);
            log.info("Shop created for admin: {}", shop.getName());
        }

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));

        String token = jwtTokenProvider.generateToken(authentication);

        return AuthResponse.builder()
                .token(token)
                .userId(savedAdmin.getId())
                .fullName(savedAdmin.getFullName())
                .email(savedAdmin.getEmail())
                .role(Role.ADMIN)
                .shopName(savedAdmin.getShopName())
                .shopImageUrl(null)
                .build();
    }

    public AuthResponse adminLogin(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));

        String token = jwtTokenProvider.generateToken(authentication);
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();

        if (principal.getRole() != Role.ADMIN) {
            throw new BadRequestException("Access Denied: Not an admin");
        }

        log.info("Admin logged in: {}", principal.getEmail());

        Admin admin = adminRepository.findByEmail(principal.getEmail()).orElse(null);
        Shop shop = shopRepository.findByOwnerEmail(principal.getEmail()).orElse(null);

        return AuthResponse.builder()
                .token(token)
                .userId(principal.getId())
                .fullName(principal.getFullName())
                .email(principal.getEmail())
                .role(principal.getRole())
                .shopName(shop != null ? shop.getName() : (admin != null ? admin.getShopName() : null))
                .shopImageUrl(shop != null && shop.getImageUrl() != null ? shop.getImageUrl() : (admin != null ? admin.getProfileImageUrl() : null))
                .build();
    }

    public void forgotPassword(ForgotPasswordRequest request) {
        boolean userExists = userRepository.existsByEmail(request.getEmail());
        boolean adminExists = adminRepository.existsByEmail(request.getEmail());

        if (!userExists && !adminExists) {
            throw new BadRequestException("No account found with this email.");
        }
        // For Option 1 (Demo), we just confirm the email exists.
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            User user = userRepository.findByEmail(request.getEmail()).orElseThrow(() -> new BadRequestException("User not found"));
            user.setPassword(passwordEncoder.encode(request.getNewPassword()));
            userRepository.save(user);
        } else if (adminRepository.existsByEmail(request.getEmail())) {
            Admin admin = adminRepository.findByEmail(request.getEmail()).orElseThrow(() -> new BadRequestException("Admin not found"));
            admin.setPassword(passwordEncoder.encode(request.getNewPassword()));
            adminRepository.save(admin);
        } else {
            throw new BadRequestException("No account found with this email.");
        }
        log.info("Password reset successful for: {}", request.getEmail());
    }
}