package com.ansaritech.parcelx_spring_boot_backend.dto.request;

import com.ansaritech.parcelx_spring_boot_backend.entity.UserRole;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateStaffAccountRequest(
        @NotBlank @Email @Size(max = 254) String email,
        @NotBlank @Size(min = 8, max = 15) String password,
        @NotNull UserRole role) {
}
