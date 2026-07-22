package com.ecommerce.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CheckoutRequest {
    @NotBlank(message = "Delivery address is required")
    private String deliveryAddress;

    @NotBlank(message = "Delivery pincode is required")
    private String deliveryPincode;

    @NotBlank(message = "Customer phone is required")
    private String customerPhone;

    private String mapLocation;
}
