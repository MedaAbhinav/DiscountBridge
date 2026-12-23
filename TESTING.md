# DiscountBridge — Testing Documentation

## Testing Strategy

| Layer | Tool | Type |
|-------|------|------|
| Backend unit | JUnit 5 + Mockito | Service and utility logic |
| Backend integration | @SpringBootTest + H2 | Controller and repository |
| API | Postman | Manual endpoint testing |
| Frontend | Manual + browser DevTools | UI flows, responsive |
| Security | Postman | Auth bypass, object-level access attempts |
| Concurrency | Custom load test | Simultaneous accept race condition |

---

## Actual Test Results — Phase 1

| Test | Command | Result | Date |
|------|---------|--------|------|
| Frontend TypeScript compile | `npx tsc --noEmit` | ✅ 0 errors | 2026-12-23 |
| Frontend production build | `npm run build` | ✅ 10.30s, 371.30 kB JS, 45.37 kB CSS | 2026-12-23 |
| Frontend dev server | `npm run dev` | ✅ HTTP 200 on http://localhost:5173 | Phase 1 |
| Backend Java compile (JDK 24 → release 21) | `mvn test -o -Dspring.profiles.active=test` | ✅ 0 errors (53 main + 4 test) | 2026-12-23 |
| Backend Spring context & MockMvc tests (H2) | `mvn test -o -Dspring.profiles.active=test` | ✅ 15/15 passed (`AuthIntegrationTest` 6/6, `CardIntegrationTest` 4/4, `RequestAndMatchingIntegrationTest` 4/4 incl. concurrent accept race test, `DiscountBridgeApplicationTests` 1/1) | 2026-12-23 |
| npm audit | `npm audit fix` | ⚠️ 10 vulns remain (8 moderate, 1 high, 1 critical — all require major `--force` upgrades) | 2026-12-23 |
| Backend startup (PostgreSQL) | `mvn spring-boot:run` | ❌ Not run — PostgreSQL/Neon not configured | — |
| Frontend ↔ backend live e2e (PostgreSQL) | Manual | ❌ Not tested | — |

---

## npm Audit Detail

Checked on Phase 1 machine. `npm audit` output summary:

```
15 vulnerabilities (13 moderate, 1 high, 1 critical)
```

| Package | Severity | Advisory | Dev-only? | Action required |
|---------|----------|----------|-----------|-----------------|
| esbuild ≤ 0.24.2 | Critical | GHSA-67mh-4wv8-2f99 | Yes (vite dep) | Low risk in this project — dev server only, not production. Run `npm audit fix`. |
| react-router / react-router-dom 6.0–7.17 | High | GHSA-wrjc-x8rr-h8h6, GHSA-337j-9hxr-rhxg, GHSA-7m2v-44vx-v55w, GHSA-x8j4-g9rr-8j87 | No | SSR hydration CVE not applicable (no SSR). Open redirect requires attacker-controlled navigation. Run `npm audit fix`. Full upgrade to v7 is a planned Phase 6 task. |
| eslint ≤ 9.0.0-rc, @typescript-eslint/* | Moderate | GHSA-c6wh-w8c3-cv3g, GHSA-g3hv-75wg-m249, GHSA-c859-jr93-m5j4 | Yes (dev only) | No production impact. Run `npm audit fix`. |
| glob, minimatch, rimraf, flat-cache, file-entry-cache | Moderate | Various | Yes (dev only) | No production impact. Run `npm audit fix`. |

**Installed versions at Phase 1 handover:**
- react-router-dom: 6.30.6
- vite: 5.4.21
- esbuild: 0.21.5

**Recommended fix command:**
```bash
cd frontend
npm audit fix
# Then verify:
npm run build
npm run dev
```
Do NOT use `npm audit fix --force` — that would force-upgrade react-router-dom to v7 with breaking API changes.

---

## Manual Test Procedures (for next developer)

### Phase 1 — Authentication

**Register new user:**
```
POST http://localhost:8080/api/auth/register
Content-Type: application/json

{
  "fullName": "Test User",
  "email": "test@example.com",
  "password": "Test1234!",
  "confirmPassword": "Test1234!",
  "mobileNumber": "+919876543210",
  "acceptTerms": true
}
Expected: 201 + { user: {...}, tokens: { accessToken, refreshToken, ... } }
```

**Duplicate email:**
```
Same body as above, repeated.
Expected: 400 + { message: "An account with this email already exists." }
```

**Login:**
```
POST http://localhost:8080/api/auth/login
{ "email": "test@example.com", "password": "Test1234!" }
Expected: 200 + tokens
```

**Wrong password:**
```
{ "email": "test@example.com", "password": "wrongpass" }
Expected: 401
```

**Get current user:**
```
GET http://localhost:8080/api/auth/me
Authorization: Bearer {access_token}
Expected: 200 + user object
```

**Complete onboarding:**
```
POST http://localhost:8080/api/auth/complete-onboarding
Authorization: Bearer {access_token}
{ "hasCard": true }
Expected: 200 + updated user (onboardingCompleted: true)
```

**Refresh token:**
```
POST http://localhost:8080/api/auth/refresh
{ "refreshToken": "{refresh_token_from_login}" }
Expected: 200 + { accessToken: "..." }
```

**Forgot password (dev mode — check server console log):**
```
POST http://localhost:8080/api/auth/forgot-password
{ "email": "test@example.com" }
Expected: 200 + { message: "If that email exists..." }
Server log should contain: [DEV ONLY] Password reset token for test@example.com: {uuid}
```

**Health check:**
```
GET http://localhost:8080/api/health
Expected: 200 + { "status": "UP", "service": "DiscountBridge API", "version": "0.1.0" }
```

---

## Planned Tests — Phase 2 and Beyond

### Phase 2 — Card Management
- [ ] Add card: valid data → 201
- [ ] Add card: missing required fields → 400
- [ ] Toggle availability: own card → success
- [ ] Toggle availability: other user's card → 403
- [ ] Search: bank=HDFC filter → returns only HDFC cards
- [ ] Search: available=true → returns only available cards

### Phase 3 — Matching and Requests
- [ ] Create request → eligible HDFC cardholders notified, ICICI cardholders NOT notified
- [ ] Accept request: cardholder 1 accepts → 200; cardholder 2 accepts same request → 409
- [ ] Request auto-expires after timeout
- [ ] Customer cancels request → cardholders see cancellation notification
- [ ] Request owner's own cards excluded from matching

### Phase 4 — Payments
- [ ] Create Razorpay order → valid orderId returned
- [ ] Payment with Razorpay test card 4111111111111111 → success
- [ ] Payment failure → transaction marked PAYMENT_FAILED
- [ ] Invalid payment signature → rejected (do not mark payment as verified)
- [ ] Duplicate webhook → idempotent (no double-recording)

### Phase 5 — Checkout Session
- [ ] Session created post-payment → has expiresAt in future
- [ ] Browser refresh mid-session → countdown resumes from server expiresAt, not reset
- [ ] Session authorize at t+4m50s → success
- [ ] Session authorize at t+5m10s → 410 Gone (expired server-side)
- [ ] Amount > approved → rejected
- [ ] Session reuse after COMPLETED → rejected

### Phase 6 — Security
- [ ] User A accesses User B's transaction by ID → 403
- [ ] Non-admin JWT accesses /api/admin/* → 403
- [ ] SQL injection attempt in search param → 400 (not 500 or data leak)
- [ ] Rate limit: 10+ login attempts in 60s → 429

---

## Razorpay Test Cards

| Card number | Network | Result |
|-------------|---------|--------|
| 4111 1111 1111 1111 | Visa | Success |
| 4000 0000 0000 0002 | Visa | Failure |
| 5500 0000 0000 0004 | Mastercard | Success |

OTP for test: `123456`
