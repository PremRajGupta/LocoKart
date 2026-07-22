package com.ecommerce.repository;

import com.ecommerce.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    boolean existsByEmail(String email);

    Optional<User> findByEmail(String email);

    org.springframework.data.domain.Page<User> findByRole(com.ecommerce.entity.Role role, org.springframework.data.domain.Pageable pageable);
}
