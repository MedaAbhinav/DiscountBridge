# DiscountBridge — Project Requirements

**Project type:** B.Tech CSE Final Year Project  
**Institution:** JNTUA College of Engineering, Pulivendula  
**Team:** M. Abhinav, S. Saiteja, Zishan Md, Y. Naga Jyothi, S. Ruksana

For the full structured specification, see `.kiro/specs/discountbridge/requirements.md`.

---

## Business Problem

Customers shopping on Amazon, Flipkart, and Myntra frequently encounter bank-specific credit card discounts (e.g., "10% off with HDFC Credit Card"). Many customers do not hold the required card and cannot access the discount.

DiscountBridge bridges this gap by connecting those customers with cardholders who are willing to share their card benefits in exchange for a commission.

---

## Three-Party Value Proposition

| Party | Benefit |
|-------|---------|
| Customer | Saves money on purchases they would have made anyway |
| Cardholder | Earns commission from card benefits they may not fully use |
| DiscountBridge | Earns a configurable platform fee on each transaction |

---

## Core Feature Requirements

### 1. Authentication (Phase 1)
- Email + password registration and login
- Google OAuth 2.0 sign-in
- Email verification
- Password reset via email link
- JWT access + refresh token sessions
- Single account that serves both customer and cardholder roles

### 2. Card Management (Phase 2)
- Support 5 banks: HDFC, ICICI, SBI, Axis, Kotak Mahindra
- 25 simulated demo cards (5 per bank) with demo user accounts
- Add, edit, remove cards per user
- Toggle card availability
- **Never collect, store, or transmit real card numbers, CVVs, or PINs**

### 3. Card Discovery (Phase 2)
- Search by bank, variant, category, platform
- Filter by availability and transaction limit
- Show cardholder count without exposing personal data

### 4. Raise Request (Phase 3)
- Customer specifies: platform, product, bank, card type, prices
- System auto-calculates: discount breakdown, commissions, total payable
- Customer sees full cost breakdown before confirming

### 5. Smart Matching (Phase 3)
- Match only eligible cardholders (bank + card type must match)
- Exclude the requesting user's own cards from matching
- Only notify matched cardholders — not unrelated ones
- Atomic allocation: first cardholder to accept wins, others get a 409
- Requests expire if no one accepts

### 6. Notifications (Phase 3)
- Real-time WebSocket notifications for all lifecycle events
- Persistent notification history in database
- Notification bell with unread count

### 7. Payments (Phase 4)
- Razorpay Test Mode integration (functional, not decorative)
- Backend order creation and payment signature verification
- Webhook verification and idempotent processing
- No payment gateway secrets in frontend code
- Simulated earnings ledger for commissions

### 8. Commission Engine (Phase 4)
- Default split: 70% customer savings, 20% cardholder, 10% platform
- Admin-configurable via dashboard
- Commission config snapshot stored per transaction (historical changes don't affect past records)
- All calculations in Java `BigDecimal`

### 9. Five-Minute Checkout Session (Phase 5)
- Server-generated expiry timestamp (not client-controlled)
- Single-use, assigned to specific customer + cardholder pair
- Rejects: expired sessions, wrong user, amounts exceeding approved, replay
- Frontend countdown uses server `expiresAt` — page refresh does not reset it

### 10. Private Chat (Phase 5)
- Available only after successful request allocation
- Access restricted to the two assigned users
- Real-time via WebSocket, persistent in database

### 11. Transaction Lifecycle (Phase 5)
- 14 defined statuses from REQUEST_CREATED to REFUNDED
- All transitions validated on backend
- Timeline view for users

### 12. Admin Dashboard (Phase 6)
- Platform statistics, user management, card management
- Commission configuration
- Dispute and refund management
- Audit logs
- Role: ADMIN — normal users cannot access admin routes

### 13. UI / UX (ongoing)
- Professional fintech appearance
- Responsive: mobile, tablet, desktop
- Light and dark mode
- Real loading states, empty states, error messages
- Every button and navigation item must work

---

## Non-Functional Requirements

| Category | Requirement |
|----------|-------------|
| Security | BCrypt passwords, JWT rotation, object-level authorization, input validation, payment signature verification, no real card credentials, atomic concurrency |
| Performance | Paginated APIs, indexed queries, no unnecessary polling |
| Reliability | Idempotent payments, atomic allocation, graceful error handling |
| Maintainability | Modular monolith, Flyway migrations, consistent naming, documented decisions |
| Deployment | Vercel + Render + Neon; runs locally without paid services |

---

## Out of Scope for MVP

- Real issuer-controlled card tokenization
- Live payout processing or real fund settlement
- Mobile native apps
- Multi-language support
- Automated fraud detection ML
