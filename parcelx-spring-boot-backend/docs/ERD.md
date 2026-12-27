# ParcelX entity-relationship diagram

This diagram reflects the application tables created by the current Flyway migrations.

```mermaid
erDiagram
    app_users {
        BIGINT id PK
        VARCHAR email UK "max 254 characters"
        VARCHAR password_hash "max 100 characters"
        VARCHAR role "CUSTOMER | DELIVERY_AGENT | legacy COURIER | ADMIN"
        TIMESTAMP created_at
        BOOLEAN email_verified
    }

    email_otp_challenges {
        BIGINT user_id PK FK
        VARCHAR otp_hash "BCrypt hash; never the plaintext code"
        VARCHAR purpose "REGISTRATION | LOGIN"
        TIMESTAMP expires_at
        TIMESTAMP sent_at
        INT failed_attempts
    }

    parcels {
        BIGINT id PK
        VARCHAR tracking_number UK "max 32 characters"
        VARCHAR description "max 500 characters; nullable"
        DECIMAL weight_kg "precision 8 scale 2"
        VARCHAR status "BOOKED | PICKED_UP | IN_TRANSIT | OUT_FOR_DELIVERY | DELIVERED | DELIVERY_FAILED | CANCELLED"
        TIMESTAMP created_at
        TIMESTAMP updated_at
        BIGINT customer_id FK "nullable for legacy parcels"
        BIGINT assigned_courier_id FK "nullable until assigned"
    }

    parcel_stops {
        BIGINT id PK
        BIGINT parcel_id FK
        VARCHAR stop_type "PICKUP | DELIVERY; unique per parcel"
        VARCHAR contact_name "max 120 characters"
        VARCHAR contact_phone "max 32 characters"
        VARCHAR address "max 500 characters"
    }

    parcel_status_history {
        BIGINT id PK
        BIGINT parcel_id FK
        VARCHAR status
        BIGINT changed_by_user_id FK "nullable for legacy baseline events"
        VARCHAR note "max 500 characters; nullable"
        TIMESTAMP changed_at
    }

    parcel_assignment_history {
        BIGINT id PK
        BIGINT parcel_id FK
        BIGINT delivery_agent_user_id FK
        BIGINT assigned_by_user_id FK "nullable for migrated assignments"
        TIMESTAMP assigned_at
    }

    app_users o|--o{ parcels : owns
    app_users o|--o{ parcels : assigned_courier
    parcels ||--|{ parcel_stops : has_stops
    parcels ||--o{ parcel_status_history : records
    app_users o|--o{ parcel_status_history : changed_by
    parcels ||--o{ parcel_assignment_history : assignments
    app_users ||--o{ parcel_assignment_history : delivery_agent
    app_users o|--o{ parcel_assignment_history : assigned_by
    app_users ||--o| email_otp_challenges : pending_email_code
```

## Relationships and scope

- Parcel ownership, courier assignment, and status history were added in `V3__add_parcel_workflow.sql`. The owner, assigned courier, and historical actor foreign keys are nullable to preserve existing parcels and baseline events.
- `V4__normalize_parcel_stops.sql` moves pickup/delivery contact and address data into `parcel_stops`. It copies existing values before dropping the old repeated columns; the unique `(parcel_id, stop_type)` constraint permits at most one stop of each kind, and the application creates both kinds for new parcels.
- New bookings are linked to the authenticated customer; admins can assign/reassign a delivery agent while a parcel is `BOOKED`. Status history records each accepted status and optional note; assignment history records each actual assignment.
- `V5__complete_delivery_workflow.sql` adds the nullable parcel description and status-event note, creates the assignment audit table, and seeds legacy current assignments using each parcel's `updated_at` as the best available timestamp. Those historical rows have no recorded assigning admin.
- `V6__add_email_otp_verification.sql` preserves existing accounts as verified and stores an expiring, hashed OTP challenge for customer registration or login. Staff accounts do not use OTP challenges; a customer challenge is deleted after successful verification or when it expires or reaches the attempt limit.
- Sender and recipient contact details remain parcel-stop snapshots rather than account relationships. `id` columns are auto-incrementing primary keys; `app_users.email` and `parcels.tracking_number` are unique.
- The diagram covers application tables from `V1__create_parcels.sql` through `V6__add_email_otp_verification.sql`. Flyway's own migration-history table is infrastructure metadata, not an application entity.