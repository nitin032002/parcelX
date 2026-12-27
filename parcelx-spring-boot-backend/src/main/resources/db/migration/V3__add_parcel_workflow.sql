ALTER TABLE parcels
    ADD COLUMN customer_id BIGINT NULL;

ALTER TABLE parcels
    ADD COLUMN assigned_courier_id BIGINT NULL;

CREATE INDEX idx_parcels_customer ON parcels (customer_id);
CREATE INDEX idx_parcels_assigned_courier ON parcels (assigned_courier_id);

ALTER TABLE parcels
    ADD CONSTRAINT fk_parcels_customer FOREIGN KEY (customer_id) REFERENCES app_users (id);

ALTER TABLE parcels
    ADD CONSTRAINT fk_parcels_assigned_courier FOREIGN KEY (assigned_courier_id) REFERENCES app_users (id);

CREATE TABLE parcel_status_history (
    id BIGINT NOT NULL AUTO_INCREMENT,
    parcel_id BIGINT NOT NULL,
    status VARCHAR(32) NOT NULL,
    changed_by_user_id BIGINT NULL,
    changed_at TIMESTAMP(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_parcel_status_history_parcel FOREIGN KEY (parcel_id) REFERENCES parcels (id),
    CONSTRAINT fk_parcel_status_history_user FOREIGN KEY (changed_by_user_id) REFERENCES app_users (id),
    INDEX idx_parcel_status_history_parcel_time (parcel_id, changed_at)
);

INSERT INTO parcel_status_history (parcel_id, status, changed_at, changed_by_user_id)
SELECT id, status, updated_at, NULL
FROM parcels;