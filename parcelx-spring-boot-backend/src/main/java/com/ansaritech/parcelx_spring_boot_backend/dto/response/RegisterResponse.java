package com.ansaritech.parcelx_spring_boot_backend.dto.response;

import com.ansaritech.parcelx_spring_boot_backend.entity.UserRole;

public record RegisterResponse(String email, UserRole role) {
}