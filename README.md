# ParcelX

ParcelX is a parcel booking and delivery-tracking platform with separate customer, courier, and administrator portals.

The repository contains a React/TypeScript frontend and a Spring Boot REST API backed by MySQL.

## Features

- Customer registration and login with email OTP verification
- JWT-based authentication and role-based access control
- Parcel booking, cancellation, tracking, and status history
- Customer dashboard for managing parcels
- Courier portal for assigned deliveries and status updates
- Admin portal for staff management, courier assignment, and parcel administration
- Email notifications for booking and parcel status changes
- Flyway-managed database migrations and Swagger/OpenAPI documentation

## Tech Stack

### Frontend

- React 19
- TypeScript
- Vite
- React Router
- TanStack React Query
- Tailwind CSS
- Vitest and Testing Library

### Backend

- Java 25
- Spring Boot 4
- Spring Security and JWT
- Spring Data JPA
- Flyway
- MySQL
- Spring Mail
- SpringDoc OpenAPI

## Project Structure

```text
parcelX/
├── parcelx-react-frontend/       # React customer, courier, and admin UI
└── parcelx-spring-boot-backend/  # Spring Boot REST API
```

## Prerequisites

- Node.js and npm
- Java 25
- MySQL 8 or compatible server
- An SMTP account for OTP and parcel notification emails

## Getting Started

### 1. Create the database

```sql
CREATE DATABASE zip_parcel CHARACTER SET utf8mb4;
```

### 2. Start the backend

From the backend directory:

```powershell
cd parcelx-spring-boot-backend
```

Copy `.env.example` to `.env` and configure your database and SMTP credentials. The backend defaults to:

- API: `http://localhost:1995`
- Swagger UI: `http://localhost:1995/swagger-ui.html`
- Health: `http://localhost:1995/actuator/health`

Run on Windows:

```powershell
.\run-with-env.ps1
```

Or use the Maven wrapper directly:

```powershell
.\mvnw.cmd spring-boot:run
```

On Linux or macOS:

```bash
./mvnw spring-boot:run
```

### 3. Start the frontend

In a new terminal:

```bash
cd parcelx-react-frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173` and proxies `/api` requests to `http://localhost:1995` by default.

## Configuration

Copy `parcelx-react-frontend/.env.example` to `.env.local` when overriding the frontend API settings:

```env
VITE_API_BASE_URL=
VITE_API_PROXY_TARGET=http://localhost:1995
```

Backend configuration is environment-variable driven. Common settings include:

| Variable | Default | Purpose |
| --- | --- | --- |
| `SERVER_PORT` | `1995` | Backend HTTP port |
| `DB_URL` | `jdbc:mysql://localhost:3306/zip_parcel` | MySQL JDBC URL |
| `DB_USERNAME` | `root` | Database user |
| `DB_PASSWORD` | empty | Database password |
| `JWT_ISSUER` | `zip-parcel-api` | JWT issuer |
| `JWT_ACCESS_TOKEN_MINUTES` | `15` | Access-token lifetime |
| `BOOTSTRAP_ADMIN_EMAIL` | unset | Optional initial admin email |
| `BOOTSTRAP_ADMIN_PASSWORD` | unset | Optional initial admin password |
| `MAIL_HOST` | `localhost` | SMTP server |
| `MAIL_PORT` | `587` | SMTP port |
| `MAIL_USERNAME` | empty | SMTP account |
| `MAIL_PASSWORD` | empty | SMTP credential |
| `MAIL_FROM` | `MAIL_USERNAME` or local fallback | Notification sender |

Never commit `.env`, database passwords, SMTP credentials, or admin secrets.

## Bootstrap an Admin

Set both bootstrap variables before starting the backend:

```powershell
$env:BOOTSTRAP_ADMIN_EMAIL = 'admin@example.com'
$env:BOOTSTRAP_ADMIN_PASSWORD = 'ChooseAPrivatePassword123'
```

The password must contain at least 12 characters. Public customer registration creates only customer accounts.

## Tests

Run frontend tests:

```bash
cd parcelx-react-frontend
npm test
```

Run backend tests:

```bash
cd parcelx-spring-boot-backend
./mvnw test
```

On Windows, use `.\mvnw.cmd test`.

## API Documentation

When the backend is running, OpenAPI documentation is available at:

- Swagger UI: `http://localhost:1995/swagger-ui.html`
- OpenAPI JSON: `http://localhost:1995/v3/api-docs`

## License

No license has been specified for this repository.
