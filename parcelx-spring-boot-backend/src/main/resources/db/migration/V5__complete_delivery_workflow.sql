ALTER TABLE parcels
    ADD COLUMN description VARCHAR(500) NULL;

ALTER TABLE parcel_status_history
    ADD COLUMN note VARCHAR(500) NULL;

CREATE TABLE parcel_assignment_history (
    id BIGINT NOT NULL AUTO_INCREMENT,
    parcel_id BIGINT NOT NULL,
    delivery_agent_user_id BIGINT NOT NULL,
    assigned_by_user_id BIGINT NULL,
    assigned_at TIMESTAMP(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_parcel_assignment_history_parcel FOREIGN KEY (parcel_id) REFERENCES parcels (id),
    CONSTRAINT fk_parcel_assignment_history_agent FOREIGN KEY (delivery_agent_user_id) REFERENCES app_users (id),
    CONSTRAINT fk_parcel_assignment_history_admin FOREIGN KEY (assigned_by_user_id) REFERENCES app_users (id),
    INDEX idx_parcel_assignment_history_parcel_time (parcel_id, assigned_at)
);

INSERT INTO parcel_assignment_history (parcel_id, delivery_agent_user_id, assigned_by_user_id, assigned_at)
SELECT id, assigned_courier_id, NULL, updated_at
FROM parcels
WHERE assigned_courier_id IS NOT NULL;