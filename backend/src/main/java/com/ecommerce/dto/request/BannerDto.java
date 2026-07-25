package com.ecommerce.dto.request;

import lombok.Data;

@Data
public class BannerDto {
    private String position;
    private String subtitle;
    private String title;
    private String description;
    private String buttonText;
    private String imageUrl;
    private String link;
}
