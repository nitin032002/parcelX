package com.ansaritech.parcelx_spring_boot_backend.service;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.ansaritech.parcelx_spring_boot_backend.entity.UserAccount;
import com.ansaritech.parcelx_spring_boot_backend.entity.UserRole;
import com.ansaritech.parcelx_spring_boot_backend.exception.OtpVerificationException;
import com.ansaritech.parcelx_spring_boot_backend.repository.EmailOtpChallengeRepository;
import com.ansaritech.parcelx_spring_boot_backend.repository.UserAccountRepository;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class EmailOtpServiceTests {
    @Mock
    private EmailOtpChallengeRepository challengeRepository;

    @Mock
    private UserAccountRepository userAccountRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private MailGateway mailGateway;

    @Test
    void staffAccountsCannotCompleteOtpVerification() {
        UserAccount admin = mock(UserAccount.class);
        when(admin.getRole()).thenReturn(UserRole.ADMIN);
        when(userAccountRepository.findByEmail("admin@example.com")).thenReturn(Optional.of(admin));
        EmailOtpService emailOtpService = new EmailOtpService(
                challengeRepository, userAccountRepository, passwordEncoder, mailGateway);

        assertThatThrownBy(() -> emailOtpService.verify("admin@example.com", "123456"))
                .isInstanceOf(OtpVerificationException.class);
        verify(challengeRepository, never()).findByUser_Id(org.mockito.ArgumentMatchers.anyLong());
    }
}