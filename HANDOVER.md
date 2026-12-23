# DiscountBridge — Developer Handover Document

> **Read this entire file before touching any code.**  
> Update this file immediately after completing each significant feature.  
> Do not mark tasks complete unless you have actually verified them at runtime.

---

## Outgoing Developer

**Name:** M. Abhinav (Developer 1)  
**GitHub:** MedaAbhinav  
**Workspace during development:** `D:\DiscountBridge`  
**Remote:** https://github.com/MedaAbhinav/DiscountBridge  
**Status at handover:** Phase 1 structural work complete. No commits pushed yet. No runtime testing done (PostgreSQL unavailable).

---

## Repository State

The GitHub repository at https://github.com/MedaAbhinav/DiscountBridge has the initial commit `d35977e` ("Phase 1 foundation and developer handover documentation") pushed on `main`. Current local workspace path on this machine: `d:\Discount Bridge\DiscountBridge`.

---

### Last Completed Feature (Updated 2026-12-23)

- **Phase 1 (code + H2 tests):** Security route fixes, real `GoogleIdTokenVerifier` + `GoogleSignInButton`, `EmailService` (SMTP + dev log fallback), `ProfilePage` + `PUT /api/auth/profile`, `ResetPasswordPage`, Axios 401 fix, `AuthIntegrationTest` (6/6 passing).
- **Phase 2 (code + H2 tests):** Flyway `V5__create_cards_seed_data.sql` (`cards` + 25 demo users + 25 demo cards), `Bank`/`Card` entities & repos, `CardService`, `BankController`, `CardController`, `CardIntegrationTest` (4/4 passing), `MyCardsPage`, `CardSearchPage`, `BankCardVisual`, `CardFormModal`, `DeleteConfirmDialog`.
- **Phase 3 (code + H2 tests):** Flyway `V6` & `V7` (`discount_requests`, `request_recipients`, `request_allocations`, `notifications`), `CommissionService` (70/20/10 BigDecimal split), `NotificationService` (DB + STOMP push), `MatchingService` (smart matching, atomic pessimistic-lock allocation, scheduled expiry), `RequestController`, `NotificationController`, `RequestAndMatchingIntegrationTest` (4/4 passing incl. concurrent accept test), `RaiseRequestPage`, `MyRequestsPage`, `IncomingRequestsPage`, `RequestDetailPage`, `NotificationsPage`, `NotificationBell`.
- **Blocker remaining:** No `.env` / PostgreSQL credentials available on this machine — live Flyway `V1`–`V7` execution against PostgreSQL/Neon is still pending.

---

## Last Completed Feature

Phase 1 structural implementation: full project scaffold, frontend pages (landing, auth, onboarding, dashboard), Spring Boot backend (security, auth service, auth controller, JWT, entities, repositories, Flyway migrations V1–V4).

---

## Current Development Phase

**Phase 1 — Foundation and Authentication**

Structural status: **complete** (all files written, frontend builds, backend compiles).  
Runtime status: **unverified** (no PostgreSQL available during development).

---

## What Works Right Now (Verified)

| Item | Verification |
|------|-------------|
| `npx tsc --noEmit` | 0 TypeScript errors |
| `npm run build` | Succeeds, produces 302.33 kB JS + 31.27 kB CSS |
| `ResetPasswordPage.tsx` | Created and wired to `/reset-password` in `App.tsx` |
| Portable Maven wrapper (`mvnw` / `mvnw.cmd`) | Regenerated via `mvn wrapper:wrapper -Dmaven=3.9.6` |
| `mvn test -Dspring.profiles.active=test` | Compiles cleanly on JDK 24 (with Lombok 1.18.38 processor path) and passes `DiscountBridgeApplicationTests#contextLoads` (1/1) on H2 |
| `npm run dev` → http://localhost:5173 | Previously verified HTTP 200 |

---

## What Has NOT Been Verified

| Item | Reason |
|------|--------|
| Backend startup | PostgreSQL not installed on Phase 1 machine |
| `GET /api/health` → 200 | Backend not started |
| `POST /api/auth/register` | Backend not started |
| `POST /api/auth/login` | Backend not started |
| Flyway migrations running | Backend not started |
| Frontend ↔ backend communication | Backend not started |
| Refresh token rotation | Not tested |
| Protected route redirect | Not tested end-to-end |
| Onboarding flow end-to-end | Not tested end-to-end |

---

## Known Issues — Must Fix Before Phase 2

### Issue 1: mvnw.cmd contains a machine-specific path (FIXED)

Regenerated portable `mvnw`, `mvnw.cmd`, and `.mvn/wrapper/maven-wrapper.properties` using `mvn wrapper:wrapper -Dmaven=3.9.6`.
Also updated `backend/pom.xml` with `lombok.version=1.18.38` and an explicit `maven-compiler-plugin` `<annotationProcessorPaths>` block so compilation works on JDK 24 as well as JDK 21/22.

---

### Issue 2: PostgreSQL not configured (BLOCKER)

The backend will fail to start without a PostgreSQL database. Options:

**Local PostgreSQL:**
1. Install PostgreSQL 14+ from https://www.postgresql.org/download/windows/
2. Create the database:
   ```sql
   CREATE DATABASE discountbridge;
   CREATE USER discountbridge_user WITH PASSWORD 'choose_a_password';
   GRANT ALL PRIVILEGES ON DATABASE discountbridge TO discountbridge_user;
   ```
3. Set environment variables before running the backend.

**Neon (cloud, free, no install needed — recommended for quick start):**
1. Create a free account at https://neon.tech
2. Create project → database named `discountbridge`
3. Copy the connection string — format: `postgresql://user:pass@ep-xxx.neon.tech/discountbridge?sslmode=require`
4. Convert to JDBC: `jdbc:postgresql://ep-xxx.neon.tech/discountbridge?sslmode=require`
5. Set `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` from the Neon dashboard.

---

### Issue 3: npm audit — 15 vulnerabilities

```
15 vulnerabilities (13 moderate, 1 high, 1 critical)
```

**Breakdown and assessment:**

| Severity | Package | CVE / Advisory | Impact on this project |
|----------|---------|----------------|----------------------|
| Critical | esbuild ≤ 0.24.2 | GHSA-67mh-4wv8-2f99 | esbuild dev server accepts cross-origin requests. **Dev-only impact** — does not affect the production build. Safe to leave for now; fix before making the dev server publicly accessible. |
| High | react-router-dom 6.x | GHSA-wrjc-x8rr-h8h6, GHSA-337j-9hxr-rhxg, GHSA-7m2v-44vx-v55w, GHSA-x8j4-g9rr-8j87 | Open redirect via backslash/tab, ReDoS in matchPath, arbitrary constructor injection via SSR hydration. The SSR hydration issue (GHSA-337j-9hxr-rhxg) is **not applicable** because this project does not use SSR. The open redirect issues are real but require user-controlled URL input. Assess before production deployment. |
| Moderate (13) | eslint, @typescript-eslint/*, vite, minimatch, glob, rimraf, flat-cache, file-entry-cache | Various | All are **dev dependencies only** — they are not included in the production build and present no runtime risk to deployed users. |

**Installed versions:** react-router-dom 6.30.6, vite 5.4.21, esbuild 0.21.5.

**Recommended action before Phase 2:**
- Run `npm audit fix` — this fixes issues that don't require breaking changes.
- Do NOT run `npm audit fix --force` yet — it would upgrade react-router-dom to v7, which has breaking API changes that would require rewriting App.tsx routing.
- Upgrade react-router-dom to v7 as a separate planned task (Phase 6 hardening).

---

### Issue 4: Google OAuth uses a development stub (FIXED)

Implemented real `GoogleIdTokenVerifier` verification in `AuthService.verifyGoogleToken()` using `app.google.client-id`. The `dev:email:name` stub is now strictly disabled unless `app.google.allow-dev-tokens=true` (`GOOGLE_ALLOW_DEV_TOKENS=true`). Frontend now wraps the app in `GoogleOAuthProvider` and renders `<GoogleLogin />` via `GoogleSignInButton.tsx` on Login/Register pages when `VITE_GOOGLE_CLIENT_ID` is configured.

---

### Issue 5: Email sending not implemented (FIXED)

Added `EmailService` using `JavaMailSender` (`spring-boot-starter-mail`). When `MAIL_USERNAME` and SMTP settings are configured, `forgotPassword()` sends an actual password-reset email pointing to `${FRONTEND_URL}/reset-password?token=...`. When SMTP is unconfigured, it safely falls back to logging the reset link in development.

---

### Issue 6: ResetPasswordPage shares component with ForgotPasswordPage (FIXED)

Created dedicated `frontend/src/pages/auth/ResetPasswordPage.tsx` that reads `?token=` from URL search params, validates password strength and confirmation, calls `authApi.resetPassword(token, newPassword)`, and renders missing-token and success states. Updated `/reset-password` in `frontend/src/App.tsx` to use `<ResetPasswordPage />`.

---

## Completed Modules — Full File List

```
D:\DiscountBridge\
├── .env.example
├── .gitignore
├── API.md
├── DATABASE.md
├── DEPLOYMENT.md
├── HANDOVER.md                        ← this file
├── NEXT_DEVELOPER_PROMPT.md
├── PROGRESS.md
├── PROJECT_REQUIREMENTS.md
├── README.md
├── TESTING.md
│
├── .kiro/specs/discountbridge/
│   ├── design.md
│   ├── requirements.md
│   └── tasks.md
│
├── frontend/
│   ├── .env.example
│   ├── .gitignore
│   ├── index.html
│   ├── package.json                   ← react-router-dom ^6.22.3, vite ^5.2.0
│   ├── package-lock.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   ├── tsconfig.node.json
│   ├── vercel.json                    ← SPA rewrite rules
│   ├── vite.config.ts                 ← proxy /api and /ws to :8080
│   ├── public/
│   │   └── vite.svg
│   └── src/
│       ├── App.tsx                    ← full route tree, all routes defined
│       ├── index.css                  ← Tailwind + custom component classes
│       ├── main.tsx
│       ├── vite-env.d.ts              ← ImportMeta.env type declarations
│       ├── api/
│       │   ├── auth.ts                ← authApi calls
│       │   └── client.ts              ← Axios instance + JWT interceptors
│       ├── components/ui/
│       │   ├── LoadingSpinner.tsx
│       │   └── ProtectedRoute.tsx     ← auth guard + onboarding redirect + role guard
│       ├── contexts/
│       │   ├── AuthContext.tsx        ← login, register, Google, logout, persist
│       │   └── ThemeContext.tsx       ← light/dark, persisted to localStorage
│       ├── layouts/
│       │   ├── AppLayout.tsx          ← sidebar, header, mobile nav, user dropdown
│       │   └── AuthLayout.tsx         ← gradient wrapper for auth pages
│       ├── pages/
│       │   ├── LandingPage.tsx        ← hero, how-it-works, features, CTA
│       │   ├── PlaceholderPage.tsx    ← stub for Phase 2–7 routes
│       │   ├── auth/
│       │   │   ├── ForgotPasswordPage.tsx
│       │   │   ├── LoginPage.tsx
│       │   │   └── RegisterPage.tsx
│       │   ├── dashboard/
│       │   │   └── DashboardPage.tsx  ← stats cards, quick actions, empty states
│       │   └── onboarding/
│       │       └── OnboardingPage.tsx ← card-owner choice
│       └── types/
│           └── index.ts               ← User, Card, DiscountRequest, etc.
│
└── backend/
    ├── mvnw.cmd                       ← ⚠️ MACHINE-SPECIFIC PATH — fix before use
    ├── pom.xml                        ← Spring Boot 3.3.6, Java 21 target
    ├── .mvn/wrapper/
    │   └── maven-wrapper.properties   ← points to Maven 3.9.6 download URL
    └── src/
        ├── main/
        │   ├── java/com/discountbridge/
        │   │   ├── DiscountBridgeApplication.java
        │   │   ├── config/
        │   │   │   ├── SecurityConfig.java      ← JWT, CORS, stateless, role routes
        │   │   │   └── WebSocketConfig.java     ← STOMP/SockJS for Phase 3
        │   │   ├── controller/
        │   │   │   ├── AuthController.java      ← /api/auth/* endpoints
        │   │   │   └── HealthController.java    ← GET /api/health
        │   │   ├── dto/
        │   │   │   ├── request/
        │   │   │   │   ├── LoginRequest.java
        │   │   │   │   └── RegisterRequest.java
        │   │   │   └── response/
        │   │   │       └── AuthResponse.java    ← user DTO + token DTO
        │   │   ├── entity/
        │   │   │   ├── PasswordResetToken.java
        │   │   │   ├── RefreshToken.java
        │   │   │   └── User.java                ← implements UserDetails
        │   │   ├── exception/
        │   │   │   ├── GlobalExceptionHandler.java
        │   │   │   ├── ResourceNotFoundException.java
        │   │   │   └── UnauthorizedException.java
        │   │   ├── repository/
        │   │   │   ├── PasswordResetTokenRepository.java
        │   │   │   ├── RefreshTokenRepository.java
        │   │   │   └── UserRepository.java
        │   │   ├── security/
        │   │   │   ├── JwtAuthenticationFilter.java
        │   │   │   ├── JwtTokenProvider.java
        │   │   │   └── UserDetailsServiceImpl.java
        │   │   └── service/
        │   │       └── AuthService.java         ← register, login, Google stub, JWT
        │   └── resources/
        │       ├── application.properties       ← all secrets via env vars
        │       ├── application-test.properties  ← H2 in-memory for tests
        │       └── db/migration/
        │           ├── V1__create_users_tables.sql
        │           ├── V2__create_token_tables.sql
        │           ├── V3__seed_banks.sql        ← 5 banks seeded
        │           └── V4__create_audit_logs.sql
        └── test/java/com/discountbridge/
            └── DiscountBridgeApplicationTests.java
```

---

## Database Migrations Applied

None yet — Flyway has not run because the backend has not been started against a database. The four migration files are written and will apply automatically on first backend startup.

---

## Environment Variables Required

**Backend (set in shell before `mvn spring-boot:run`):**

| Variable | Required | Notes |
|----------|----------|-------|
| `DB_URL` | ✅ | e.g. `jdbc:postgresql://localhost:5432/discountbridge` |
| `DB_USERNAME` | ✅ | e.g. `discountbridge_user` |
| `DB_PASSWORD` | ✅ | Your database password |
| `JWT_SECRET` | ✅ | Minimum 64 characters, random string |
| `CORS_ALLOWED_ORIGINS` | ✅ | `http://localhost:5173` for local dev |
| `GOOGLE_CLIENT_ID` | ⚠️ | Optional for dev (uses stub); required for real Google OAuth |
| `RAZORPAY_KEY_ID` | ❌ | Phase 4 only |
| `RAZORPAY_KEY_SECRET` | ❌ | Phase 4 only |
| `RAZORPAY_WEBHOOK_SECRET` | ❌ | Phase 4 only |
| `MAIL_USERNAME` | ❌ | Phase 1 extended — email sending |
| `MAIL_PASSWORD` | ❌ | Phase 1 extended — email sending |

**Frontend (`frontend/.env`):**

| Variable | Required | Notes |
|----------|----------|-------|
| `VITE_API_BASE_URL` | ✅ | `http://localhost:8080/api` |
| `VITE_WS_URL` | ✅ | `ws://localhost:8080/ws` |
| `VITE_GOOGLE_CLIENT_ID` | ⚠️ | Optional for dev; required for Google Sign-In |
| `VITE_RAZORPAY_KEY_ID` | ❌ | Phase 4 only |

---

## Commands to Run the Application

### Frontend

```powershell
cd frontend
npm install        # First time only
npm run dev        # Development: http://localhost:5173
npm run build      # Production build
npx tsc --noEmit   # Type check only
```

### Backend (Windows PowerShell)

```powershell
cd backend

# Set required environment variables
$env:DB_URL = "jdbc:postgresql://localhost:5432/discountbridge"
$env:DB_USERNAME = "discountbridge_user"
$env:DB_PASSWORD = "your_password_here"
$env:JWT_SECRET = "YourSecretAtLeast64CharsLongPleaseChangeThis!!!"
$env:CORS_ALLOWED_ORIGINS = "http://localhost:5173"

# If Maven is on PATH:
mvn spring-boot:run

# Compile only (no DB needed):
mvn compile

# Package JAR:
mvn package -DskipTests
```

---

## Git State

- Remote: https://github.com/MedaAbhinav/DiscountBridge
- Branch: `main`
- Commits: **0** — nothing has been pushed
- Local uncommitted files: entire codebase (78 files)
- Desktop clone at `C:\Users\abhin\Desktop\DiscountBridge`: empty, same remote

**Before pushing:** Verify `.gitignore` excludes secrets. Check `git status` output carefully. Do not commit any `.env` file.

---

## Exact Next Tasks (Priority Order)

### Priority 1 — Fix Phase 1 blockers (before writing any new feature)

**Step 1.1: Fix mvnw.cmd**
Replace with a proper portable wrapper. Run from `backend/`:
```
mvn wrapper:wrapper -Dmaven=3.9.6
```
This overwrites `mvnw.cmd` and `.mvn/wrapper/maven-wrapper.properties` with proper portable files.

**Step 1.2: Set up PostgreSQL**
Use Neon (free, no install) or install PostgreSQL locally. Create the database and user. Document the connection string — do not commit it.

**Step 1.3: Run the backend and verify startup**
```powershell
cd backend
# Set env vars as above
mvn spring-boot:run
```
Expected: Flyway runs V1–V4 migrations, Spring starts on port 8080.  
Verify: `GET http://localhost:8080/api/health` → `{ "status": "UP" }`

**Step 1.4: Test authentication endpoints with Postman**
- `POST /api/auth/register` with valid body → 201 + tokens
- `POST /api/auth/login` → 200 + tokens
- `GET /api/auth/me` with Bearer token → 200 + user object
- Duplicate registration → 400 "email already exists"

**Step 1.5: Test frontend ↔ backend end-to-end**
- Open http://localhost:5173
- Register a new account via the UI
- Complete onboarding
- Confirm dashboard loads and shows correct username
- Sign out and sign back in

**Step 1.6: Fix npm vulnerabilities**
```bash
cd frontend
npm audit fix
```
Do NOT use `--force`. Verify the app still builds and runs after the fix.

**Step 1.7: Create ResetPasswordPage.tsx**
Create `frontend/src/pages/auth/ResetPasswordPage.tsx` that reads the `?token=` query param and calls `POST /api/auth/reset-password`. Update App.tsx to use it on the `/reset-password` route.

**Step 1.8: First Git commit**
Once Phase 1 is verified working end-to-end:
```bash
cd D:\DiscountBridge
git add .
git commit -m "feat: Phase 1 complete — authentication, frontend scaffold, Spring Boot backend"
git push -u origin main
```

### Priority 2 — Phase 2: Card Management

Only after Phase 1 blockers are resolved. See `.kiro/specs/discountbridge/tasks.md` Tasks 2.1–2.3.

Short summary:
1. Flyway migration V5: `cards` table, `card_offers` table.
2. 25 demo card seed records (5 per bank, clearly labeled `is_demo = TRUE`).
3. 25 demo user accounts for the demo cards.
4. `Card` entity, `CardRepository`, `CardService`, `CardController`.
5. API: GET /api/cards/my, POST /api/cards, PUT /api/cards/:id, DELETE /api/cards/:id, PATCH /api/cards/:id/availability, GET /api/cards/search.
6. Frontend: `MyCardsPage.tsx`, `AddCardModal`, `EditCardModal`, `CardSearchPage.tsx`.

---

## Remaining Development Roadmap

| Phase | Features | Priority |
|-------|----------|----------|
| 1 (fix) | PostgreSQL setup, runtime verification, React Router vuln assessment, ResetPasswordPage | Immediate |
| 2 | Card management (25 demo cards, search, filters) | Next |
| 3 | Raise request, smart matching, atomic allocation, real-time WebSocket notifications | After Phase 2 |
| 4 | Commission engine, Razorpay Test Mode, payment verification, webhooks, earnings ledger | After Phase 3 |
| 5 | 5-minute checkout session, private chat, transaction timeline | After Phase 4 |
| 6 | Admin dashboard, rate limiting, security hardening, testing | After Phase 5 |
| 7 | Vercel + Render + Neon deployment, final verification | Last |

Full task breakdown: `.kiro/specs/discountbridge/tasks.md`

---

## GitHub Push Instructions

The workspace at `D:\DiscountBridge` is already configured with the correct remote:
```
origin  https://github.com/MedaAbhinav/DiscountBridge.git
```

The remote repository is empty. After verifying Phase 1 works end-to-end:

```powershell
cd D:\DiscountBridge

# Review what will be committed
git status
git diff --stat

# Stage everything (node_modules and secrets are excluded by .gitignore)
git add .

# Review staged files
git status

# Commit
git commit -m "feat: Phase 1 complete — authentication, frontend scaffold, Spring Boot backend

- React 18 + TypeScript + Vite + Tailwind CSS frontend
- Spring Boot 3.3.6 + Spring Security 6 backend  
- JWT authentication (access + refresh tokens)
- Flyway migrations V1-V4 (users, tokens, banks, audit_logs)
- Landing page, login, register, onboarding, dashboard
- AppLayout, AuthLayout, ProtectedRoute
- AuthContext, ThemeContext (light/dark mode)
- 5 banks seeded in V3 migration

Co-developed by: M. Abhinav"

# Push
git push -u origin main
```

**Do not push until you have:**
1. Confirmed `git status` shows no `.env` files or secrets
2. Confirmed the backend starts successfully
3. Reviewed the commit diff

---

## Instructions for Incoming Developer

1. Read this file completely.
2. Read `NEXT_DEVELOPER_PROMPT.md` — it contains everything you need to paste into your AI coding tool.
3. Clone the repository (or pull if already cloned).
4. Do NOT delete or rewrite existing files. The architecture is intentional.
5. Fix the Phase 1 blockers in order (mvnw.cmd → PostgreSQL → runtime test → npm audit fix → ResetPasswordPage).
6. Only after Phase 1 is verified end-to-end, begin Phase 2.
7. Update `PROGRESS.md` and `HANDOVER.md` after each significant completed feature.
8. Commit frequently with descriptive messages.
9. Never commit `.env` files, `node_modules/`, `target/`, or `dist/`.
