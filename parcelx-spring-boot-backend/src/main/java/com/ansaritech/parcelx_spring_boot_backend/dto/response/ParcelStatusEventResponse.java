package com.ansaritech.parcelx_spring_boot_backend.dto.response;

import com.ansaritech.parcelx_spring_boot_backend.entity.ParcelStatus;
import com.ansaritech.parcelx_spring_boot_backend.entity.UserRole;
import java.time.Instant;

public record ParcelStatusEventResponse(ParcelStatus status, Instant changedAt, UserRole actorRole, String note) {
}