package com.ansaritech.parcelx_spring_boot_backend.dto.request;

import jakarta.validation.constraints.Email;

public record AssignCourierRequest(
        @Email String courierEmail,
        @Email String deliveryAgentEmail) {
    public String agentEmail() {
        return courierEmail != null && !courierEmail.isBlank() ? courierEmail : deliveryAgentEmail;
    }
}