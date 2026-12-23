# DiscountBridge — Task Breakdown

## Status Legend

| Symbol | Meaning |
|--------|---------|
| [x] | Code written and **verified at runtime** |
| [~] | Code written, **not yet runtime-tested** |
| [ ] | Not started |
| [!] | Blocked — reason noted |

**Important:** `[~]` means the code compiles and passes type checks, but has not been tested against a running database or in a browser. Do not change `[~]` to `[x]` until you have actually tested it.

---

## Phase 1: Foundation and Authentication

### Task 1.1 — Project structure and documentation
- [x] Monorepo folder structure (frontend/, backend/, database/, docs/, .kiro/specs/)
- [x] .gitignore — covers .env, node_modules, target, dist, IDE files
- [x] .env.example (root) — all backend env vars documented
- [x] .env.example (frontend/) — all Vite env vars documented
- [x] README.md
- [x] PROJECT_REQUIREMENTS.md
- [x] PROGRESS.md
- [x] HANDOVER.md
- [x] NEXT_DEVELOPER_PROMPT.md
- [x] DATABASE.md
- [x] API.md
- [x] TESTING.md
- [x] DEPLOYMENT.md
- [x] .kiro/specs/requirements.md
- [x] .kiro/specs/design.md
- [x] .kiro/specs/tasks.md

### Task 1.2 — Frontend initialization
- [x] React 18 + TypeScript + Vite project — builds (2.86s), TypeScript 0 errors
- [x] Tailwind CSS with custom primary/accent color palette
- [x] React Router v6 — full route tree in App.tsx (all routes defined)
- [x] Axios instance with JWT interceptors (auto-refresh on 401, token storage helpers)
- [x] AuthContext — login, register, Google auth, logout, persist to localStorage
- [x] ThemeContext — light/dark mode, persisted to localStorage
- [x] AppLayout — responsive sidebar, mobile hamburger, user dropdown, theme toggle
- [x] AuthLayout — gradient wrapper for auth pages
- [x] vite-env.d.ts — ImportMeta.env type declarations
- [x] vercel.json — SPA rewrite rules for Vercel deployment
- [x] Dev server confirmed running: http://localhost:5173 → HTTP 200
- [!] npm audit: 10 vulnerabilities remain after `npm audit fix` (all require major `--force` upgrades — deferred to Phase 6).

### Task 1.3 — Spring Boot backend initialization
- [x] Spring Boot 3.3.6 project, pom.xml with Lombok 1.18.38 + compiler annotation processor path (JDK 21–24)
- [x] application.properties — all secrets via env vars, no hardcoded credentials
- [x] application-test.properties — H2 in-memory, H2Dialect, Flyway disabled, dev Google stub gated
- [x] SecurityConfig — explicit public `/api/auth/*` routes, JSON 401 entry point, JWT filter, CORS, stateless sessions
- [~] WebSocketConfig — STOMP/SockJS configured (ready for Phase 3)
- [x] GlobalExceptionHandler — consistent JSON error format
- [x] HealthController — GET /api/health (verified 200 UP via MockMvc)
- [x] Portable Maven wrapper regenerated via `mvn wrapper:wrapper -Dmaven=3.9.6`

### Task 1.4 — Database schema (Phase 1 tables)
- [~] V1: users, user_roles — written, not applied (no DB yet)
- [~] V2: refresh_tokens, password_reset_tokens — written, not applied
- [~] V3: banks table + 5 banks seeded (HDFC, ICICI, SBI, Axis, Kotak) — written, not applied
- [~] V4: audit_logs — written, not applied

### Task 1.5 — Authentication backend
- [x] User entity (JPA + UserDetails + Lombok)
- [x] RefreshToken entity (hashed storage, expiry)
- [x] PasswordResetToken entity (single-use, 1-hour expiry)
- [x] UserRepository, RefreshTokenRepository, PasswordResetTokenRepository
- [x] JwtTokenProvider — JJWT 0.12.5, generate/validate/extract
- [x] JwtAuthenticationFilter — per-request Bearer extraction
- [x] UserDetailsServiceImpl — loads by email
- [x] AuthService — register, login, Google (`GoogleIdTokenVerifier`, dev stub gated), refresh, logout, forgot/reset, onboarding, updateProfile
- [x] EmailService — SMTP via `JavaMailSender` with dev log fallback
- [x] AuthController — all `/api/auth/*` endpoints including `PUT /api/auth/profile`
- [x] AuthIntegrationTest — 6/6 MockMvc integration tests passing on H2

### Task 1.6 — Authentication frontend pages
- [x] LandingPage — hero, how-it-works, bank list, features, CTA, footer
- [x] LoginPage — email/password, validation, error display, GoogleSignInButton
- [x] RegisterPage — full form, password strength, terms, GoogleSignInButton
- [x] ForgotPasswordPage — email input + success state
- [x] ResetPasswordPage — dedicated token-aware page calling `authApi.resetPassword`
- [x] OnboardingPage — card-owner choice, skip option
- [x] ProfilePage — view status/roles & update name/mobile via `PUT /api/auth/profile`

### Task 1.7 — Basic dashboard
- [~] DashboardPage — stats cards (empty state), quick actions, recent activity, upgrade prompt
- [x] AppLayout — sidebar nav, mobile menu, user dropdown (renders correctly in browser)
- [~] ProtectedRoute + PublicOnlyRoute — not tested end-to-end against live backend

### Task 1.8 — Runtime verification
- [x] Fix mvnw.cmd — portable Maven wrapper regenerated
- [x] Run `npm audit fix` and confirm build still succeeds
- [x] Create ResetPasswordPage.tsx with token-from-URL handling
- [x] Automated H2/MockMvc verification (`mvn test -o -Dspring.profiles.active=test` → 7/7 passed)
- [ ] Set up PostgreSQL (local or Neon) and configure env vars
- [ ] Start backend against PostgreSQL — confirm Flyway runs V1–V4 and Spring starts on :8080
- [ ] Verify live frontend ↔ backend e2e against PostgreSQL

---

## Phase 2: Card Management and Discovery — CODE COMPLETE (H2 VERIFIED; LIVE POSTGRESQL PENDING)

### Task 2.1 — Database schema
- [~] V5 migration: cards table (`V5__create_cards_seed_data.sql` — written, awaiting live PostgreSQL run)
- [~] V5 seed: 25 demo users (`demo.hdfc1@discountbridge.internal`, etc., password_hash=NULL)
- [~] V5 seed: 25 demo cards linked to demo users, is_demo=TRUE, 5 per bank

### Task 2.2 — Card management backend
- [x] Bank entity and BankRepository
- [x] Card entity and CardRepository (`JpaSpecificationExecutor` + cardholder count query)
- [x] CardService — CRUD, ownership checks (403), availability toggle, filtered search with zero PII
- [x] BankController (`GET /api/banks`, public)
- [x] CardController:
  - [x] GET /api/cards/my
  - [x] POST /api/cards
  - [x] PUT /api/cards/:id
  - [x] DELETE /api/cards/:id
  - [x] PATCH /api/cards/:id/availability
  - [x] GET /api/cards/search (bank, variant, platform, category, available, minLimit, maxLimit, page, size)
- [x] CardIntegrationTest — 4/4 MockMvc tests passing on H2

### Task 2.3 — Card management frontend
- [x] MyCardsPage — list own cards, summary strip, empty & error states
- [x] CardFormModal — reusable Add/Edit modal with masked last-4 helper & security reminder
- [x] DeleteConfirmDialog — confirmation modal for removing a card
- [x] CardSearchPage — search, filters, pagination, results list with cardholder counts (no PII)
- [x] BankCardVisual component (bank-themed card UI with badges)

---

## Phase 3: Request and Matching — CODE COMPLETE (H2 VERIFIED; LIVE POSTGRESQL PENDING)

### Task 3.1 — Database schema
- [~] V6: discount_requests, request_recipients, request_allocations (`V6__create_requests_tables.sql` — awaiting live PostgreSQL)
- [~] V7: notifications (`V7__create_notifications.sql` — awaiting live PostgreSQL)

### Task 3.2 — Request backend
- [x] DiscountRequest entity, RequestRecipient, RequestAllocation
- [x] CommissionService — BigDecimal 70/20/10 split calculation
- [x] MatchingService — smart matching + atomic `acceptRequest()` with `@Transactional` pessimistic write lock
- [x] RequestController:
  - [x] POST /api/requests/preview
  - [x] POST /api/requests
  - [x] GET /api/requests/my
  - [x] GET /api/requests/incoming
  - [x] GET /api/requests/:id
  - [x] POST /api/requests/:id/accept (atomic, 409 on race)
  - [x] POST /api/requests/:id/decline
  - [x] POST /api/requests/:id/cancel

### Task 3.3 — Notification system
- [x] Notification entity, NotificationRepository
- [x] NotificationService — create + dispatch via WebSocket STOMP `/queue/notifications`
- [x] NotificationController — GET, unread-count, PATCH read, PATCH read-all
- [x] WebSocket message dispatch in MatchingService
- [x] Frontend: NotificationBell with live unread count (`NotificationContext`)
- [x] Frontend: NotificationsPage

### Task 3.4 — Request frontend
- [x] RaiseRequestPage — form + live cost breakdown preview
- [x] MyRequestsPage — list with status badges & cancel action
- [x] IncomingRequestsPage — cardholder view, accept/decline with 409 handling
- [x] RequestDetailPage — full timeline & cost breakdown

---

## Phase 4: Payments and Commissions — NOT STARTED

### Task 4.1 — Database schema
- [ ] V8: commission_settings, transactions, payments, earnings_ledger

### Task 4.2 — Commission engine
- [ ] CommissionCalculator utility (BigDecimal, loads from commission_settings)
- [ ] Commission seed in V8 (70/20/10 defaults)

### Task 4.3 — Payment backend
- [ ] PaymentService — Razorpay order creation
- [ ] PaymentController:
  - [ ] POST /api/payments/create-order
  - [ ] POST /api/payments/verify (HMAC-SHA256 signature verification)
  - [ ] POST /api/payments/webhook (idempotent, webhook secret verified)

### Task 4.4 — Payment frontend
- [ ] Payment summary page with cost breakdown
- [ ] Razorpay Checkout integration (script tag + options)
- [ ] Payment success/failure pages
- [ ] Transaction receipt view

---

## Phase 5: Secure Transactions and Chat — NOT STARTED

### Task 5.1 — Database schema
- [ ] V9: checkout_sessions, conversations, messages

### Task 5.2 — Checkout session backend
- [ ] CheckoutSession entity
- [ ] CheckoutSessionService — create (5-min expiry), authorize (server-side checks)
- [ ] CheckoutController

### Task 5.3 — Checkout frontend
- [ ] CheckoutPage — countdown from server expiresAt (not client time)
- [ ] Timer persists across page refresh
- [ ] SimulatedAuthorizationDemo page

### Task 5.4 — Private chat
- [ ] WebSocket message broker for chat
- [ ] MessageController — POST /api/messages, GET /api/conversations/:id/messages
- [ ] Access control: only participants
- [ ] Frontend MessagesPage + ChatView

---

## Phase 6: Administration and Testing — NOT STARTED

- [ ] Admin-only endpoints (/api/admin/*)
- [ ] AdminLayout + AdminDashboardPage
- [ ] UserManagementPage, CommissionSettingsPage, TransactionManagementPage
- [ ] Rate limiting on /api/auth/* endpoints
- [ ] Input validation audit across all controllers
- [ ] JUnit tests: AuthService, CommissionCalculator, MatchingService
- [ ] Concurrency test: simultaneous accept
- [ ] Payment signature verification test
- [ ] Upgrade react-router-dom to v7 (breaking change — do as dedicated task)
- [ ] Security hardening pass

---

## Phase 7: Deployment — NOT STARTED

- [ ] Neon database provisioned
- [ ] Render backend deployed
- [ ] Vercel frontend deployed
- [ ] Google OAuth callback URLs configured
- [ ] Razorpay webhook URL configured
- [ ] End-to-end production verification
- [ ] Final documentation update
