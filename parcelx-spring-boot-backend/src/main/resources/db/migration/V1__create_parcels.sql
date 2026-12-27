CREATE TABLE parcels (
    id BIGINT NOT NULL AUTO_INCREMENT,
    tracking_number VARCHAR(32) NOT NULL,
    sender_name VARCHAR(120) NOT NULL,
    sender_phone VARCHAR(32) NOT NULL,
    recipient_name VARCHAR(120) NOT NULL,
    recipient_phone VARCHAR(32) NOT NULL,
    pickup_address VARCHAR(500) NOT NULL,
    delivery_address VARCHAR(500) NOT NULL,
    weight_kg DECIMAL(8, 2) NOT NULL,
    status VARCHAR(32) NOT NULL,
    created_at TIMESTAMP(6) NOT NULL,
    updated_at TIMESTAMP(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_parcels_tracking_number UNIQUE (tracking_number)
);
