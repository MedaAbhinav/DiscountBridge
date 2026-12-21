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
- [!] npm audit: 15 vulnerabilities — see HANDOVER.md Issue 3. Run `npm audit fix` to resolve moderate issues.

### Task 1.3 — Spring Boot backend initialization
- [~] Spring Boot 3.3.6 project, pom.xml with all Phase 1 dependencies
- [~] application.properties — all secrets via env vars, no hardcoded credentials
- [~] application-test.properties — H2 in-memory, Flyway disabled
- [~] SecurityConfig — JWT filter, CORS, stateless sessions, role-based routes
- [~] WebSocketConfig — STOMP/SockJS configured (ready for Phase 3)
- [~] GlobalExceptionHandler — consistent JSON error format
- [~] HealthController — GET /api/health
- [!] mvnw.cmd has hardcoded path for Abhinav's machine — fix with `mvn wrapper:wrapper -Dmaven=3.9.6`

### Task 1.4 — Database schema (Phase 1 tables)
- [~] V1: users, user_roles — written, not applied (no DB yet)
- [~] V2: refresh_tokens, password_reset_tokens — written, not applied
- [~] V3: banks table + 5 banks seeded (HDFC, ICICI, SBI, Axis, Kotak) — written, not applied
- [~] V4: audit_logs — written, not applied

### Task 1.5 — Authentication backend
- [~] User entity (JPA + UserDetails + Lombok)
- [~] RefreshToken entity (hashed storage, expiry)
- [~] PasswordResetToken entity (single-use, 1-hour expiry)
- [~] UserRepository, RefreshTokenRepository, PasswordResetTokenRepository
- [~] JwtTokenProvider — JJWT 0.12.5, generate/validate/extract
- [~] JwtAuthenticationFilter — per-request Bearer extraction
- [~] UserDetailsServiceImpl — loads by email
- [~] AuthService — register, login, Google stub, refresh, logout, forgot/reset, onboarding
- [~] AuthController — all /api/auth/* endpoints
- [!] Google OAuth: dev stub only. Real `GoogleIdTokenVerifier` implementation pending. See HANDOVER.md Issue 4.
- [!] Email sending: logs reset token to console in dev. SMTP not wired. See HANDOVER.md Issue 5.

### Task 1.6 — Authentication frontend pages
- [x] LandingPage — hero, how-it-works, bank list, features, CTA, footer (renders in browser)
- [~] LoginPage — email/password, validation, error display (not tested against backend)
- [~] RegisterPage — full form, password strength, terms (not tested against backend)
- [~] ForgotPasswordPage — email input + success state (not tested against backend)
- [~] OnboardingPage — card-owner choice, skip option (not tested against backend)
- [ ] ResetPasswordPage — MISSING: `/reset-password` route currently reuses ForgotPasswordPage. Must be created.

### Task 1.7 — Basic dashboard
- [~] DashboardPage — stats cards (empty state), quick actions, recent activity, upgrade prompt
- [x] AppLayout — sidebar nav, mobile menu, user dropdown (renders correctly in browser)
- [~] ProtectedRoute + PublicOnlyRoute — not tested end-to-end

### Task 1.8 — Runtime verification (OUTSTANDING — must complete before Phase 2)
- [ ] Fix mvnw.cmd — use portable Maven wrapper
- [ ] Set up PostgreSQL (local or Neon) and configure env vars
- [ ] Start backend — confirm Flyway runs V1–V4 and Spring starts on :8080
- [ ] GET /api/health → 200
- [ ] POST /api/auth/register (Postman) → 201 + tokens
- [ ] POST /api/auth/login → 200 + tokens
- [ ] GET /api/auth/me with Bearer token → 200 + user
- [ ] Duplicate registration → 400
- [ ] Frontend ↔ backend: register in UI, complete onboarding, land on dashboard
- [ ] Run `npm audit fix` and confirm build still succeeds
- [ ] Create ResetPasswordPage.tsx with token-from-URL handling
- [ ] First git commit and push to https://github.com/MedaAbhinav/DiscountBridge

---

## Phase 2: Card Management and Discovery — NOT STARTED

### Task 2.1 — Database schema
- [ ] V5 migration: cards table (see DATABASE.md for schema)
- [ ] V5 seed: 25 demo users (demo.hdfc1@discountbridge.internal, etc.)
- [ ] V5 seed: 25 demo cards linked to demo users, is_demo=TRUE, 5 per bank

### Task 2.2 — Card management backend
- [ ] Bank entity (or reference from V3 migration)
- [ ] Card entity, CardRepository
- [ ] CardService — CRUD, availability toggle, search with filters
- [ ] CardController:
  - [ ] GET /api/banks
  - [ ] GET /api/cards/my
  - [ ] POST /api/cards
  - [ ] PUT /api/cards/:id
  - [ ] DELETE /api/cards/:id
  - [ ] PATCH /api/cards/:id/availability
  - [ ] GET /api/cards/search (bank, variant, platform, available, minLimit, maxLimit, page, size)

### Task 2.3 — Card management frontend
- [ ] MyCardsPage — list own cards, empty state
- [ ] AddCardModal — form to add card
- [ ] EditCardModal — form to edit card
- [ ] DeleteConfirmDialog
- [ ] CardSearchPage — search, filters, results list
- [ ] BankCardVisual component (styled card UI with bank name and variant)

---

## Phase 3: Request and Matching — NOT STARTED

### Task 3.1 — Database schema
- [ ] V6: discount_requests, request_recipients, request_allocations
- [ ] V7: notifications

### Task 3.2 — Request backend
- [ ] DiscountRequest entity, RequestRecipient, RequestAllocation
- [ ] CommissionService — calculate breakdown using active CommissionSetting
- [ ] MatchingService — findEligibleCardholders(), acceptRequest() with @Transactional pessimistic lock
- [ ] RequestController:
  - [ ] POST /api/requests
  - [ ] GET /api/requests/my
  - [ ] GET /api/requests/incoming
  - [ ] POST /api/requests/:id/accept (atomic)
  - [ ] POST /api/requests/:id/decline
  - [ ] POST /api/requests/:id/cancel

### Task 3.3 — Notification system
- [ ] Notification entity, NotificationRepository
- [ ] NotificationService — create + dispatch via WebSocket
- [ ] NotificationController — GET, PATCH read, PATCH read-all
- [ ] WebSocket message dispatch in MatchingService
- [ ] Frontend: NotificationBell with live unread count
- [ ] Frontend: NotificationsPage

### Task 3.4 — Request frontend
- [ ] RaiseRequestPage — form + live cost breakdown preview
- [ ] MyRequestsPage — list with status badges
- [ ] IncomingRequestsPage — cardholder view, accept/decline
- [ ] RequestDetailPage — full timeline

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
