# ParcelX endpoints by role

Protected endpoints require a JWT in the `Authorization` header:

```http
Authorization: Bearer <accessToken>
```

Unlisted routes and HTTP methods are denied by default. Parcel tracking is private: a customer may view only parcels owned by their account.

## Public endpoints

| Method | Route | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Register a `CUSTOMER`; sends an email OTP and does not issue a JWT yet. |
| `POST` | `/api/auth/login` | Customers receive an OTP challenge; admin and delivery-agent accounts receive a JWT directly. |
| `POST` | `/api/auth/admin/login` | Authenticate an `ADMIN` account and issue a JWT directly, without OTP. |
| `POST` | `/api/auth/verify-otp` | Verify a customer registration/login code and issue a JWT. |
| `GET` | `/.well-known/jwks.json` | Retrieve the public RSA key used to verify JWTs. |
| `GET` | `/actuator/health` | Read application health. |
| `GET` | `/swagger-ui.html` | Open API documentation. |

Email OTP is required only for customer registration and customer login. Staff roles use password authentication without the OTP step.

JWTs use RSA-2048/RS256, expire after 15 minutes by default, and use the issuer `zip-parcel-api`. The keypair is generated in memory on startup; restarting the service invalidates previously issued tokens.

## Customer endpoints

| Method | Route | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/parcels` | `CUSTOMER` | Book a parcel owned by the authenticated customer. |
| `GET` | `/api/parcels` or `/api/parcels/mine` | `CUSTOMER` | List the signed-in customer's parcels. |
| `GET` | `/api/parcels/{trackingNumber}` | Owning `CUSTOMER` | View parcel details and status/assignment history. |
| `PATCH` | `/api/parcels/{trackingNumber}/cancel` | Owning `CUSTOMER` | Cancel the parcel before pickup. |

## Admin endpoints

| Method | Route | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/admin/parcels` | `ADMIN` | List all parcels with audit history. |
| `PUT` | `/api/admin/parcels/{trackingNumber}/assignment` | `ADMIN` | Assign/reassign a booked parcel to a delivery agent. |
| `PUT` | `/api/admin/parcels/{trackingNumber}/courier` | `ADMIN` | Compatibility alias for assignment. |
| `PATCH` | `/api/admin/parcels/{trackingNumber}/cancel` | `ADMIN` | Cancel a parcel that is neither delivered nor already cancelled. |
| `POST` | `/api/auth/staff-users` or `/api/admin/users` | `ADMIN` | Create a delivery-agent or admin account. |

Assignment body:

```json
{
  "deliveryAgentEmail": "agent@example.com"
}
```

The account must have role `DELIVERY_AGENT` or legacy `COURIER`. Assignments and reassignments are allowed only while the parcel is `BOOKED`; assigning the same agent again does not add a duplicate event. Each changed assignment is recorded with the agent, admin, and timestamp when available.

Configure `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD` to create the first admin at startup. The password must have at least 12 characters. Public registration cannot create staff roles.

## Delivery-agent endpoints

The `/api/delivery/**` routes are canonical. `/api/courier/**` aliases remain for existing clients and legacy `COURIER` accounts.

| Method | Route | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/delivery/parcels` | `DELIVERY_AGENT` or `COURIER` | List parcels assigned to the signed-in agent. |
| `PATCH` | `/api/delivery/parcels/{trackingNumber}/status` | Assigned agent only | Record the next status and optional note. |

Transitions are `BOOKED` → `PICKED_UP` → `IN_TRANSIT` → `OUT_FOR_DELIVERY` → `DELIVERED` or `DELIVERY_FAILED`. A failed attempt can return to `OUT_FOR_DELIVERY` for a retry. Delivered and cancelled parcels cannot be updated. An agent cannot update a parcel assigned to another account. Invalid transitions return `409 Conflict`.

Example update:

```json
{
  "status": "PICKED_UP",
  "note": "Collected from sender"
}
```

## Typical operations sequence

1. Register a customer, sign in, and book a parcel.
2. Sign in as an admin, create a delivery-agent account if needed, then assign the booked parcel.
3. The assigned agent signs in, lists assigned work, and records each status transition.
4. The customer views the parcel's current state and event history using their own JWT. Customers can cancel before pickup; admins can cancel any unfinished parcel.