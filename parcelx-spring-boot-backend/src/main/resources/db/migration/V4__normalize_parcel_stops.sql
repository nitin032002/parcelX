CREATE TABLE parcel_stops (
    id BIGINT NOT NULL AUTO_INCREMENT,
    parcel_id BIGINT NOT NULL,
    stop_type VARCHAR(16) NOT NULL,
    contact_name VARCHAR(120) NOT NULL,
    contact_phone VARCHAR(32) NOT NULL,
    address VARCHAR(500) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT chk_parcel_stops_type CHECK (stop_type IN ('PICKUP', 'DELIVERY')),
    CONSTRAINT uk_parcel_stops_parcel_type UNIQUE (parcel_id, stop_type),
    CONSTRAINT fk_parcel_stops_parcel FOREIGN KEY (parcel_id) REFERENCES parcels (id)
);

INSERT INTO parcel_stops (parcel_id, stop_type, contact_name, contact_phone, address)
SELECT id, 'PICKUP', sender_name, sender_phone, pickup_address
FROM parcels
UNION ALL
SELECT id, 'DELIVERY', recipient_name, recipient_phone, delivery_address
FROM parcels;

ALTER TABLE parcels
    DROP COLUMN sender_name;

ALTER TABLE parcels
    DROP COLUMN sender_phone;

ALTER TABLE parcels
    DROP COLUMN recipient_name;

ALTER TABLE parcels
    DROP COLUMN recipient_phone;

ALTER TABLE parcels
    DROP COLUMN pickup_address;

ALTER TABLE parcels
    DROP COLUMN delivery_address;