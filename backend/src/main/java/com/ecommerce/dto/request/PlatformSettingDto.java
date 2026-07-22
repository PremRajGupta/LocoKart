package com.ecommerce.dto.request;

import lombok.Data;

@Data
public class PlatformSettingDto {
    private String supportEmail;
    private String supportPhone;
    private String faqUrl;
    private String contactMessage;
}
