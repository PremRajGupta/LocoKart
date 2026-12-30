package com.ecommerce.repository;

import com.ecommerce.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;

public interface ProductRepository extends JpaRepository<Product, Long> {

    @Query(value = "SELECT p FROM Product p " +
            "LEFT JOIN FETCH p.shop s " +
            "LEFT JOIN FETCH p.category c " +
            "WHERE p.isActive = true " +
            "AND EXISTS (SELECT a FROM Admin a WHERE a.email = s.ownerEmail AND a.active = true) " +
            "AND (:keyword IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
            "OR LOWER(p.description) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
            "AND (:categoryId IS NULL OR c.id = :categoryId) " +
            "AND (:minPrice IS NULL OR p.price >= :minPrice) " +
            "AND (:maxPrice IS NULL OR p.price <= :maxPrice) " +
            "AND (:pincode IS NULL OR s.pincode = :pincode)",
            countQuery = "SELECT COUNT(p) FROM Product p " +
            "LEFT JOIN p.shop s " +
            "WHERE p.isActive = true " +
            "AND EXISTS (SELECT a FROM Admin a WHERE a.email = s.ownerEmail AND a.active = true) " +
            "AND (:keyword IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
            "OR LOWER(p.description) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
            "AND (:categoryId IS NULL OR p.category.id = :categoryId) " +
            "AND (:minPrice IS NULL OR p.price >= :minPrice) " +
            "AND (:maxPrice IS NULL OR p.price <= :maxPrice) " +
            "AND (:pincode IS NULL OR s.pincode = :pincode)")
    Page<Product> searchProducts(
            @Param("keyword") String keyword,
            @Param("categoryId") Long categoryId,
            @Param("minPrice") BigDecimal minPrice,
            @Param("maxPrice") BigDecimal maxPrice,
            @Param("pincode") String pincode,
            Pageable pageable);

    @Query(value = "SELECT p FROM Product p " +
            "LEFT JOIN FETCH p.shop s " +
            "LEFT JOIN FETCH p.category c " +
            "WHERE p.isActive = true " +
            "AND EXISTS (SELECT a FROM Admin a WHERE a.email = s.ownerEmail AND a.active = true)",
            countQuery = "SELECT COUNT(p) FROM Product p " +
            "LEFT JOIN p.shop s " +
            "WHERE p.isActive = true " +
            "AND EXISTS (SELECT a FROM Admin a WHERE a.email = s.ownerEmail AND a.active = true)")
    Page<Product> findByIsActiveTrue(Pageable pageable);
    
    Page<Product> findByShopId(Long shopId, Pageable pageable);
    
    @Query(value = "SELECT p FROM Product p " +
            "LEFT JOIN FETCH p.shop s " +
            "LEFT JOIN FETCH p.category c " +
            "WHERE p.isActive = true AND s.id = :shopId " +
            "AND EXISTS (SELECT a FROM Admin a WHERE a.email = s.ownerEmail AND a.active = true)",
            countQuery = "SELECT COUNT(p) FROM Product p " +
            "LEFT JOIN p.shop s " +
            "WHERE p.isActive = true AND s.id = :shopId " +
            "AND EXISTS (SELECT a FROM Admin a WHERE a.email = s.ownerEmail AND a.active = true)")
    Page<Product> findByShopIdAndIsActiveTrue(@Param("shopId") Long shopId, Pageable pageable);

    Long countByShopId(Long shopId);
    
    @Query("SELECT COUNT(p) FROM Product p WHERE p.shop.id = :shopId AND p.stockQuantity <= 0")
    Long countOutOfStockByShopId(@Param("shopId") Long shopId);
}
