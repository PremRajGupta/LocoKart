package com.ecommerce.util;

import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.atomic.AtomicInteger;

@Component
public class OrderNumberGenerator {

    private static final AtomicInteger counter = new AtomicInteger(0);

    public String generateOrderNumber() {
        String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));
        int count = counter.incrementAndGet() % 10000;
        return "ORD-" + timestamp + String.format("%04d", count);
    }
}