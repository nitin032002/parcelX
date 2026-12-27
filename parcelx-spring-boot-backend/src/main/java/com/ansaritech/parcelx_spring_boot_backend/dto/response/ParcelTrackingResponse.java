package com.ansaritech.parcelx_spring_boot_backend.dto.response;

import com.ansaritech.parcelx_spring_boot_backend.entity.ParcelStatus;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record ParcelTrackingResponse(
        String trackingNumber,
        ParcelStatus status,
        Instant createdAt,
        Instant updatedAt,
        String senderName,
        String senderPhone,
        String recipientName,
        String recipientPhone,
        String pickupAddress,
        String deliveryAddress,
        BigDecimal weightKg,
        String description,
        String customerEmail,
        String assignedCourierEmail,
        List<ParcelStatusEventResponse> statusHistory,
        List<ParcelAssignmentEventResponse> assignmentHistory) {
}
