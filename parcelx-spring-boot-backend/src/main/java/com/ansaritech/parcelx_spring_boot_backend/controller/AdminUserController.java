package com.ansaritech.parcelx_spring_boot_backend.controller;

import com.ansaritech.parcelx_spring_boot_backend.dto.request.CreateStaffAccountRequest;
import com.ansaritech.parcelx_spring_boot_backend.dto.response.StaffAccountResponse;
import com.ansaritech.parcelx_spring_boot_backend.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping({"/api/admin/users", "/api/auth/staff-users"})
@RequiredArgsConstructor
public class AdminUserController {
    private final AuthService authService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public StaffAccountResponse createStaffAccount(@Valid @RequestBody CreateStaffAccountRequest request) {
        return authService.createStaffAccount(request);
    }
}
