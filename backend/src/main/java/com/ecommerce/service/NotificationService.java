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
