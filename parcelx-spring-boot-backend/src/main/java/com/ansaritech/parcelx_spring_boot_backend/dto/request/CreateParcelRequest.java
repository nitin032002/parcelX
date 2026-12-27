package com.ansaritech.parcelx_spring_boot_backend.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record CreateParcelRequest(
        @NotBlank @Size(max = 120) String senderName,
        @NotBlank @Size(max = 32) String senderPhone,
        @NotBlank @Size(max = 120) String recipientName,
        @NotBlank @Size(max = 32) String recipientPhone,
        @NotBlank @Size(max = 500) String pickupAddress,
        @NotBlank @Size(max = 500) String deliveryAddress,
        @NotNull @DecimalMin("0.01") @Digits(integer = 6, fraction = 2) BigDecimal weightKg,
        @Size(max = 500) String description) {
}
