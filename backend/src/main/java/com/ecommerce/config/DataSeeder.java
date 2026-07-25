package com.ecommerce.config;

import com.ecommerce.entity.Admin;
import com.ecommerce.repository.AdminRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        if (!adminRepository.existsByEmail("superadmin@locokart.com")) {
            Admin superAdmin = Admin.builder()
                    .fullName("LocoKart Super Admin")
                    .email("superadmin@locokart.com")
                    .password(passwordEncoder.encode("admin"))
                    .phoneNumber("0000000000")
                    .shopName("LocoKart HQ")
                    .build();
            adminRepository.save(superAdmin);
            System.out.println("Super Admin seeded successfully!");
        }
    }
}
