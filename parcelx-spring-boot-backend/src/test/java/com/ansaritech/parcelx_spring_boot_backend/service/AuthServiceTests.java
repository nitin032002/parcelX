package com.ansaritech.parcelx_spring_boot_backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.ansaritech.parcelx_spring_boot_backend.dto.request.LoginRequest;
import com.ansaritech.parcelx_spring_boot_backend.dto.response.AuthResponse;
import com.ansaritech.parcelx_spring_boot_backend.dto.response.OtpChallengeResponse;
import com.ansaritech.parcelx_spring_boot_backend.entity.OtpPurpose;
import com.ansaritech.parcelx_spring_boot_backend.entity.UserAccount;
import com.ansaritech.parcelx_spring_boot_backend.entity.UserRole;
import com.ansaritech.parcelx_spring_boot_backend.mapper.UserAccountMapper;
import com.ansaritech.parcelx_spring_boot_backend.repository.UserAccountRepository;
import com.ansaritech.parcelx_spring_boot_backend.security.jwt.JwtTokenService;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

@ExtendWith(MockitoExtension.class)
class AuthServiceTests {
    @Mock
    private UserAccountRepository userAccountRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private JwtTokenService jwtTokenService;

    @Mock
    private UserAccountMapper userAccountMapper;

    @Mock
    private EmailOtpService emailOtpService;

    @InjectMocks
    private AuthService authService;

    @Test
    void customerLoginStillRequiresEmailOtp() {
        UserAccount customer = account(UserRole.CUSTOMER, true);
        OtpChallengeResponse challenge = new OtpChallengeResponse(
                "customer@example.com", "A verification code has been sent.", 300);
        when(userAccountRepository.findByEmail("customer@example.com")).thenReturn(Optional.of(customer));
        when(emailOtpService.issue(customer, OtpPurpose.LOGIN)).thenReturn(challenge);

        Object response = authService.login(new LoginRequest("customer@example.com", "customer-password"));

        assertThat(response).isSameAs(challenge);
        verify(jwtTokenService, never()).createToken(any());
    }

    @Test
    void adminLoginThroughGeneralEndpointIsForbidden() {
        UserAccount admin = account(UserRole.ADMIN, true);
        when(userAccountRepository.findByEmail("admin@example.com")).thenReturn(Optional.of(admin));

        assertThatThrownBy(() -> authService.login(new LoginRequest("admin@example.com", "admin-password")))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("A customer account is required");
        verify(emailOtpService, never()).issue(any(), any());
    }

    @Test
    void deliveryAgentLoginThroughGeneralEndpointIsForbidden() {
        UserAccount agent = account(UserRole.DELIVERY_AGENT, true);
        when(userAccountRepository.findByEmail("agent@example.com")).thenReturn(Optional.of(agent));

        assertThatThrownBy(() -> authService.login(new LoginRequest("agent@example.com", "agent-password")))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("A customer account is required");
        verify(emailOtpService, never()).issue(any(), any());
    }

    @Test
    void courierPortalLoginReturnsJwtWithoutOtp() {
        UserAccount agent = account(UserRole.DELIVERY_AGENT, true);
        AuthResponse token = token(UserRole.DELIVERY_AGENT);
        when(userAccountRepository.findByEmail("agent@example.com")).thenReturn(Optional.of(agent));
        when(jwtTokenService.createToken(agent)).thenReturn(token);

        Object response = authService.loginCourier(new LoginRequest("agent@example.com", "agent-password"));

        assertThat(response).isSameAs(token);
        verify(emailOtpService, never()).issue(any(), any());
    }

    @Test
    void adminPortalLoginReturnsJwtWithoutOtp() {
        UserAccount admin = account(UserRole.ADMIN, true);
        AuthResponse token = token(UserRole.ADMIN);
        when(userAccountRepository.findByEmail("admin@example.com")).thenReturn(Optional.of(admin));
        when(jwtTokenService.createToken(admin)).thenReturn(token);

        Object response = authService.loginAdmin(new LoginRequest("admin@example.com", "admin-password"));

        assertThat(response).isSameAs(token);
        verify(emailOtpService, never()).issue(any(), any());
    }

    private UserAccount account(UserRole role, boolean emailVerified) {
        UserAccount account = org.mockito.Mockito.mock(UserAccount.class);
        when(account.getRole()).thenReturn(role);
        if (role == UserRole.CUSTOMER) {
            when(account.isEmailVerified()).thenReturn(emailVerified);
        }
        return account;
    }

    private AuthResponse token(UserRole role) {
        return new AuthResponse("access-token", "Bearer", 900, role);
    }
}