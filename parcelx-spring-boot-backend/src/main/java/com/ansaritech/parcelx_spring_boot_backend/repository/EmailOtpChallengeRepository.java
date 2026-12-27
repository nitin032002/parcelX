package com.ansaritech.parcelx_spring_boot_backend.repository;

import com.ansaritech.parcelx_spring_boot_backend.entity.EmailOtpChallenge;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EmailOtpChallengeRepository extends JpaRepository<EmailOtpChallenge, Long> {
    Optional<EmailOtpChallenge> findByUser_Id(Long userId);
}