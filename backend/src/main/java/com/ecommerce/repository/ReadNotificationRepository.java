package com.ecommerce.repository;

import com.ecommerce.entity.ReadNotification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReadNotificationRepository extends JpaRepository<ReadNotification, Long> {
    
    @Query("SELECT r.notificationId FROM ReadNotification r WHERE r.userEmail = :email")
    List<Long> findReadNotificationIdsByUserEmail(@Param("email") String email);
    
    boolean existsByUserEmailAndNotificationId(String userEmail, Long notificationId);
}
