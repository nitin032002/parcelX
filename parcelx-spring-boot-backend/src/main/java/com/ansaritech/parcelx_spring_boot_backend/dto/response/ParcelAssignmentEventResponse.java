package com.ansaritech.parcelx_spring_boot_backend.dto.response;

import java.time.Instant;

public record ParcelAssignmentEventResponse(
        String deliveryAgentEmail,
        String assignedByEmail,
        Instant assignedAt) {
}