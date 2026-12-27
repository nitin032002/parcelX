package com.ansaritech.parcelx_spring_boot_backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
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
@Table(name = "parcel_assignment_history")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ParcelAssignmentEvent {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "parcel_id", nullable = false)
    private Parcel parcel;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "delivery_agent_user_id", nullable = false)
    private UserAccount deliveryAgent;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_by_user_id")
    private UserAccount assignedBy;

    @Column(name = "assigned_at", nullable = false, updatable = false)
    private Instant assignedAt;

    public ParcelAssignmentEvent(Parcel parcel, UserAccount deliveryAgent, UserAccount assignedBy) {
        this.parcel = parcel;
        this.deliveryAgent = deliveryAgent;
        this.assignedBy = assignedBy;
    }

    @PrePersist
    void setAssignedAt() {
        if (assignedAt == null) {
            assignedAt = Instant.now();
        }
    }
}