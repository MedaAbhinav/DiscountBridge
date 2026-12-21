# DiscountBridge — Technical Design

## Architecture Overview

DiscountBridge uses a **monorepo** structure with a React TypeScript frontend and a Spring Boot backend communicating via REST APIs and WebSocket.

```
Client (React/Vite) <--REST/WebSocket--> Spring Boot API <--JPA--> PostgreSQL
```

### Key architectural decisions:

1. **Modular monolith** for the backend (not microservices). Simpler to develop, deploy, and maintain within the 7-day deadline.
2. **JWT-based stateless authentication** with refresh token rotation stored in the database.
3. **Flyway** for all schema changes — no manual SQL scripts applied directly to the database.
4. **BigDecimal** for all monetary values — never float or double.
5. **Spring WebSocket (STOMP)** for real-time notifications and chat.
6. **Role-based + object-level authorization** — every resource access checks both role and ownership.

---

## Frontend Architecture

### Technology
- React 18 + TypeScript + Vite
- Tailwind CSS for styling
- React Router v6 for routing
- Axios for HTTP (interceptors handle JWT refresh)
- Lucide React for icons
- Zustand for lightweight global state

### Directory Structure
```
frontend/src/
├── api/            # Axios instance and API call functions
├── components/     # Reusable UI components (Button, Card, Modal, etc.)
├── contexts/       # React contexts (AuthContext, ThemeContext)
├── hooks/          # Custom hooks (useAuth, useWebSocket, useNotifications)
├── layouts/        # Page layout wrappers (AppLayout, AuthLayout)
├── pages/          # Route-level page components
│   ├── auth/       # Login, Register, ForgotPassword, ResetPassword
│   ├── dashboard/  # Main dashboard
│   ├── cards/      # Card management, search
│   ├── requests/   # Raise request, my requests, incoming requests
│   ├── transactions/ # Transaction detail, history
│   ├── chat/       # Private messaging
│   ├── admin/      # Admin portal pages
│   └── onboarding/ # First-time setup
├── types/          # TypeScript interfaces and enums
└── utils/          # Formatters, validators, constants
```

### Routing
| Path | Component | Access |
|------|-----------|--------|
| `/` | LandingPage | Public |
| `/login` | LoginPage | Public |
| `/register` | RegisterPage | Public |
| `/forgot-password` | ForgotPasswordPage | Public |
| `/reset-password` | ResetPasswordPage | Public |
| `/onboarding` | OnboardingPage | Authenticated (first login) |
| `/dashboard` | DashboardPage | Authenticated |
| `/cards` | MyCardsPage | Authenticated |
| `/cards/search` | CardSearchPage | Authenticated |
| `/requests/raise` | RaiseRequestPage | Authenticated |
| `/requests/my` | MyRequestsPage | Authenticated |
| `/requests/incoming` | IncomingRequestsPage | Authenticated |
| `/transactions` | TransactionsPage | Authenticated |
| `/transactions/:id` | TransactionDetailPage | Authenticated |
| `/checkout/:sessionId` | CheckoutPage | Authenticated |
| `/messages` | MessagesPage | Authenticated |
| `/notifications` | NotificationsPage | Authenticated |
| `/profile` | ProfilePage | Authenticated |
| `/settings` | SettingsPage | Authenticated |
| `/admin/*` | AdminPortal | ADMIN role |

### State Management
- **AuthContext**: Current user, tokens, login/logout functions.
- **ThemeContext**: Light/dark mode preference (persisted to localStorage).
- **Notification state**: Managed via custom hook with WebSocket.
- **Page-local state**: React useState/useReducer for forms and UI.

---

## Backend Architecture

### Technology
- Java 22, Spring Boot 3.3.x
- Spring Security 6 with JWT
- Spring Data JPA + Hibernate
- Spring WebSocket (STOMP over SockJS)
- Flyway for migrations
- Maven Wrapper (mvnw)

### Package Structure
```
backend/src/main/java/com/discountbridge/
├── DiscountBridgeApplication.java
├── config/
│   ├── SecurityConfig.java
│   ├── WebSocketConfig.java
│   ├── CorsConfig.java
│   └── RazorpayConfig.java
├── controller/
│   ├── AuthController.java
│   ├── UserController.java
│   ├── CardController.java
│   ├── RequestController.java
│   ├── TransactionController.java
│   ├── PaymentController.java
│   ├── NotificationController.java
│   ├── MessageController.java
│   └── AdminController.java
├── service/
│   ├── AuthService.java
│   ├── UserService.java
│   ├── CardService.java
│   ├── RequestService.java
│   ├── MatchingService.java
│   ├── TransactionService.java
│   ├── PaymentService.java
│   ├── CommissionService.java
│   ├── CheckoutSessionService.java
│   ├── NotificationService.java
│   ├── MessageService.java
│   └── AdminService.java
├── repository/
│   ├── UserRepository.java
│   ├── CardRepository.java
│   ├── DiscountRequestRepository.java
│   ├── TransactionRepository.java
│   ├── PaymentRepository.java
│   ├── CheckoutSessionRepository.java
│   ├── NotificationRepository.java
│   ├── MessageRepository.java
│   └── ...
├── entity/
│   ├── User.java
│   ├── Card.java
│   ├── Bank.java
│   ├── DiscountRequest.java
│   ├── RequestRecipient.java
│   ├── RequestAllocation.java
│   ├── Transaction.java
│   ├── Payment.java
│   ├── CheckoutSession.java
│   ├── CommissionSetting.java
│   ├── EarningsLedger.java
│   ├── Notification.java
│   ├── Conversation.java
│   ├── Message.java
│   └── AuditLog.java
├── dto/
│   ├── request/   # Incoming API request bodies
│   ├── response/  # Outgoing API response bodies
│   └── websocket/ # WebSocket message payloads
├── security/
│   ├── JwtTokenProvider.java
│   ├── JwtAuthenticationFilter.java
│   ├── UserDetailsServiceImpl.java
│   └── OAuth2UserService.java
├── exception/
│   ├── GlobalExceptionHandler.java
│   ├── ResourceNotFoundException.java
│   ├── UnauthorizedException.java
│   ├── PaymentVerificationException.java
│   └── ConcurrentAllocationException.java
└── util/
    ├── CommissionCalculator.java
    ├── PaymentSignatureVerifier.java
    └── AuditLogger.java
```

### API Design
- Base path: `/api`
- Version: included in path prefix `/api/v1` for future-proofing but `v1` is omitted in MVP for brevity
- Authentication: `Authorization: Bearer <access_token>`
- Error format:
```json
{
  "status": 400,
  "error": "Bad Request",
  "message": "Human-readable error message",
  "timestamp": "2024-01-01T00:00:00Z"
}
```

---

## Database Design

### Key Tables (abbreviated)

**users** — core account record  
**user_profiles** — extended profile data  
**authentication_providers** — links Google/password methods to user  
**cards** — cardholder card records  
**banks** — bank reference data  
**discount_requests** — customer requests  
**request_recipients** — eligible cardholders notified for a request  
**request_allocations** — which cardholder accepted  
**transactions** — full transaction lifecycle  
**payments** — Razorpay payment records  
**checkout_sessions** — 5-minute authorized sessions  
**commission_settings** — configurable rates  
**earnings_ledger** — simulated earnings per transaction  
**notifications** — persistent notification records  
**conversations + messages** — private chat  
**audit_logs** — immutable audit trail  

Full schema documented in `DATABASE.md`.

---

## Security Design

### Authentication Flow
1. User submits credentials → `AuthController.login()`.
2. `AuthService` validates credentials, generates access token (15 min) and refresh token (7 days).
3. Refresh token stored hashed in `refresh_tokens` table.
4. Client stores tokens in memory (access) and httpOnly cookie or localStorage (refresh).
5. Axios interceptor auto-refreshes access token when 401 is received.
6. Logout invalidates refresh token in database.

### Google OAuth Flow
1. Frontend initiates Google Sign-In via `@react-oauth/google`.
2. Google returns ID token to frontend.
3. Frontend sends ID token to `/api/auth/google`.
4. Backend verifies token with Google, creates or links user account.
5. Backend returns application JWT tokens.

### Authorization Layers
- **Layer 1**: Spring Security — route-level role check.
- **Layer 2**: Service layer — object ownership check (e.g., user can only access their own transactions).
- **Layer 3**: Entity-level — no raw queries that bypass ownership.

### Concurrency: Request Allocation
- Allocation uses `SELECT ... FOR UPDATE` (pessimistic lock) or optimistic locking via `@Version`.
- Only one allocation per request; subsequent acceptances are rejected.
- Implemented in `MatchingService.acceptRequest()` as a `@Transactional` method.

---

## Commission Calculation

```
discount = originalPrice - discountedPrice
customerSavings = discount × 0.70
cardholderCommission = discount × 0.20
platformCommission = discount × 0.10

totalCustomerPays = discountedPrice + cardholderCommission + platformCommission
netSavings = originalPrice - totalCustomerPays
```

Percentages are loaded from the `commission_settings` table (most recent active record).

---

## Real-Time Communication

### WebSocket (STOMP over SockJS)
- Endpoint: `/ws`
- User-specific topic: `/user/{userId}/queue/notifications`
- Chat topic: `/topic/conversation/{conversationId}`
- Security: WebSocket handshake authenticated with JWT (passed as query param or in STOMP headers).
- Reconnection: handled client-side with exponential backoff.

---

## Payment Flow

```
1. Customer confirms request → POST /api/payments/create-order
2. Backend creates Razorpay order → returns orderId
3. Frontend opens Razorpay Checkout
4. User completes test payment
5. Razorpay returns: razorpay_payment_id, razorpay_order_id, razorpay_signature
6. Frontend sends these to → POST /api/payments/verify
7. Backend verifies HMAC-SHA256 signature
8. Backend marks payment as VERIFIED, creates checkout session
9. Webhook at /api/payments/webhook provides async confirmation (idempotent)
```

---

## Five-Minute Checkout Session

```
CheckoutSession {
  id: UUID
  transactionId: FK
  customerId: FK
  cardholderId: FK
  approvedAmount: BigDecimal
  expiresAt: Instant  ← server-generated, NOT client-controlled
  status: ACTIVE | COMPLETED | EXPIRED | CANCELLED
  usedAt: Instant?
  authToken: String (single-use secret)
}
```

The frontend displays `expiresAt - now()` as the countdown. The backend checks `expiresAt` on every checkout request. Refreshing the browser does not change `expiresAt`.

---

## Design Color System

| Token | Light | Dark |
|-------|-------|------|
| primary | `#0F2044` (deep navy) | `#1a3060` |
| primary-light | `#1a3060` | `#2a4a8a` |
| accent | `#10B981` (emerald) | `#34D399` |
| background | `#FFFFFF` | `#111827` |
| surface | `#F9FAFB` | `#1F2937` |
| text-primary | `#111827` | `#F9FAFB` |
| text-secondary | `#6B7280` | `#9CA3AF` |
| border | `#E5E7EB` | `#374151` |
| error | `#EF4444` | `#F87171` |
| warning | `#F59E0B` | `#FCD34D` |

---

## Deployment Architecture

```
Vercel (CDN)          Render (Free Tier)       Neon (Serverless PG)
    │                       │                         │
React SPA  ──HTTPS──>  Spring Boot API  ──JDBC/SSL──> PostgreSQL
                            │
                     Razorpay Test API
                     Google OAuth
```

- Frontend uses `VITE_API_BASE_URL` env var to point to backend.
- Backend `application.properties` reads all secrets from environment variables.
- Flyway migrations run automatically on startup.
