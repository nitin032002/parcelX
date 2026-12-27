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
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(
        name = "parcel_stops",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_parcel_stops_parcel_type",
                columnNames = {"parcel_id", "stop_type"}
        )
)
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ParcelStop {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "parcel_id", nullable = false)
    private Parcel parcel;

    @Enumerated(EnumType.STRING)
    @Column(name = "stop_type", nullable = false, length = 16)
    private ParcelStopType stopType;

    @Column(name = "contact_name", nullable = false, length = 120)
    private String contactName;

    @Column(name = "contact_phone", nullable = false, length = 32)
    private String contactPhone;

    @Column(nullable = false, length = 500)
    private String address;

    public ParcelStop(Parcel parcel, ParcelStopType stopType, String contactName, String contactPhone, String address) {
        this.parcel = parcel;
        this.stopType = stopType;
        this.contactName = contactName;
        this.contactPhone = contactPhone;
        this.address = address;
    }
}