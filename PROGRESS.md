# DiscountBridge — Development Progress

**Last updated by:** Zishan Md (continuing from M. Abhinav)  
**Date:** Phase 1 feature completion (all Phase 1 code & H2 integration tests verified; PostgreSQL/Neon live runtime pending DB credentials)  
**Current phase:** Phase 1 — Foundation and Authentication (code complete; live PostgreSQL verification remaining)

---

## Legend

| Symbol | Meaning |
|--------|---------|
| ✅ | Verified working |
| 🔨 | Code written, not runtime-tested |
| ⚠️ | Partial — known gap |
| ❌ | Not started |

---

## Phase 1: Foundation and Authentication

### Documentation and structure

| Item | Status | Notes |
|------|--------|-------|
| Monorepo folder structure | ✅ | frontend/, backend/, database/, docs/, .kiro/specs/ |
| .gitignore | ✅ | Correctly excludes .env, node_modules, target, dist, secrets |
| .env.example (root) | ✅ | All env vars documented |
| .env.example (frontend/) | ✅ | Vite env vars documented |
| README.md | ✅ | Quick start, structure, known issues |
| PROJECT_REQUIREMENTS.md | ✅ | Full requirements |
| PROGRESS.md | ✅ | This file |
| HANDOVER.md | ✅ | Complete state for next developer |
| NEXT_DEVELOPER_PROMPT.md | ✅ | Copy-paste prompt for next AI session |
| DATABASE.md | ✅ | Schema documentation through Phase 5 |
| API.md | ✅ | REST API reference |
| TESTING.md | ✅ | Test plan and actual results |
| DEPLOYMENT.md | ✅ | Vercel + Render + Neon guide |
| .kiro/specs/requirements.md | ✅ | Structured requirements |
| .kiro/specs/design.md | ✅ | Architecture decisions |
| .kiro/specs/tasks.md | ✅ | Phase-by-phase task breakdown |

### Frontend

| Item | Status | Notes |
|------|--------|-------|
| React 18 + TypeScript + Vite project | ✅ | Installs and builds correctly |
| Tailwind CSS with custom theme | ✅ | Deep navy + emerald accent palette |
| React Router v6 with all routes defined | ✅ | Full route tree in App.tsx |
| Axios instance with JWT interceptors | ✅ | Auto-refresh on 401, token storage helpers |
| AuthContext (login, register, logout, persist) | ✅ | Persists to localStorage, verifies on mount |
| ThemeContext (light/dark, persisted) | ✅ | Persists to localStorage, applies class to `<html>` |
| AppLayout (sidebar, header, mobile nav) | ✅ | Responsive, theme toggle, user dropdown |
| AuthLayout (gradient auth wrapper) | ✅ | Used by login, register, forgot-password |
| LandingPage | ✅ | Hero, how-it-works, bank list, features, CTA, footer |
| LoginPage | ✅ | Email/password form, validation, error display |
| RegisterPage | ✅ | Full form, password strength meter, terms checkbox |
| ForgotPasswordPage | ✅ | Email input + success state |
| OnboardingPage | ✅ | Card-owner vs non-owner choice, skip option |
| DashboardPage | ✅ | Stats (empty state), quick actions, activity feed, upgrade prompt |
| ProtectedRoute + PublicOnlyRoute | ✅ | Auth guard, onboarding redirect, role guard |
| PlaceholderPage | ✅ | Stub for all Phase 2–7 routes |
| TypeScript compile (tsc --noEmit) | ✅ | 0 errors |
| Production build (vite build) | ✅ | Succeeds, 307.65 kB JS, 32.05 kB CSS |
| Dev server (npm run dev) | ✅ | Previously verified at http://localhost:5173 (HTTP 200) |
| npm audit | ⚠️ | 10 vulnerabilities (8 moderate, 1 high, 1 critical) — `npm audit fix` run; remaining require major-version upgrades (`--force`, deferred) |
| Google Sign-In button (real) | ✅ | Wired with `@react-oauth/google` (`GoogleOAuthProvider` + `GoogleSignInButton`); falls back to notice when `VITE_GOOGLE_CLIENT_ID` is unset |
| ProfilePage (`/profile`) | ✅ | View account status/roles/email verification + edit `fullName` / `mobileNumber` via `PUT /api/auth/profile` |
| Axios 401 refresh interceptor | ✅ | Fixed bug where 401 on public auth calls (`/login`, `/register`, `/google`, `/refresh`) triggered redirect/reload |
| ResetPasswordPage (token-aware) | ✅ | Dedicated `ResetPasswordPage.tsx` reads `?token=` and calls `authApi.resetPassword`; wired to `/reset-password` in `App.tsx` |

### Backend

| Item | Status | Notes |
|------|--------|-------|
| Spring Boot 3.3.6 project | ✅ | Compiles on JDK 24 targeting Java 21; Lombok 1.18.38 + `maven-compiler-plugin` processor path configured |
| pom.xml with all Phase 1 deps | ✅ | JJWT, Flyway, PostgreSQL, Lombok, Google API client, H2 test |
| application.properties | ✅ | All secrets via env vars; no hardcoded credentials |
| application-test.properties | ✅ | H2 in-memory, Flyway disabled |
| SecurityConfig | ✅ | Explicit public `/api/auth/*` routes (protected `/me`, `/complete-onboarding`, `/profile`), JSON 401 entry point, CORS, stateless JWT |
| WebSocketConfig | 🔨 | STOMP/SockJS configured for Phase 3 |
| JwtTokenProvider | 🔨 | JJWT 0.12.5 — generate, validate, extract |
| JwtAuthenticationFilter | 🔨 | Per-request Bearer token extraction |
| UserDetailsServiceImpl | 🔨 | Loads user by email |
| User entity | 🔨 | JPA entity, implements UserDetails, Lombok |
| RefreshToken entity | 🔨 | Hashed storage, expiry, revocation |
| PasswordResetToken entity | 🔨 | Single-use, 1-hour expiry |
| UserRepository | 🔨 | findByEmail, existsByEmail, existsByMobileNumber |
| RefreshTokenRepository | 🔨 | findByTokenHash, revokeAllUserTokens |
| PasswordResetTokenRepository | 🔨 | findByTokenHashAndUsedFalse |
| AuthService | ✅ | Register, login, real `GoogleIdTokenVerifier` (dev stub gated by `GOOGLE_ALLOW_DEV_TOKENS`), refresh (checks active user), logout, forgot/reset via `EmailService`, onboarding, `updateProfile` |
| EmailService | ✅ | Sends SMTP password-reset emails when `MAIL_USERNAME` is configured; logs reset link in dev otherwise |
| AuthController | ✅ | All `/api/auth/*` endpoints including `PUT /api/auth/profile` |
| HealthController | ✅ | GET /api/health verified via MockMvc (200 UP) |
| GlobalExceptionHandler | 🔨 | Consistent JSON error format |
| ResourceNotFoundException | 🔨 | |
| UnauthorizedException | 🔨 | |
| Flyway V1 migration | 🔨 | users, user_roles tables |
| Flyway V2 migration | 🔨 | refresh_tokens, password_reset_tokens |
| Flyway V3 migration | 🔨 | banks table + 5 banks seeded |
| Flyway V4 migration | 🔨 | audit_logs |
| mvnw.cmd / mvnw | ✅ | Regenerated portable Maven wrapper (`mvn wrapper:wrapper -Dmaven=3.9.6`) |
| Backend integration tests (H2) | ✅ | 7/7 passed (`AuthIntegrationTest` 6/6 + `DiscountBridgeApplicationTests` 1/1) |
| Backend startup (PostgreSQL) | ❌ | Not tested — PostgreSQL/Neon not yet configured on this machine |
| Google OAuth (real tokens) | ✅ | Implemented via `GoogleIdTokenVerifier`; requires `GOOGLE_CLIENT_ID` at runtime |
| Email sending (SMTP) | ✅ | Implemented via `EmailService` (`JavaMailSender`); requires `MAIL_USERNAME`/`MAIL_PASSWORD` at runtime |
| Rate limiting | ❌ | Not implemented — planned Phase 6 |

---

## Phase 2: Card Management and Discovery ❌ Not started

Planned tasks documented in `.kiro/specs/discountbridge/tasks.md` (Tasks 2.1–2.3).

---

## Phase 3: Request and Matching ❌ Not started

---

## Phase 4: Payments and Commissions ❌ Not started

---

## Phase 5: Secure Transactions and Chat ❌ Not started

---

## Phase 6: Administration and Testing ❌ Not started

---

## Phase 7: Deployment ❌ Not started

---

## Verified Build Results

| Check | Command | Result |
|-------|---------|--------|
| Frontend TypeScript | `npx tsc --noEmit` | ✅ 0 errors |
| Frontend production build | `npm run build` | ✅ Succeeds in 3.64s (307.65 kB JS, 32.05 kB CSS) |
| Frontend dev server | `npm run dev` | ✅ http://localhost:5173 returns HTTP 200 (verified in Phase 1 handover) |
| Backend Java compile | `mvn test -o -Dspring.profiles.active=test` | ✅ 0 errors (23 main + 2 test files, JDK 24 / release 21) |
| Backend unit & integration tests | `mvn test -o -Dspring.profiles.active=test` | ✅ 7/7 passed (H2 + MockMvc full auth & security flow) |
| Backend runtime (PostgreSQL) | `mvn spring-boot:run` | ❌ Not tested — PostgreSQL/Neon not yet configured |
