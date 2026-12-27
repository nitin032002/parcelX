package com.ansaritech.parcelx_spring_boot_backend.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verify;

import com.ansaritech.parcelx_spring_boot_backend.dto.response.ParcelAssignmentEventResponse;
import com.ansaritech.parcelx_spring_boot_backend.dto.response.ParcelStatusEventResponse;
import com.ansaritech.parcelx_spring_boot_backend.dto.response.ParcelTrackingResponse;
import com.ansaritech.parcelx_spring_boot_backend.entity.ParcelStatus;
import com.ansaritech.parcelx_spring_boot_backend.entity.UserRole;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class SmtpMailGatewayTests {
    @Mock
    private JavaMailSender mailSender;

    @Test
    void parcelUpdateEmailIncludesParcelDetailsAndTrackingHistory() {
        Instant now = Instant.parse("2026-12-25T10:00:00Z");
        SmtpMailGateway gateway = new SmtpMailGateway(mailSender);
        ReflectionTestUtils.setField(gateway, "fromAddress", "no-reply@parcelx.example");
        ParcelTrackingResponse parcel = new ParcelTrackingResponse(
                "PX1234567890ABCDEFGH",
                ParcelStatus.IN_TRANSIT,
                now,
                now,
                "Sender Name",
                "555-0100",
                "Recipient Name",
                "555-0101",
                "10 Pickup Street",
                "20 Delivery Avenue",
                new BigDecimal("2.50"),
                "Documents",
                "customer@example.com",
                "agent@example.com",
                List.of(new ParcelStatusEventResponse(ParcelStatus.IN_TRANSIT, now, UserRole.COURIER, "At sorting hub")),
                List.of(new ParcelAssignmentEventResponse("agent@example.com", "admin@example.com", now)));

        gateway.sendParcelUpdate("customer@example.com", parcel);

        ArgumentCaptor<SimpleMailMessage> messageCaptor = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(mailSender).send(messageCaptor.capture());
        SimpleMailMessage message = messageCaptor.getValue();
        assertThat(message.getFrom()).isEqualTo("no-reply@parcelx.example");
        assertThat(message.getTo()).containsExactly("customer@example.com");
        assertThat(message.getSubject()).contains("PX1234567890ABCDEFGH");
        assertThat(message.getText())
                .contains("Sender Name", "555-0100", "10 Pickup Street")
                .contains("Recipient Name", "555-0101", "20 Delivery Avenue")
                .contains("Documents", "IN_TRANSIT", "At sorting hub", "agent@example.com");
    }

    @Test
    void otpEmailUsesConfiguredAddressAndFallsBackToSmtpUsernameWhenMailFromIsBlank() {
        SmtpMailGateway gateway = new SmtpMailGateway(mailSender);
        ReflectionTestUtils.setField(gateway, "fromAddress", "");
        ReflectionTestUtils.setField(gateway, "mailUsername", "parcelx.sender@gmail.com");

        gateway.sendOtp("customer@example.com", "123456", 5);

        ArgumentCaptor<SimpleMailMessage> messageCaptor = ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(mailSender).send(messageCaptor.capture());
        assertThat(messageCaptor.getValue().getFrom()).isEqualTo("parcelx.sender@gmail.com");
        assertThat(messageCaptor.getValue().getTo()).containsExactly("customer@example.com");
        assertThat(messageCaptor.getValue().getText()).contains("123456", "5 minutes");
    }
}