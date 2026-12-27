package com.ansaritech.parcelx_spring_boot_backend.dto.request;

import com.ansaritech.parcelx_spring_boot_backend.entity.ParcelStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateParcelStatusRequest(@NotNull ParcelStatus status, @Size(max = 500) String note) {
}