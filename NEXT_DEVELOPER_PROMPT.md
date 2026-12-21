# DiscountBridge — Continuation Prompt for Next Developer

**Paste the entire contents of this file into your AI coding tool (Kiro, Antigravity, or any other) to continue development without needing the previous chat history.**

---

## Context

You are continuing development of **DiscountBridge**, a full-stack web application and B.Tech CSE Final Year Project at JNTUA College of Engineering, Pulivendula.

**Team:** M. Abhinav (Developer 1, outgoing) · S. Saiteja · Zishan Md · Y. Naga Jyothi · S. Ruksana  
**GitHub:** https://github.com/MedaAbhinav/DiscountBridge  
**Working directory:** wherever you cloned the repository

**Critical rule: Do not rewrite or delete existing working code.** The previous developer has already built Phase 1. You are continuing from that foundation.

---

## Project Objective

DiscountBridge connects customers who cannot use bank-specific credit card discounts (e.g., "10% off with HDFC Credit Card" on Flipkart) with cardholders who are willing to share those benefits in exchange for a commission.

**Three parties benefit:**
1. **Customer** — saves money on purchases
2. **Cardholder** — earns commission from card benefits
3. **DiscountBridge platform** — earns a configurable fee

**Example transaction:**
- Product price: ₹25,000
- HDFC bank discount: ₹3,000 (12%)
- Discounted price: ₹22,000
- Customer pays: ₹22,900 (discounted price + cardholder commission ₹600 + platform fee ₹300)
- Customer saves: ₹2,100 vs original price
- Cardholder earns: ₹600
- Platform earns: ₹300
- Default split: 70% customer savings / 20% cardholder / 10% platform (admin-configurable)

---

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite 5, Tailwind CSS 3, React Router v6, Axios, Lucide React |
| Backend | Java 22, Spring Boot 3.3.6, Spring Security 6, Spring Data JPA, Spring WebSocket |
| Database | PostgreSQL 14+, Flyway migrations |
| Auth | JWT (JJWT 0.12.5), Google OAuth 2.0 |
| Payments | Razorpay Test Mode (Phase 4) |
| Real-time | Spring WebSocket STOMP/SockJS (Phase 3) |
| Deployment | Vercel (frontend), Render (backend), Neon (database) |

**Build tools:** Maven 3.9.6, Node.js 18+, npm  
**Java version on original dev machine:** 22 (pom.xml targets Java 21 — compatible)

---

## What Was Built in Phase 1 (Already Exists)

### Frontend — verified builds and runs

**All files at `frontend/src/`:**

| File | What it does |
|------|-------------|
| `App.tsx` | Full route tree. All routes for Phase 1–7 are defined. Phase 2–7 routes render `PlaceholderPage`. |
| `index.css` | Tailwind directives + custom component classes (`.btn-primary`, `.input-field`, `.card`, `.badge-*`) |
| `vite-env.d.ts` | Vite env type declarations |
| `api/client.ts` | Axios instance with base URL, JWT attach interceptor, auto-refresh on 401, token storage helpers |
| `api/auth.ts` | `authApi` — register, login, googleAuth, refresh, logout, forgotPassword, resetPassword, me, completeOnboarding |
| `contexts/AuthContext.tsx` | `useAuth()` — user state, login, register, loginWithGoogle, logout, updateUser |
| `contexts/ThemeContext.tsx` | `useTheme()` — light/dark mode, persisted to localStorage |
| `layouts/AppLayout.tsx` | Sidebar nav (all 12 nav items), mobile hamburger, user dropdown, theme toggle |
| `layouts/AuthLayout.tsx` | Gradient wrapper for auth pages |
| `components/ui/LoadingSpinner.tsx` | Spinner component + `FullPageLoader` |
| `components/ui/ProtectedRoute.tsx` | `ProtectedRoute` (auth + onboarding redirect + role guard), `PublicOnlyRoute` |
| `pages/LandingPage.tsx` | Professional landing page with hero, steps, bank list, features, footer |
| `pages/auth/LoginPage.tsx` | Email/password login form |
| `pages/auth/RegisterPage.tsx` | Registration form with password strength meter |
| `pages/auth/ForgotPasswordPage.tsx` | Forgot password with success state |
| `pages/onboarding/OnboardingPage.tsx` | Card-owner vs non-owner choice after first login |
| `pages/dashboard/DashboardPage.tsx` | Dashboard with stats, quick actions, empty states |
| `pages/PlaceholderPage.tsx` | Stub with phase label for unimplemented routes |
| `types/index.ts` | TypeScript interfaces: User, AuthTokens, Card, DiscountRequest, Notification, etc. |

**Verified facts:**
- `npx tsc --noEmit` → 0 errors
- `npm run build` → succeeds, 296 KB JS bundle
- `npm run dev` → serves at http://localhost:5173, HTTP 200

**Known frontend issues:**
1. `npm audit` reports 15 vulnerabilities (1 critical in esbuild dev server — dev-only risk; 1 high in react-router-dom v6 — open redirect, low risk in this SSR-free app; 13 moderate in dev deps). Run `npm audit fix` to clear non-breaking ones.
2. `/reset-password` route renders `ForgotPasswordPage` instead of a dedicated token-aware page. `ResetPasswordPage.tsx` does not exist yet.
3. Google Sign-In button shows an informational notice instead of the real Google button (requires `VITE_GOOGLE_CLIENT_ID`).

### Backend — verified compiles (not runtime-tested)

**All files at `backend/src/main/java/com/discountbridge/`:**

| File | What it does |
|------|-------------|
| `DiscountBridgeApplication.java` | Spring Boot entry point with `@EnableScheduling` |
| `config/SecurityConfig.java` | JWT filter chain, CORS from env var, stateless sessions, role routes |
| `config/WebSocketConfig.java` | STOMP/SockJS on `/ws`, configured for Phase 3 notifications |
| `controller/AuthController.java` | All `/api/auth/*` endpoints |
| `controller/HealthController.java` | `GET /api/health` |
| `dto/request/RegisterRequest.java` | Bean validation annotations |
| `dto/request/LoginRequest.java` | Bean validation annotations |
| `dto/response/AuthResponse.java` | Nested `UserDto` and `TokenDto` records |
| `entity/User.java` | JPA entity, implements `UserDetails`, `@ElementCollection` for roles |
| `entity/RefreshToken.java` | Hashed, expiry, revoked flag |
| `entity/PasswordResetToken.java` | Hashed, single-use, 1-hour expiry |
| `repository/UserRepository.java` | `findByEmail`, `existsByEmail` |
| `repository/RefreshTokenRepository.java` | `findByTokenHash`, `revokeAllUserTokens` (JPQL) |
| `repository/PasswordResetTokenRepository.java` | `findByTokenHashAndUsedFalse` |
| `security/JwtTokenProvider.java` | JJWT 0.12.5, generate/validate/extract, HMAC-SHA512 |
| `security/JwtAuthenticationFilter.java` | Per-request Bearer token extraction |
| `security/UserDetailsServiceImpl.java` | Loads `User` by email |
| `service/AuthService.java` | Register, login, Google (dev stub), refresh, logout, forgotPassword, resetPassword, completeOnboarding |
| `exception/GlobalExceptionHandler.java` | `@RestControllerAdvice`, consistent JSON error format |
| `exception/ResourceNotFoundException.java` | 404 wrapper |
| `exception/UnauthorizedException.java` | 403 wrapper |

**Flyway migrations at `backend/src/main/resources/db/migration/`:**

| File | Tables / Data |
|------|--------------|
| V1__create_users_tables.sql | `users`, `user_roles` |
| V2__create_token_tables.sql | `refresh_tokens`, `password_reset_tokens` |
| V3__seed_banks.sql | `banks` table + 5 banks (HDFC, ICICI, SBI, AXIS, KOTAK) |
| V4__create_audit_logs.sql | `audit_logs` |

**application.properties:** All secrets read from env vars. No hardcoded credentials.  
**application-test.properties:** H2 in-memory, Flyway disabled — for unit tests.

**Known backend issues:**
1. `mvnw.cmd` contains a hardcoded path `C:\Users\abhin\.m2\...` — this only works on Abhinav's machine. Fix with: `mvn wrapper:wrapper -Dmaven=3.9.6` from the `backend/` directory.
2. Backend has never been run against a database. All runtime behavior is unverified.
3. `AuthService.verifyGoogleToken()` only accepts development tokens in format `dev:email:name`. Real Google ID tokens will throw an exception. See the TODO comment in the method.
4. `AuthService.forgotPassword()` logs the reset token to the console but does not send email.

---

## What Does NOT Exist Yet (Phases 2–7)

The following are entirely unimplemented. All routes for them in `App.tsx` render `PlaceholderPage`:

- Card management (`/api/cards/*`, `MyCardsPage.tsx`, `CardSearchPage.tsx`)
- Discount requests (`/api/requests/*`, `RaiseRequestPage.tsx`, `IncomingRequestsPage.tsx`)
- Smart matching and atomic allocation (`MatchingService.java`)
- Real-time WebSocket notifications
- Razorpay payment integration
- Commission engine (`CommissionCalculator.java`, `CommissionSetting` entity)
- Five-minute checkout sessions
- Private chat
- Transaction timeline
- Admin dashboard
- Rate limiting
- ResetPasswordPage (frontend)

---

## Project File Structure

```
DiscountBridge/
├── .env.example                      ← Backend env template
├── .gitignore                        ← Excludes .env, node_modules, target, dist
├── README.md
├── PROJECT_REQUIREMENTS.md
├── PROGRESS.md                       ← Detailed status per feature
├── HANDOVER.md                       ← Current issues + git instructions
├── NEXT_DEVELOPER_PROMPT.md          ← This file
├── DATABASE.md                       ← Schema through Phase 5
├── API.md                            ← All endpoints (implemented + planned)
├── TESTING.md                        ← Test results + manual test procedures
├── DEPLOYMENT.md                     ← Vercel + Render + Neon guide
│
├── .kiro/specs/discountbridge/
│   ├── requirements.md               ← Structured FR + NFR
│   ├── design.md                     ← Architecture decisions
│   └── tasks.md                      ← Phase-by-phase task checklist
│
├── frontend/
│   ├── .env.example                  ← Vite env template
│   ├── vercel.json                   ← SPA rewrite rules
│   ├── vite.config.ts                ← Proxy /api and /ws to :8080
│   ├── tailwind.config.js            ← Custom navy + emerald palette
│   ├── package.json                  ← react@18, react-router-dom@6, axios, lucide-react
│   └── src/
│       ├── App.tsx                   ← Full route tree
│       ├── api/client.ts             ← Axios + JWT interceptors
│       ├── api/auth.ts               ← All auth API calls
│       ├── contexts/AuthContext.tsx
│       ├── contexts/ThemeContext.tsx
│       ├── layouts/AppLayout.tsx     ← Sidebar + header
│       ├── layouts/AuthLayout.tsx
│       ├── components/ui/
│       ├── pages/LandingPage.tsx     ← Fully implemented
│       ├── pages/auth/               ← Login, Register, ForgotPassword
│       ├── pages/onboarding/         ← Card-owner choice
│       ├── pages/dashboard/          ← Empty-state dashboard
│       ├── pages/PlaceholderPage.tsx ← All Phase 2–7 routes
│       └── types/index.ts            ← TypeScript interfaces
│
└── backend/
    ├── pom.xml                       ← Spring Boot 3.3.6, JJWT 0.12.5, Flyway, Lombok
    ├── mvnw.cmd                      ← ⚠️ MACHINE-SPECIFIC — fix first
    └── src/
        ├── main/java/com/discountbridge/
        │   ├── config/               ← SecurityConfig, WebSocketConfig
        │   ├── controller/           ← AuthController, HealthController
        │   ├── dto/                  ← Request + Response DTOs
        │   ├── entity/               ← User, RefreshToken, PasswordResetToken
        │   ├── exception/            ← GlobalExceptionHandler
        │   ├── repository/           ← JPA repositories
        │   ├── security/             ← JWT filter, provider, UserDetails
        │   └── service/              ← AuthService
        └── main/resources/
            ├── application.properties
            ├── application-test.properties
            └── db/migration/V1–V4
```

---

## Environment Variables

### Backend (set before `mvn spring-boot:run`)

```bash
# Required
DB_URL=jdbc:postgresql://localhost:5432/discountbridge
DB_USERNAME=discountbridge_user
DB_PASSWORD=your_db_password
JWT_SECRET=at_least_64_random_chars_replace_this_string_entirely
CORS_ALLOWED_ORIGINS=http://localhost:5173

# Optional for local dev (needed for real Google OAuth)
GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com

# Phase 4 only
RAZORPAY_KEY_ID=rzp_test_xxx
RAZORPAY_KEY_SECRET=your_razorpay_secret
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret
```

### Frontend (`frontend/.env`)

```bash
VITE_API_BASE_URL=http://localhost:8080/api
VITE_WS_URL=ws://localhost:8080/ws
VITE_GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
VITE_RAZORPAY_KEY_ID=rzp_test_xxx
```

---

## Commands to Run the Project

### Frontend
```bash
cd frontend
npm install          # Only needed once after clone
npm run dev          # http://localhost:5173
npm run build        # Production build to dist/
npx tsc --noEmit     # Type-check without building
```

### Backend
```powershell
# Windows PowerShell — set env vars then run
cd backend
$env:DB_URL = "jdbc:postgresql://localhost:5432/discountbridge"
$env:DB_USERNAME = "discountbridge_user"
$env:DB_PASSWORD = "your_password"
$env:JWT_SECRET = "YourSecretAtLeast64CharsLong..."
$env:CORS_ALLOWED_ORIGINS = "http://localhost:5173"

mvn spring-boot:run          # Requires Maven on PATH
# OR after fixing mvnw.cmd:
.\mvnw.cmd spring-boot:run

mvn compile                  # Compile only (no DB needed)
mvn test -Dspring.profiles.active=test   # Unit tests with H2
```

### Create PostgreSQL database (one-time)
```sql
CREATE DATABASE discountbridge;
CREATE USER discountbridge_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE discountbridge TO discountbridge_user;
```

---

## Immediate Tasks — Do These in Order

**Do not skip any step or move to Phase 2 before completing these.**

### Step 1: Fix mvnw.cmd (5 minutes)

From the `backend/` directory, run:
```
mvn wrapper:wrapper -Dmaven=3.9.6
```
This generates portable `mvnw`, `mvnw.cmd`, and `.mvn/wrapper/maven-wrapper.jar`.  
Commit the new files. Delete the old `mvnw.cmd` or let the command overwrite it.

### Step 2: Set up PostgreSQL (10–30 minutes)

**Recommended (fastest):** Use Neon at https://neon.tech — free, no installation needed.
1. Create a free project, database `discountbridge`.
2. Copy the connection string.
3. Create `D:\DiscountBridge\.env` (copy from `.env.example`) and fill in DB_URL, DB_USERNAME, DB_PASSWORD, JWT_SECRET, CORS_ALLOWED_ORIGINS.

**Alternative:** Install PostgreSQL 14+ locally and create the database manually (see commands above).

### Step 3: Verify backend starts

```powershell
cd backend
# Load env vars (PowerShell)
Get-Content ..\.env | ForEach-Object {
    if ($_ -match "^([^#][^=]+)=(.+)$") {
        [System.Environment]::SetEnvironmentVariable($matches[1], $matches[2])
    }
}
mvn spring-boot:run
```

Watch for Flyway output — it should apply V1–V4 migrations.  
Test: `GET http://localhost:8080/api/health` → `{ "status": "UP" }`

### Step 4: Test authentication via Postman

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
Expected: 201 + tokens
```

```
POST http://localhost:8080/api/auth/login
{ "email": "test@example.com", "password": "Test1234!" }
Expected: 200 + tokens
```

```
GET http://localhost:8080/api/auth/me
Authorization: Bearer {access_token}
Expected: 200 + user object
```

### Step 5: Test frontend ↔ backend end-to-end

Create `frontend/.env` with:
```
VITE_API_BASE_URL=http://localhost:8080/api
VITE_WS_URL=ws://localhost:8080/ws
```

Run `npm run dev`. Open http://localhost:5173.  
Register → complete onboarding → confirm dashboard loads with correct username.  
Sign out → sign in again → confirm it works.

### Step 6: Fix npm vulnerabilities

```bash
cd frontend
npm audit fix
npm run build        # Confirm it still succeeds
npm run dev          # Confirm it still runs
```

### Step 7: Create ResetPasswordPage.tsx

Create `frontend/src/pages/auth/ResetPasswordPage.tsx`:
- Read the `token` query parameter from the URL: `const [params] = useSearchParams(); const token = params.get('token');`
- Show a form with "New Password" and "Confirm Password" fields.
- On submit, call `authApi.resetPassword(token, newPassword)`.
- Show success state with a link back to login.

Update `App.tsx` to use it: replace `<ForgotPasswordPage />` on the `/reset-password` route with `<ResetPasswordPage />`.

### Step 8: First Git commit

Review what will be committed:
```bash
cd D:\DiscountBridge
git status
# Confirm: no .env files, no node_modules, no target/, no dist/
```

Then commit:
```bash
git add .
git commit -m "feat: Phase 1 complete — authentication scaffold and frontend foundation

- React 18 + TypeScript + Vite + Tailwind CSS frontend
- Spring Boot 3.3.6 + Spring Security 6 backend
- JWT auth with refresh token rotation
- Flyway migrations V1-V4 (users, tokens, 5 banks, audit_logs)
- Landing page, login, register, onboarding, dashboard
- Phase 1 runtime verified end-to-end"

git push -u origin main
```

---

## Phase 2 — Card Management (after Phase 1 is verified)

Implement in this order:

### 2.1 Flyway migration V5

Create `backend/src/main/resources/db/migration/V5__create_cards_seed_data.sql`:

```sql
-- Cards table
CREATE TABLE cards (
    id                  VARCHAR(36)     PRIMARY KEY DEFAULT gen_random_uuid()::text,
    user_id             VARCHAR(36)     NOT NULL REFERENCES users(id),
    bank_id             VARCHAR(36)     NOT NULL REFERENCES banks(id),
    category            VARCHAR(50)     NOT NULL,
    variant             VARCHAR(100)    NOT NULL,
    masked_identifier   VARCHAR(20)     NOT NULL,
    supported_platforms TEXT[],
    offer_info          TEXT,
    simulated_limit     NUMERIC(12,2),
    is_available        BOOLEAN         NOT NULL DEFAULT TRUE,
    is_verified         BOOLEAN         NOT NULL DEFAULT FALSE,
    is_demo             BOOLEAN         NOT NULL DEFAULT FALSE,
    created_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_cards_user ON cards(user_id);
CREATE INDEX idx_cards_bank ON cards(bank_id);
CREATE INDEX idx_cards_available ON cards(is_available) WHERE is_available = TRUE;
```

Then seed 25 demo users + 25 demo cards (5 per bank). Use names like `Demo User HDFC 1` and emails like `demo.hdfc1@discountbridge.internal`. Mark all with `is_demo = TRUE`.

**Never use real card numbers.** Masked identifiers must be fictional: `XXXX-XXXX-XXXX-1001`.

### 2.2 Backend

Create: `Card` entity, `CardRepository`, `CardService`, `CardController`.

`CardController` endpoints:
- `GET /api/banks` — list banks (public)
- `GET /api/cards/my` — own cards (authenticated)
- `POST /api/cards` — add card (authenticated)
- `PUT /api/cards/{id}` — update own card (check ownership)
- `DELETE /api/cards/{id}` — delete own card (check ownership)
- `PATCH /api/cards/{id}/availability` — toggle is_available (check ownership)
- `GET /api/cards/search` — search with filters (authenticated, paginated)

**Security:** Every card mutation must verify `card.getUserId().equals(currentUser.getId())`. Return 403 if not the owner.

### 2.3 Frontend

Replace the `PlaceholderPage` for `/cards` with `MyCardsPage.tsx`:
- List own cards with bank name, variant, availability toggle
- "Add Card" button → modal form
- Edit and delete per card

Replace the `PlaceholderPage` for `/cards/search` with `CardSearchPage.tsx`:
- Search bar + filter sidebar (bank, variant, platform, availability)
- Results grid with cardholder count
- Do not show cardholder personal data

---

## Full Development Roadmap

| Phase | Key deliverables | Status |
|-------|-----------------|--------|
| 1 (fix) | PostgreSQL setup, runtime verification, ResetPasswordPage, npm audit fix, first commit | **Do first** |
| 2 | 25 demo cards, card search, card management UI | After Phase 1 |
| 3 | Raise request, smart matching, atomic allocation, WebSocket notifications | After Phase 2 |
| 4 | Razorpay Test Mode, commission engine, payment verification, webhooks | After Phase 3 |
| 5 | 5-minute checkout session (server-side), private chat | After Phase 4 |
| 6 | Admin dashboard, rate limiting, security audit, JUnit tests | After Phase 5 |
| 7 | Vercel + Render + Neon deployment, final testing | Last |

Full task breakdown: `.kiro/specs/discountbridge/tasks.md`

---

## Security Constraints (Non-Negotiable)

1. **Never collect, store, or display real card numbers, CVVs, or PINs.** Use synthetic masked identifiers only.
2. **Never store production secrets in code or git.** All secrets go in environment variables.
3. **Backend must verify payment signatures** (HMAC-SHA256 from Razorpay). Never trust frontend-only payment success.
4. **Object-level authorization:** Every resource access must verify the requesting user owns it.
5. **Atomic allocation:** Use `@Transactional` with pessimistic locking for request acceptance — two users must not be able to accept simultaneously.
6. **Checkout expiry is server-side:** `expiresAt` is generated by the backend. The frontend displays it but cannot extend it.

---

## Collaboration Rules

1. Always pull latest changes before starting work.
2. Update `PROGRESS.md` and `HANDOVER.md` after each significant feature.
3. Commit frequently with descriptive messages.
4. Never commit `.env`, `node_modules/`, `target/`, or `dist/`.
5. Never rewrite existing working modules without justification.
6. When you exhaust your AI credits, commit all work, update HANDOVER.md with current state and next task, and push.

---

## Git Setup

The remote is already configured:
```
origin  https://github.com/MedaAbhinav/DiscountBridge.git (fetch)
origin  https://github.com/MedaAbhinav/DiscountBridge.git (push)
```

The repository is currently **empty on GitHub** — no commits have been pushed. The first push establishes the main branch.

```bash
git add .
git commit -m "your message"
git push -u origin main   # First push only
git push                  # Subsequent pushes
```

For subsequent developers:
```bash
git clone https://github.com/MedaAbhinav/DiscountBridge.git
# or if already cloned:
git pull origin main
```

---

*End of continuation prompt. The project structure is at `D:\DiscountBridge` on the original development machine, and at whatever path you cloned to. Begin with the immediate tasks in the order listed.*
