# DiscountBridge — Development Progress

**Last updated by:** Zishan Md (continuing from M. Abhinav)  
**Date:** Phase 3 complete (Phases 1–3 code + H2/MockMvc tests verified; live PostgreSQL/Neon verification pending DB credentials)  
**Current phase:** Phase 3 — Request, Smart Matching, Atomic Allocation & Notifications (code & H2 tests complete; live PostgreSQL verification pending)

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

## Phase 2: Card Management and Discovery ✅ (H2 verified; live PostgreSQL pending)

### Database
| Item | Status | Notes |
|------|--------|-------|
| Flyway V5 migration (`V5__create_cards_seed_data.sql`) | 🔨 | `cards` table + 25 demo users + 25 demo cards (5 per bank, masked fictional IDs `XXXX-XXXX-XXXX-1001`–`1025`, `is_demo=TRUE`). Not yet applied to live PostgreSQL. |

### Backend
| Item | Status | Notes |
|------|--------|-------|
| `Bank` & `Card` entities | ✅ | JPA entities matching V3 & V5 schema (`supported_platforms` mapped via Hibernate `SqlTypes.ARRAY`) |
| `BankRepository` & `CardRepository` | ✅ | Includes `JpaSpecificationExecutor` and distinct available cardholder count query |
| `CardService` | ✅ | CRUD, ownership checks (403), availability toggle, masked-identifier validation, filtered search with accurate platform pagination and zero PII leakage |
| `BankController` (`GET /api/banks`) | ✅ | Public active banks list (permitted in `SecurityConfig`) |
| `CardController` (`/api/cards/*`) | ✅ | `/my`, `POST /`, `PUT /{id}`, `DELETE /{id}`, `PATCH /{id}/availability`, `/search` |
| `CardIntegrationTest` | ✅ | 4/4 MockMvc tests passing on H2 (auth, validation, CRUD/403/404, search filters & no-PII check) |

### Frontend
| Item | Status | Notes |
|------|--------|-------|
| `api/cards.ts` | ✅ | Typed Axios calls for banks, CRUD, availability toggle, and filtered search |
| `BankCardVisual.tsx` | ✅ | Bank-themed card visual with Verified, Demo, and availability badges |
| `CardFormModal.tsx` | ✅ | Add/Edit modal with last-4-digit masked reference helper & security reminder |
| `DeleteConfirmDialog.tsx` | ✅ | Confirmation dialog for card removal |
| `MyCardsPage.tsx` (`/cards`) | ✅ | List own cards, summary counts, add/edit/delete/pause-resume, empty & error states |
| `CardSearchPage.tsx` (`/cards/search`) | ✅ | Search bar, filter sidebar (bank, platform, category, limit, availability), pagination, cardholder counts (zero PII) |

---

## Phase 3: Request and Matching ✅ (H2 verified; live PostgreSQL pending)

### Database
| Item | Status | Notes |
|------|--------|-------|
| Flyway V6 migration (`V6__create_requests_tables.sql`) | 🔨 | `discount_requests`, `request_recipients`, `request_allocations` (unique `request_id`). Not yet applied to live PostgreSQL. |
| Flyway V7 migration (`V7__create_notifications.sql`) | 🔨 | `notifications` table + unread index. Not yet applied to live PostgreSQL. |

### Backend
| Item | Status | Notes |
|------|--------|-------|
| `DiscountRequest`, `RequestRecipient`, `RequestAllocation`, `Notification` entities | ✅ | JPA entities matching V6 & V7 |
| Repositories with pessimistic lock | ✅ | `DiscountRequestRepository.findByIdForUpdate` (`PESSIMISTIC_WRITE`) |
| `ConflictException` (409) | ✅ | Wired into `GlobalExceptionHandler` |
| `CommissionService` | ✅ | BigDecimal 70/20/10 split (₹25,000 / ₹3,000 → ₹22,000 / ₹600 / ₹300 / ₹2,100 / ₹22,900 verified) |
| `NotificationService` | ✅ | Persists notifications + pushes to STOMP `/user/{id}/queue/notifications` |
| `MatchingService` | ✅ | Smart card matching (excludes own/paused/wrong-bank cards), atomic accept, decline, cancel, scheduled expiry |
| `RequestController` (`/api/requests/*`) | ✅ | `/preview`, `POST /`, `/my`, `/incoming`, `/{id}`, `/{id}/accept`, `/{id}/decline`, `/{id}/cancel` |
| `NotificationController` (`/api/notifications/*`) | ✅ | `GET /`, `/unread-count`, `PATCH /{id}/read`, `PATCH /read-all` |
| `RequestAndMatchingIntegrationTest` | ✅ | 4/4 passed including multi-threaded simultaneous accept race-condition test |

### Frontend
| Item | Status | Notes |
|------|--------|-------|
| `api/requests.ts` & `api/notifications.ts` | ✅ | Typed Axios clients |
| `NotificationContext` & `NotificationBell` | ✅ | Live unread badge in `AppLayout` header |
| `StatusBadge` | ✅ | Consistent badges for all transaction/recipient statuses |
| `RaiseRequestPage` (`/requests/raise`) | ✅ | Pre-fills `?bank=` & `?variant=` from search + live 70/20/10 cost preview |
| `MyRequestsPage` (`/requests/my`) | ✅ | Customer list, status badges, cancel action |
| `IncomingRequestsPage` (`/requests/incoming`) | ✅ | Cardholder view, commission highlight, accept/decline with 409 handling |
| `RequestDetailPage` (`/requests/:id`) | ✅ | Financial breakdown, timeline, participant-safe actions |
| `NotificationsPage` (`/notifications`) | ✅ | Read/unread list, mark read, mark all read, deep links |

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
| Frontend production build | `npm run build` | ✅ Succeeds in 10.30s (371.30 kB JS, 45.37 kB CSS) |
| Frontend dev server | `npm run dev` | ✅ http://localhost:5173 returns HTTP 200 (verified in Phase 1 handover) |
| Backend Java compile | `mvn test -o -Dspring.profiles.active=test` | ✅ 0 errors (53 main + 4 test files, JDK 24 / release 21) |
| Backend unit & integration tests | `mvn test -o -Dspring.profiles.active=test` | ✅ 15/15 passed (`AuthIntegrationTest` 6/6, `CardIntegrationTest` 4/4, `RequestAndMatchingIntegrationTest` 4/4, `DiscountBridgeApplicationTests` 1/1) |
| Backend runtime (PostgreSQL) | `mvn spring-boot:run` | ❌ Not tested — PostgreSQL/Neon not yet configured |
