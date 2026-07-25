package com.ecommerce.service;

import com.ecommerce.entity.Product;
import com.ecommerce.entity.Shop;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationService {

    private final JavaMailSender mailSender;
    private final com.ecommerce.repository.NotificationRepository notificationRepository;
    private final com.ecommerce.repository.ReadNotificationRepository readNotificationRepository;

    public java.util.List<com.ecommerce.entity.Notification> getLatestNotifications(String userEmail) {
        java.util.List<com.ecommerce.entity.Notification> allNotifications = notificationRepository.findTop20ByOrderByCreatedAtDesc();
        if (userEmail == null || userEmail.isEmpty()) {
            return allNotifications;
        }
        
        java.util.List<Long> readIds = readNotificationRepository.findReadNotificationIdsByUserEmail(userEmail);
        return allNotifications.stream()
                .filter(n -> !readIds.contains(n.getId()))
                .collect(java.util.stream.Collectors.toList());
    }

    @org.springframework.transaction.annotation.Transactional
    public void markAsRead(Long notificationId, String userEmail) {
        if (!readNotificationRepository.existsByUserEmailAndNotificationId(userEmail, notificationId)) {
            com.ecommerce.entity.ReadNotification readNotif = com.ecommerce.entity.ReadNotification.builder()
                    .userEmail(userEmail)
                    .notificationId(notificationId)
                    .build();
            readNotificationRepository.save(readNotif);
        }
    }

    @org.springframework.transaction.annotation.Transactional
    public void createGlobalNotification(String message, String link) {
        com.ecommerce.entity.Notification notification = com.ecommerce.entity.Notification.builder()
                .message(message)
                .link(link)
                .build();
        notificationRepository.save(notification);
        log.info("Created global notification: {}", message);
    }

    public void sendOrderNotificationToShopkeeper(Shop shop, Product product, String customerEmail, String deliveryAddress) {
        if (shop == null) {
            log.warn("Cannot send notification: Product does not belong to any shop.");
            return;
        }

        String shopkeeperEmail = shop.getOwnerEmail();
        
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom("rajroyhack@gmail.com");
            message.setTo(shopkeeperEmail);
            message.setSubject("URGENT: NEW ORDER - Deliver within 10 Minutes!");
            message.setText(
                "Hello " + shop.getName() + ",\n\n" +
                "You have received a new order for your product: " + product.getName() + ".\n\n" +
                "Customer Email: " + customerEmail + "\n" +
                "Delivery Address: " + deliveryAddress + "\n\n" +
                "Please prepare and deliver the order immediately.\n\n" +
                "Thank you,\nE-Shop Hyperlocal Team"
            );
            
            mailSender.send(message);
            log.info("Real Email notification sent successfully to: {}", shopkeeperEmail);
            
        } catch (Exception e) {
            log.error("Failed to send real email to: {}. Error: {}", shopkeeperEmail, e.getMessage());
        }
    }
}
