package com.ansaritech.parcelx_spring_boot_backend.service;

import com.ansaritech.parcelx_spring_boot_backend.dto.response.OtpChallengeResponse;
import com.ansaritech.parcelx_spring_boot_backend.entity.EmailOtpChallenge;
import com.ansaritech.parcelx_spring_boot_backend.entity.OtpPurpose;
import com.ansaritech.parcelx_spring_boot_backend.entity.UserAccount;
import com.ansaritech.parcelx_spring_boot_backend.entity.UserRole;
import com.ansaritech.parcelx_spring_boot_backend.exception.OtpVerificationException;
import com.ansaritech.parcelx_spring_boot_backend.repository.EmailOtpChallengeRepository;
import com.ansaritech.parcelx_spring_boot_backend.repository.UserAccountRepository;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Locale;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class EmailOtpService {
    private final EmailOtpChallengeRepository challengeRepository;
    private final UserAccountRepository userAccountRepository;
    private final PasswordEncoder passwordEncoder;
    private final MailGateway mailGateway;
    private final SecureRandom secureRandom = new SecureRandom();

    @Value("${app.security.otp.expiration-minutes:5}")
    private int expirationMinutes;

    @Value("${app.security.otp.resend-cooldown-seconds:60}")
    private int resendCooldownSeconds;

    @Value("${app.security.otp.max-attempts:5}")
    private int maxAttempts;

    @Transactional
    public OtpChallengeResponse issue(UserAccount user, OtpPurpose purpose) {
        Instant now = Instant.now();
        EmailOtpChallenge existing = challengeRepository.findByUser_Id(user.getId()).orElse(null);
        if (existing != null
                && existing.getPurpose() == purpose
                && existing.getExpiresAt().isAfter(now)
                && existing.getFailedAttempts() < maxAttempts
                && existing.getSentAt().plusSeconds(resendCooldownSeconds).isAfter(now)) {
            return challengeResponse(user.getEmail(),
                    "A verification code was already sent. Use it, or wait before requesting another.");
        }

        String code = String.format(Locale.ROOT, "%06d", secureRandom.nextInt(1_000_000));
        String codeHash = passwordEncoder.encode(code);
        Instant expiresAt = now.plus(expirationMinutes, ChronoUnit.MINUTES);
        if (existing == null) {
            challengeRepository.save(new EmailOtpChallenge(user, codeHash, purpose, expiresAt, now));
        } else {
            existing.replaceCode(codeHash, purpose, expiresAt, now);
        }
        challengeRepository.flush();
        mailGateway.sendOtp(user.getEmail(), code, expirationMinutes);
        return challengeResponse(user.getEmail());
    }

    @Transactional(noRollbackFor = OtpVerificationException.class)
    public UserAccount verify(String email, String code) {
        String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);
        UserAccount user = userAccountRepository.findByEmail(normalizedEmail)
                .orElseThrow(this::invalidCode);
        if (user.getRole() != UserRole.CUSTOMER) {
            throw invalidCode();
        }
        EmailOtpChallenge challenge = challengeRepository.findByUser_Id(user.getId())
                .orElseThrow(this::invalidCode);
        Instant now = Instant.now();
        if (!challenge.getExpiresAt().isAfter(now)) {
            challengeRepository.delete(challenge);
            throw new OtpVerificationException(HttpStatus.BAD_REQUEST,
                    "The verification code expired. Sign in again to request a new code.");
        }
        if (challenge.getFailedAttempts() >= maxAttempts) {
            challengeRepository.delete(challenge);
            throw new OtpVerificationException(HttpStatus.TOO_MANY_REQUESTS,
                    "Too many incorrect codes. Sign in again to request a new code.");
        }
        if (!passwordEncoder.matches(code, challenge.getOtpHash())) {
            challenge.recordFailedAttempt();
            if (challenge.getFailedAttempts() >= maxAttempts) {
                challengeRepository.delete(challenge);
                throw new OtpVerificationException(HttpStatus.TOO_MANY_REQUESTS,
                        "Too many incorrect codes. Sign in again to request a new code.");
            }
            throw invalidCode();
        }

        if (challenge.getPurpose() == OtpPurpose.REGISTRATION) {
            user.verifyEmail();
        }
        challengeRepository.delete(challenge);
        return user;
    }

    @Transactional(noRollbackFor = OtpVerificationException.class)
    public UserAccount verifyPasswordReset(String email, String code) {
        String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);
        UserAccount user = userAccountRepository.findByEmail(normalizedEmail)
                .orElseThrow(this::invalidCode);
        EmailOtpChallenge challenge = challengeRepository.findByUser_Id(user.getId())
                .orElseThrow(this::invalidCode);
        if (challenge.getPurpose() != OtpPurpose.PASSWORD_RESET) {
            throw invalidCode();
        }
        Instant now = Instant.now();
        if (!challenge.getExpiresAt().isAfter(now)) {
            challengeRepository.delete(challenge);
            throw new OtpVerificationException(HttpStatus.BAD_REQUEST,
                    "The verification code expired. Request a new password reset.");
        }
        if (challenge.getFailedAttempts() >= maxAttempts) {
            challengeRepository.delete(challenge);
            throw new OtpVerificationException(HttpStatus.TOO_MANY_REQUESTS,
                    "Too many incorrect codes. Request a new password reset.");
        }
        if (!passwordEncoder.matches(code, challenge.getOtpHash())) {
            challenge.recordFailedAttempt();
            if (challenge.getFailedAttempts() >= maxAttempts) {
                challengeRepository.delete(challenge);
                throw new OtpVerificationException(HttpStatus.TOO_MANY_REQUESTS,
                        "Too many incorrect codes. Request a new password reset.");
            }
            throw invalidCode();
        }
        challengeRepository.delete(challenge);
        return user;
    }

    private OtpChallengeResponse challengeResponse(String email) {
        return challengeResponse(email, "A verification code has been sent to your email address.");
    }

    private OtpChallengeResponse challengeResponse(String email, String message) {
        return new OtpChallengeResponse(
                email,
                message,
                expirationMinutes * 60);
    }

    private OtpVerificationException invalidCode() {
        return new OtpVerificationException(HttpStatus.BAD_REQUEST,
                "The verification code is invalid or expired.");
    }
}