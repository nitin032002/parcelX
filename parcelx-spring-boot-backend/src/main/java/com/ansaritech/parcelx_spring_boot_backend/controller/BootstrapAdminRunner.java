package com.ansaritech.parcelx_spring_boot_backend.controller;

import com.ansaritech.parcelx_spring_boot_backend.entity.UserAccount;
import com.ansaritech.parcelx_spring_boot_backend.entity.UserRole;
import com.ansaritech.parcelx_spring_boot_backend.repository.UserAccountRepository;
import java.util.Locale;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class BootstrapAdminRunner {
    @Bean
    ApplicationRunner bootstrapAdmin(
            UserAccountRepository userAccountRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.security.bootstrap-admin.email:}") String email,
            @Value("${app.security.bootstrap-admin.password:}") String password) {
        return arguments -> {
            if (email.isBlank() && password.isBlank()) {
                return;
            }
            if (email.isBlank() || password.isBlank()) {
                throw new IllegalStateException(
                        "Set both BOOTSTRAP_ADMIN_EMAIL and BOOTSTRAP_ADMIN_PASSWORD, or leave both unset.");
            }
            if (password.length() < 12) {
                throw new IllegalStateException("BOOTSTRAP_ADMIN_PASSWORD must contain at least 12 characters.");
            }

            String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);
            if (!userAccountRepository.existsByEmail(normalizedEmail)) {
                userAccountRepository.save(new UserAccount(
                        normalizedEmail, passwordEncoder.encode(password), UserRole.ADMIN));
            }
        };
    }
}
