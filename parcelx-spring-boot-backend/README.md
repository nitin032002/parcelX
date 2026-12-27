# Zip Parcel Tracking API

Spring Boot REST API for customer registration, staff accounts, parcel booking, courier assignment, and delivery tracking. ParcelX uses JWT bearer authentication, MySQL, and Flyway-managed schema migrations.

## Requirements

- Java 25 (latest LTS)
- MySQL 8 or compatible server
- Git (optional)
- Maven Wrapper is included; a separate Maven installation is not required

## Setup

Create the database in MySQL Workbench or another MySQL client:

```sql
CREATE DATABASE zip_parcel CHARACTER SET utf8mb4;
```

The defaults are `jdbc:mysql://localhost:3306/zip_parcel`, username `root`, and an empty password. Configure credentials in the PowerShell window used to start the application when they differ:

```powershell
$env:DB_URL = 'jdbc:mysql://localhost:3306/zip_parcel'
$env:DB_USERNAME = 'root'
$secure = Read-Host 'Enter your MySQL password' -AsSecureString
$env:DB_PASSWORD = [System.Net.NetworkCredential]::new('', $secure).Password
$secure.Dispose()
```

Do not commit passwords. `DB_PASSWORD` may be left unset for a local MySQL account with an empty password. Flyway applies the database migrations at startup; Hibernate validates the resulting schema and does not update it automatically.

## Run

For local secrets, copy `.env.example` to `.env`, set values, and run:

```powershell
.\run-with-env.ps1
```

`.env` is ignored by Git. Never commit real passwords. The bootstrap admin variables should both be set together; a new bootstrap admin password must contain at least 12 characters.

Alternatively, set variables directly and run:

From the backend project directory on Windows:

```powershell
.\mvnw.cmd spring-boot:run
```

The API listens at `http://localhost:1995` by default. The OpenAPI UI is at `http://localhost:1995/swagger-ui.html`, and the health endpoint is `http://localhost:1995/actuator/health`.

The frontend development server proxies API calls to port `1995`. Start it from `parcelx-react-frontend` with `npm run dev`.

## Configuration

| Environment variable | Default | Purpose |
| --- | --- | --- |
| `SERVER_PORT` | `1995` | HTTP port |
| `DB_URL` | `jdbc:mysql://localhost:3306/zip_parcel` | JDBC URL |
| `DB_USERNAME` | `root` | MySQL username |
| `DB_PASSWORD` | empty | MySQL password |
| `JWT_ISSUER` | `zip-parcel-api` | JWT issuer claim |
| `JWT_ACCESS_TOKEN_MINUTES` | `15` | JWT lifetime in minutes |
| `BOOTSTRAP_ADMIN_EMAIL` | unset | Optional first-admin email |
| `BOOTSTRAP_ADMIN_PASSWORD` | unset | Optional first-admin password; minimum 12 characters |
| `MAIL_HOST` | `localhost` | SMTP server hostname |
| `MAIL_PORT` | `587` | SMTP submission port |
| `MAIL_USERNAME` | empty | SMTP account / sender email |
| `MAIL_PASSWORD` | empty | SMTP credential; for Gmail use an App Password |
| `MAIL_FROM` | `MAIL_USERNAME` or local fallback | Sender address displayed on emails |
| `OTP_EXPIRATION_MINUTES` | `5` | OTP validity period |
| `OTP_RESEND_COOLDOWN_SECONDS` | `60` | Minimum time between code emails |
| `OTP_MAX_ATTEMPTS` | `5` | Incorrect-code attempts per challenge |

### Configure Gmail SMTP

For Gmail, enable 2-Step Verification and create an **App Password** for this application. Use that App Password as `MAIL_PASSWORD`; do not use your normal Google account password or commit the App Password. In the PowerShell window that starts the backend, set:

```powershell
$env:MAIL_HOST = 'smtp.gmail.com'
$env:MAIL_PORT = '587'
$env:MAIL_USERNAME = Read-Host 'Gmail address used to send ParcelX email'
$secure = Read-Host 'Gmail App Password' -AsSecureString
$env:MAIL_PASSWORD = [System.Net.NetworkCredential]::new('', $secure).Password
$secure.Dispose()
$env:MAIL_FROM = $env:MAIL_USERNAME
```

If SMTP is not configured, customer registration and customer login cannot deliver their verification codes. Admin and delivery-agent sign-ins do not use email OTP. Parcel notifications are sent to the parcel owner's account email after booking, courier assignment, cancellation, and each delivery-status update. The message includes the tracking number, parcel/contact/address details, assigned agent, current status, and status/assignment history.

RSA-2048 signing keys are generated in memory on startup. Restarting the app rotates the key and invalidates existing tokens; obtain a new token after a restart. No JWT keystore password is required. Google GenAI is not configured in this backend; no Google API key is needed for the parcel workflow.

## Authentication and staff

### Register and sign in as a customer

Customer registration creates only a `CUSTOMER` account and emails a six-digit verification code. It does not issue a JWT until the code is verified:

```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "customer@example.com",
  "password": "choose-a-private-password"
}
```

Verify the code from the email to finish registration and receive a JWT:

```http
POST /api/auth/verify-otp
Content-Type: application/json

{
  "email": "customer@example.com",
  "code": "123456"
}
```

Customer login checks the password and emails an OTP; submit that code to `/api/auth/verify-otp` to receive the JWT. Admin and delivery-agent login checks the password and returns a JWT immediately without an email OTP. Customer codes expire after five minutes by default; requesting another code is subject to the 60-second resend cooldown.

Start a login challenge with:

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "customer@example.com",
  "password": "your-private-password"
}
```

Send the JWT to protected endpoints with `Authorization: Bearer <accessToken>`. Customer login and registration include the OTP step; admin and delivery-agent login return a JWT immediately after password authentication.

### Create the first admin

Recommended: set both `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD` before starting the backend. The application creates the admin account if that email is not already registered; the password must contain at least 12 characters. Public registration cannot create an admin.

PowerShell prompts keep the admin password from being echoed in the command:

```powershell
$env:BOOTSTRAP_ADMIN_EMAIL = Read-Host 'Admin email'
$secure = Read-Host 'Choose an admin password (12+ characters)' -AsSecureString
$env:BOOTSTRAP_ADMIN_PASSWORD = [System.Net.NetworkCredential]::new('', $secure).Password
$secure.Dispose()
```

Alternatively, register a customer, then promote that account using a privileged MySQL account:

```sql
UPDATE app_users
SET role = 'ADMIN'
WHERE email = 'admin@example.com';
```

Use the email that was registered. The project table is `app_users` (not `accounts`). Then sign in at `POST /api/auth/admin/login`; this route returns a JWT directly, without OTP, only for an admin. `POST /api/auth/login` also accepts any role.

### Create staff

Use an admin JWT with `POST /api/auth/staff-users` (the alias `POST /api/admin/users` is also supported):

```json
{
  "email": "agent@example.com",
  "password": "private-8-to-15",
  "role": "DELIVERY_AGENT"
}
```

Staff passwords must be 8–15 characters. Supported staff roles are `DELIVERY_AGENT` and `ADMIN`; legacy `COURIER` accounts remain supported. Delivery agents sign in through `POST /api/auth/login` and receive their own JWT directly, without email OTP.

## Endpoints by role

Base URL: `http://localhost:1995`

### Public

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Register a customer |
| `POST` | `/api/auth/login` | Sign in as any role |
| `POST` | `/api/auth/admin/login` | Admin-only sign in |
| `GET` | `/.well-known/jwks.json` | Public JWT verification key |
| `GET` | `/actuator/health` | Health status |
| `GET` | `/swagger-ui.html` | OpenAPI documentation |

### Customer

All parcel routes require a customer JWT. Customers can access only their own parcels; a tracking number does not grant public access.

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/parcels` | Book a parcel; starts in `BOOKED` |
| `GET` | `/api/parcels` | List the signed-in customer’s parcels (`/mine` alias supported) |
| `GET` | `/api/parcels/{trackingNumber}` | View own parcel and status/assignment history |
| `PATCH` | `/api/parcels/{trackingNumber}/cancel` | Cancel own parcel before pickup |

Example booking body:

```json
{
  "senderName": "Customer Name",
  "senderPhone": "+1-555-0100",
  "recipientName": "Recipient Name",
  "recipientPhone": "+1-555-0101",
  "pickupAddress": "100 Sender Street, Example City",
  "deliveryAddress": "200 Recipient Avenue, Example City",
  "description": "Documents",
  "weightKg": 0.5
}
```

### Admin

All admin routes require an admin JWT.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/admin/parcels` | List all parcels and audit history |
| `PUT` | `/api/admin/parcels/{trackingNumber}/assignment` | Assign/reassign a booked parcel |
| `PATCH` | `/api/admin/parcels/{trackingNumber}/cancel` | Cancel a parcel not delivered or already cancelled |
| `POST` | `/api/auth/staff-users` | Create a delivery agent or another admin |

Assignment body:

```json
{
  "deliveryAgentEmail": "agent@example.com"
}
```

The email must belong to a `DELIVERY_AGENT` or legacy `COURIER`. Repeating the current assignment does not create a duplicate assignment-history event. Reassignment is allowed only while the parcel is `BOOKED`.

### Delivery agent

The `/api/delivery/**` paths are canonical. `/api/courier/**` aliases remain available for existing clients and legacy `COURIER` users.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/delivery/parcels` | List work assigned to the signed-in agent |
| `PATCH` | `/api/delivery/parcels/{trackingNumber}/status` | Update status for an assigned parcel |

Status flow: `BOOKED` → `PICKED_UP` → `IN_TRANSIT` → `OUT_FOR_DELIVERY` → `DELIVERED` or `DELIVERY_FAILED`. A `DELIVERY_FAILED` parcel can return to `OUT_FOR_DELIVERY` for a retry. Each accepted update records an event and optional note:

```json
{
  "status": "PICKED_UP",
  "note": "Collected from sender"
}
```

An agent cannot update a parcel assigned to another account. Delivered and cancelled parcels cannot be updated.

## Database notes

Flyway owns schema creation and upgrades. Current application tables include `app_users`, `parcels`, `parcel_stops`, `parcel_status_history`, and `parcel_assignment_history`; see [docs/ERD.md](docs/ERD.md) and [docs/PARCEL_WORKFLOW.md](docs/PARCEL_WORKFLOW.md). Existing installations should back up their database before applying new migrations. Do not edit an already-applied Flyway migration; if Flyway reports a checksum mismatch, first verify the live schema matches that migration before using Flyway repair.

## Build and tests

Backend tests:

```powershell
.\mvnw.cmd test
```

Frontend build (from `parcelx-react-frontend`):

```powershell
npm run build
```