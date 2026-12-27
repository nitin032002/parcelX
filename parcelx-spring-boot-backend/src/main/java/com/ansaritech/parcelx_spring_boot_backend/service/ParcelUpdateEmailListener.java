package com.ansaritech.parcelx_spring_boot_backend.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.MailException;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
@RequiredArgsConstructor
@Slf4j
public class ParcelUpdateEmailListener {
    private final MailGateway mailGateway;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void sendParcelUpdate(ParcelUpdateEmailEvent event) {
        try {
            mailGateway.sendParcelUpdate(event.recipient(), event.parcel());
        } catch (MailException exception) {
            log.warn("Could not send parcel update email for tracking number {}", event.parcel().trackingNumber());
        }
    }
}