package com.ansaritech.parcelx_spring_boot_backend.service;

import com.ansaritech.parcelx_spring_boot_backend.dto.response.ParcelTrackingResponse;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class SmtpMailGateway implements MailGateway {
    private final JavaMailSender mailSender;

    @Value("${app.mail.from}")
    private String fromAddress;

    @Value("${spring.mail.username:}")
    private String mailUsername;

    @Override
    public void sendOtp(String recipient, String code, int expirationMinutes) {
        send(recipient, "Your ParcelX verification code",
                "Your ParcelX verification code is: " + code + "\n\n"
                        + "It expires in " + expirationMinutes + " minutes. Do not share this code with anyone.");
    }

    @Override
    public void sendParcelUpdate(String recipient, ParcelTrackingResponse parcel) {
        String statusHistory = parcel.statusHistory().stream()
                .map(event -> "- " + event.status() + " at " + event.changedAt()
                        + (event.note() == null || event.note().isBlank() ? "" : " — " + event.note()))
                .collect(Collectors.joining("\n"));
        String assignmentHistory = parcel.assignmentHistory().stream()
                .map(event -> "- " + event.deliveryAgentEmail() + " at " + event.assignedAt())
                .collect(Collectors.joining("\n"));
        String body = "ParcelX shipment update\n\n"
                + "Tracking number: " + parcel.trackingNumber() + "\n"
                + "Current status: " + parcel.status() + "\n"
                + "Last updated: " + parcel.updatedAt() + "\n\n"
                + "Sender: " + parcel.senderName() + " (" + parcel.senderPhone() + ")\n"
                + "Pickup address: " + parcel.pickupAddress() + "\n"
                + "Recipient: " + parcel.recipientName() + " (" + parcel.recipientPhone() + ")\n"
                + "Delivery address: " + parcel.deliveryAddress() + "\n"
                + "Weight (kg): " + parcel.weightKg() + "\n"
                + "Description: " + (parcel.description() == null ? "Not provided" : parcel.description()) + "\n"
                + "Assigned delivery agent: "
                + (parcel.assignedCourierEmail() == null ? "Not assigned" : parcel.assignedCourierEmail()) + "\n\n"
                + "Tracking history:\n" + (statusHistory.isBlank() ? "No updates yet" : statusHistory) + "\n\n"
                + "Assignment history:\n" + (assignmentHistory.isBlank() ? "No assignments yet" : assignmentHistory);
        send(recipient, "ParcelX tracking update: " + parcel.trackingNumber(), body);
    }

    private void send(String recipient, String subject, String body) {
        SimpleMailMessage message = new SimpleMailMessage();
        String sender = fromAddress == null || fromAddress.isBlank()
                ? (mailUsername == null || mailUsername.isBlank() ? "no-reply@parcelx.local" : mailUsername)
                : fromAddress;
        message.setFrom(sender);
        message.setTo(recipient);
        message.setSubject(subject);
        message.setText(body);
        mailSender.send(message);
    }
}