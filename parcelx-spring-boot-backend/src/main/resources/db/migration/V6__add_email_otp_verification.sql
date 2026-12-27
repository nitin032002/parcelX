ALTER TABLE app_users
    ADD COLUMN email_verified BOOLEAN NOT NULL DEFAULT TRUE;

CREATE TABLE email_otp_challenges (
    user_id BIGINT NOT NULL,
    otp_hash VARCHAR(100) NOT NULL,
    purpose VARCHAR(20) NOT NULL,
    expires_at TIMESTAMP(6) NOT NULL,
    sent_at TIMESTAMP(6) NOT NULL,
    failed_attempts INT NOT NULL DEFAULT 0,
    PRIMARY KEY (user_id),
    CONSTRAINT fk_email_otp_challenges_user FOREIGN KEY (user_id)
        REFERENCES app_users (id) ON DELETE CASCADE
);