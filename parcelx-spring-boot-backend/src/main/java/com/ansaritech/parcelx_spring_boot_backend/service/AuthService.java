package com.ansaritech.parcelx_spring_boot_backend.service;

import com.ansaritech.parcelx_spring_boot_backend.dto.request.CreateStaffAccountRequest;
import com.ansaritech.parcelx_spring_boot_backend.dto.request.ForgotPasswordRequest;
import com.ansaritech.parcelx_spring_boot_backend.dto.request.LoginRequest;
import com.ansaritech.parcelx_spring_boot_backend.dto.request.RegisterRequest;
import com.ansaritech.parcelx_spring_boot_backend.dto.request.ResetPasswordRequest;
import com.ansaritech.parcelx_spring_boot_backend.dto.response.AuthResponse;
import com.ansaritech.parcelx_spring_boot_backend.dto.response.LoginResponse;
import com.ansaritech.parcelx_spring_boot_backend.dto.response.OtpChallengeResponse;
import com.ansaritech.parcelx_spring_boot_backend.dto.response.StaffAccountResponse;
import com.ansaritech.parcelx_spring_boot_backend.entity.OtpPurpose;
import com.ansaritech.parcelx_spring_boot_backend.entity.UserAccount;
import com.ansaritech.parcelx_spring_boot_backend.entity.UserRole;
import com.ansaritech.parcelx_spring_boot_backend.mapper.UserAccountMapper;
import com.ansaritech.parcelx_spring_boot_backend.repository.UserAccountRepository;
import com.ansaritech.parcelx_spring_boot_backend.security.jwt.JwtTokenService;
import java.util.Locale;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final UserAccountRepository userAccountRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenService jwtTokenService;
    private final UserAccountMapper userAccountMapper;
    private final EmailOtpService emailOtpService;

    @Transactional
    public OtpChallengeResponse registerCustomer(RegisterRequest request) {
        String email = normalizeEmail(request.email());
        ensureEmailAvailable(email);

        UserAccount customer = userAccountRepository.save(
                new UserAccount(email, passwordEncoder.encode(request.password()), UserRole.CUSTOMER, false));
        return emailOtpService.issue(customer, OtpPurpose.REGISTRATION);
    }

    public LoginResponse login(LoginRequest request) {
        String email = normalizeEmail(request.email());
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.password()));

        UserAccount user = userAccountRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalStateException("Authenticated account was not found."));
        if (user.getRole() != UserRole.CUSTOMER) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "A customer account is required.");
        }

        OtpPurpose purpose = user.isEmailVerified() ? OtpPurpose.LOGIN : OtpPurpose.REGISTRATION;
        return emailOtpService.issue(user, purpose);
    }

    public LoginResponse loginCourier(LoginRequest request) {
        String email = normalizeEmail(request.email());
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.password()));

        UserAccount user = userAccountRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalStateException("Authenticated account was not found."));
        if (!user.getRole().isDeliveryAgent()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "A delivery-agent account is required.");
        }
        return jwtTokenService.createToken(user);
    }

    public LoginResponse loginAdmin(LoginRequest request) {
        String email = normalizeEmail(request.email());
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.password()));

        UserAccount user = userAccountRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalStateException("Authenticated account was not found."));
        if (user.getRole() != UserRole.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "An admin account is required.");
        }
        return jwtTokenService.createToken(user);
    }

    public AuthResponse verifyOtp(String email, String code) {
        UserAccount user = emailOtpService.verify(email, code);
        return jwtTokenService.createToken(user);
    }

    @Transactional
    public OtpChallengeResponse requestPasswordReset(ForgotPasswordRequest request) {
        String email = normalizeEmail(request.email());
        userAccountRepository.findByEmail(email)
                .ifPresent(user -> emailOtpService.issue(user, OtpPurpose.PASSWORD_RESET));
        return new OtpChallengeResponse(
                email,
                "If an account exists for this email, a password reset code has been sent.",
                300);
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        UserAccount user = emailOtpService.verifyPasswordReset(request.email(), request.code());
        user.changePassword(passwordEncoder.encode(request.password()));
        userAccountRepository.save(user);
    }

    @Transactional
    public StaffAccountResponse createStaffAccount(CreateStaffAccountRequest request) {
        if (request.role() == UserRole.CUSTOMER) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Use public customer registration to create a customer account.");
        }

        String email = normalizeEmail(request.email());
        ensureEmailAvailable(email);
        UserAccount staff = userAccountRepository.save(new UserAccount(
                email, passwordEncoder.encode(request.password()), request.role()));
        return userAccountMapper.toStaffAccountResponse(staff);
    }

    private void ensureEmailAvailable(String email) {
        if (userAccountRepository.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
