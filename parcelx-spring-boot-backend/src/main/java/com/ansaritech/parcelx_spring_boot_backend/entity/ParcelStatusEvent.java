package com.ansaritech.parcelx_spring_boot_backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "parcel_status_history")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ParcelStatusEvent {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "parcel_id", nullable = false)
    private Parcel parcel;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private ParcelStatus status;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "changed_by_user_id")
    private UserAccount changedBy;

    @Column(length = 500)
    private String note;

    @Column(name = "changed_at", nullable = false, updatable = false)
    private Instant changedAt;

    public ParcelStatusEvent(Parcel parcel, ParcelStatus status, UserAccount changedBy) {
        this(parcel, status, changedBy, null);
    }

    public ParcelStatusEvent(Parcel parcel, ParcelStatus status, UserAccount changedBy, String note) {
        this.parcel = parcel;
        this.status = status;
        this.changedBy = changedBy;
        this.note = note;
    }

    @PrePersist
    void setChangedAt() {
        if (changedAt == null) {
            changedAt = Instant.now();
        }
    }
}