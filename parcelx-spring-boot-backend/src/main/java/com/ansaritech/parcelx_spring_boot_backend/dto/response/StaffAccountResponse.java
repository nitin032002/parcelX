package com.ansaritech.parcelx_spring_boot_backend.dto.response;

import com.ansaritech.parcelx_spring_boot_backend.entity.UserRole;

public record StaffAccountResponse(String email, UserRole role) {
}
