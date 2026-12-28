package com.ansaritech.parcelx_spring_boot_backend.controller;

import com.ansaritech.parcelx_spring_boot_backend.dto.request.ForgotPasswordRequest;
import com.ansaritech.parcelx_spring_boot_backend.dto.request.LoginRequest;
import com.ansaritech.parcelx_spring_boot_backend.dto.request.RegisterRequest;
import com.ansaritech.parcelx_spring_boot_backend.dto.request.ResetPasswordRequest;
import com.ansaritech.parcelx_spring_boot_backend.dto.request.VerifyOtpRequest;
import com.ansaritech.parcelx_spring_boot_backend.dto.response.AuthResponse;
import com.ansaritech.parcelx_spring_boot_backend.dto.response.LoginResponse;
import com.ansaritech.parcelx_spring_boot_backend.dto.response.OtpChallengeResponse;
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
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
    private final AuthService authService;

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public OtpChallengeResponse register(@Valid @RequestBody RegisterRequest request) {
        return authService.registerCustomer(request);
    }

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @PostMapping("/admin/login")
    public LoginResponse loginAdmin(@Valid @RequestBody LoginRequest request) {
        return authService.loginAdmin(request);
    }

    @PostMapping("/courier/login")
    public LoginResponse loginCourier(@Valid @RequestBody LoginRequest request) {
        return authService.loginCourier(request);
    }

    @PostMapping("/verify-otp")
    public AuthResponse verifyOtp(@Valid @RequestBody VerifyOtpRequest request) {
        return authService.verifyOtp(request.email(), request.code());
    }

    @PostMapping("/forgot-password")
    public OtpChallengeResponse forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        return authService.requestPasswordReset(request);
    }

    @PostMapping("/reset-password")
    @ResponseStatus(HttpStatus.OK)
    public void resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        authService.resetPassword(request);
    }
}
