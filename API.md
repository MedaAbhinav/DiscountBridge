# DiscountBridge — REST API Reference

**Base URL (local):** `http://localhost:8080/api`  
**Base URL (production):** `https://your-render-url.onrender.com/api`  
**Authentication:** `Authorization: Bearer <access_token>` on all protected endpoints.

## Consistent Error Response Format

```json
{
  "status": 400,
  "error": "Bad Request",
  "message": "Human-readable description of what went wrong",
  "timestamp": "2024-01-01T10:00:00Z"
}
```

---

## Implementation Status

| Endpoint | Status | Notes |
|----------|--------|-------|
| GET /api/health | ✅ H2/MockMvc | 200 `{ status: "UP" }` |
| GET /api/banks | ✅ H2/MockMvc | Public list of active banks |
| GET /api/cards/my | ✅ H2/MockMvc | Paginated list of authenticated user's cards |
| POST /api/cards | ✅ H2/MockMvc | 201; enforces `XXXX-XXXX-XXXX-1234` masked format |
| PUT /api/cards/:id | ✅ H2/MockMvc | 200 owner-only; 403 for non-owner |
| DELETE /api/cards/:id | ✅ H2/MockMvc | 204 owner-only; 403 for non-owner; 404 if missing |
| PATCH /api/cards/:id/availability | ✅ H2/MockMvc | 200 owner-only; 403 for non-owner |
| GET /api/cards/search | ✅ H2/MockMvc | Filtered paginated search with `cardholderCount`, zero PII |
| POST /api/requests/preview | ✅ H2/MockMvc | BigDecimal 70/20/10 split breakdown preview |
| POST /api/requests | ✅ H2/MockMvc | 201; smart matches eligible cardholders & notifies via WebSocket |
| GET /api/requests/my | ✅ H2/MockMvc | Customer's paginated requests |
| GET /api/requests/incoming | ✅ H2/MockMvc | Cardholder's incoming matched requests |
| GET /api/requests/:id | ✅ H2/MockMvc | Participant-only (403 for unrelated users) |
| POST /api/requests/:id/accept | ✅ H2/MockMvc | Atomic pessimistic-lock allocation; 409 on race/expiry |
| POST /api/requests/:id/decline | ✅ H2/MockMvc | Cardholder decline |
| POST /api/requests/:id/cancel | ✅ H2/MockMvc | Customer cancel + recipient notifications |
| GET /api/notifications | ✅ H2/MockMvc | Paginated notifications |
| GET /api/notifications/unread-count | ✅ H2/MockMvc | Unread badge count |
| PATCH /api/notifications/:id/read | ✅ H2/MockMvc | Owner-only (403 for non-owner) |
| PATCH /api/notifications/read-all | ✅ H2/MockMvc | Bulk mark read |
| POST /api/auth/register | ✅ H2/MockMvc | 201 + tokens; duplicate & mismatch tested (400) |
| POST /api/auth/login | ✅ H2/MockMvc | 200 + tokens; bad password tested (401) |
| POST /api/auth/google | ✅ H2/MockMvc | Real `GoogleIdTokenVerifier` wired; dev stub gated by `GOOGLE_ALLOW_DEV_TOKENS` |
| POST /api/auth/refresh | ✅ H2/MockMvc | 200 + accessToken; active check & revoked rejection tested |
| POST /api/auth/logout | ✅ H2/MockMvc | 204; revokes refresh token |
| POST /api/auth/forgot-password | ✅ H2/MockMvc | Always 200; sends SMTP via `EmailService` or logs reset link in dev |
| POST /api/auth/reset-password | ✅ H2/MockMvc | 200; single-use enforced; revokes all refresh tokens |
| GET /api/auth/me | ✅ H2/MockMvc | 200 authenticated; 401 unauthenticated |
| PUT /api/auth/profile | ✅ H2/MockMvc | 200 updates `fullName` / `mobileNumber`; 401 unauthenticated |
| POST /api/auth/complete-onboarding | ✅ H2/MockMvc | 200 sets `onboardingCompleted=true`; 401 unauthenticated |
| All Phase 2–7 endpoints | ❌ Not written | — |

---

## Public Endpoints

### GET /api/health

Health check. No authentication required.

**Response 200:**
```json
{
  "status": "UP",
  "service": "DiscountBridge API",
  "version": "0.1.0",
  "timestamp": "2024-01-01T10:00:00Z"
}
```

---

## Authentication — /api/auth/*

### POST /api/auth/register

Register with email and password.

**Request body:**
```json
{
  "fullName": "M. Abhinav",
  "email": "abhinav@example.com",
  "password": "SecurePass123!",
  "confirmPassword": "SecurePass123!",
  "mobileNumber": "+919876543210",
  "acceptTerms": true
}
```

**Validation:**
- `fullName`: 2–100 characters, required
- `email`: valid email format, unique in database
- `password`: minimum 8 characters
- `confirmPassword`: must match `password`
- `mobileNumber`: 10–15 digits, `+` prefix allowed
- `acceptTerms`: must be `true`

**Response 201:**
```json
{
  "user": {
    "id": "uuid-string",
    "email": "abhinav@example.com",
    "fullName": "M. Abhinav",
    "mobileNumber": "+919876543210",
    "profilePicture": null,
    "emailVerified": false,
    "onboardingCompleted": false,
    "roles": ["USER"],
    "createdAt": "2024-01-01T10:00:00Z"
  },
  "tokens": {
    "accessToken": "eyJhbGciOiJIUzUxMiJ9...",
    "refreshToken": "uuid-v4-string",
    "tokenType": "Bearer",
    "expiresIn": 86400000
  }
}
```

**Errors:**
- `400` — validation failure (missing field, passwords don't match, etc.)
- `400` — "An account with this email already exists."

---

### POST /api/auth/login

**Request body:**
```json
{ "email": "abhinav@example.com", "password": "SecurePass123!" }
```

**Response 200:** Same structure as register response.

**Errors:**
- `401` — invalid email or password

---

### POST /api/auth/google

Authenticate with a Google ID token.

**Production:** Send the actual Google ID token from `@react-oauth/google`.  
**Development stub:** Use format `"dev:email@example.com:Full Name"` as the idToken.

**Request body:**
```json
{ "idToken": "google_id_token_here" }
```

**Response 200:** Same structure as register response (creates account on first login).

**Errors:**
- `400` — missing or empty idToken
- `400` — "Google OAuth is not configured. Set GOOGLE_CLIENT_ID in environment variables." (when real token sent without GOOGLE_CLIENT_ID configured)

---

### POST /api/auth/refresh

Get a new access token using a valid refresh token.

**Request body:**
```json
{ "refreshToken": "uuid-v4-refresh-token" }
```

**Response 200:**
```json
{ "accessToken": "eyJhbGciOiJIUzUxMiJ9..." }
```

**Errors:**
- `400` — missing refreshToken
- `400` — "Invalid refresh token." or "Refresh token expired or revoked."

---

### POST /api/auth/logout

Revoke the current refresh token. The access token expires naturally (no server-side blacklist for access tokens).

**Request body:**
```json
{ "refreshToken": "uuid-v4-refresh-token" }
```

**Response 204:** No content.

---

### POST /api/auth/forgot-password

Request a password reset link. Always returns success to prevent user enumeration.

**Request body:**
```json
{ "email": "abhinav@example.com" }
```

**Response 200:**
```json
{ "message": "If that email exists, a reset link has been sent." }
```

**Development behavior:** Logs reset token to server console. No email is sent.

---

### POST /api/auth/reset-password

Apply a new password using the reset token from the forgot-password email.

**Request body:**
```json
{
  "token": "reset-token-from-email",
  "newPassword": "NewSecurePass123!"
}
```

**Response 200:**
```json
{ "message": "Password reset successfully." }
```

**Errors:**
- `400` — missing token or newPassword shorter than 8 characters
- `400` — "Invalid or expired reset token."
- `400` — "Reset token has expired."

---

### GET /api/auth/me *(authenticated)*

Returns the current user's profile.

**Response 200:** UserDto (same as the `user` object in register/login responses).

---

### POST /api/auth/complete-onboarding *(authenticated)*

Marks onboarding as complete. Called after the user makes their card-owner choice.

**Request body:**
```json
{ "hasCard": true }
```

**Response 200:** Updated UserDto (with `onboardingCompleted: true`).

---

## Phase 2 Endpoints — Implemented (H2/MockMvc verified)

### GET /api/banks
List all active banks. Public. Returns `BankDto[]` (`id`, `name`, `code`, `logoUrl`, `isActive`).

### GET /api/cards/my *(authenticated)*
List the current user's own cards (paginated, default `page=0`, `size=20`, max `50`).

### POST /api/cards *(authenticated)*
Add a card. Body: `bankId`, `category` (`CREDIT` | `DEBIT`), `variant`, `maskedIdentifier` (strictly `XXXX-XXXX-XXXX-1234`), `supportedPlatforms`, `offerInfo`, `simulatedLimit`, `isAvailable`. Returns `201`.

### PUT /api/cards/:id *(authenticated)*
Update own card. Returns `403` if not owner, `404` if missing.

### DELETE /api/cards/:id *(authenticated)*
Remove own card. Returns `204`. Returns `403` if not owner, `404` if missing.

### PATCH /api/cards/:id/availability *(authenticated)*
Toggle or set `isAvailable` for own card. Returns `403` if not owner.

### GET /api/cards/search *(authenticated)*
Search available cards with zero cardholder PII (excludes `userId`, email, name, mobile, and `maskedIdentifier`). Query params: `bank`, `variant`, `platform`, `category`, `available`, `minLimit`, `maxLimit`, `page` (default 0), `size` (default 20). Returns `cardholderCount` for each bank+variant pair.

---

## Phase 3 Endpoints — Implemented (H2/MockMvc verified)

### POST /api/requests *(authenticated)*
Create a discount request.

### GET /api/requests/my *(authenticated)*
Customer's requests (paginated).

### GET /api/requests/incoming *(authenticated)*
Cardholder's incoming requests (paginated).

### POST /api/requests/:id/accept *(authenticated)*
Accept a request. Atomic — only one cardholder can succeed. Returns `409 Conflict` if already accepted by someone else.

### POST /api/requests/:id/decline *(authenticated)*
Decline an incoming request.

### POST /api/requests/:id/cancel *(authenticated)*
Cancel a request (customer only).

### GET /api/notifications *(authenticated)*
Paginated notification list.

### PATCH /api/notifications/:id/read *(authenticated)*
Mark one notification as read.

### PATCH /api/notifications/read-all *(authenticated)*
Mark all as read.

---

## Phase 4 Endpoints — Planned

### POST /api/payments/create-order *(authenticated)*
Create a Razorpay order. Returns `{ orderId, amount, currency }`.

### POST /api/payments/verify *(authenticated)*
Verify Razorpay payment signature. Backend verifies HMAC-SHA256. Only marks payment verified if signature matches.

### POST /api/payments/webhook
Razorpay webhook. Not authenticated with JWT — verified with Razorpay webhook secret. Idempotent.

---

## Phase 5 Endpoints — Planned

### POST /api/checkout/sessions *(authenticated)*
Create a 5-minute checkout session post-payment.

### GET /api/checkout/sessions/:id *(authenticated)*
Get session with server-side `expiresAt`. Frontend uses this for the countdown — never trusts client time.

### POST /api/checkout/sessions/:id/authorize *(authenticated)*
Simulate checkout authorization. Rejects if: expired, wrong user, amount exceeds approved, already used.

---

## Phase 6 Admin Endpoints — Planned

All require `ROLE_ADMIN`.

### GET /api/admin/stats
Platform statistics.

### GET /api/admin/users
Paginated user list with search.

### PUT /api/admin/commissions
Update commission split percentages.

### GET /api/admin/transactions
All transactions (paginated).

### GET /api/admin/audit-logs
Audit trail (paginated).

---

## WebSocket Events — Phase 3

**Endpoint:** `ws://localhost:8080/ws` (SockJS)  
**Protocol:** STOMP

**Subscribe to personal notifications:**
```
SUBSCRIBE /user/{userId}/queue/notifications
```

**Subscribe to a conversation:**
```
SUBSCRIBE /topic/conversation/{conversationId}
```

**Send a chat message:**
```
SEND /app/chat.send
{ "conversationId": "...", "content": "..." }
```

STOMP connection must include the JWT in the `Authorization` header or as a `token` connect header.
