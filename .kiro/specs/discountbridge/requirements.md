# DiscountBridge — Requirements Specification

## Overview

DiscountBridge is a full-stack web application that connects customers who want to use bank-specific credit card discounts with cardholders willing to provide those benefits in exchange for a commission.

**Tagline:** Share Your Benefits, Save Together

**Three-party value:**
1. Customers save money on e-commerce purchases.
2. Cardholders earn commissions from their available card benefits.
3. DiscountBridge earns a configurable platform commission.

---

## Functional Requirements

### FR-01: Authentication and Account System

**FR-01.1** Users must be able to register with email and password.  
**FR-01.2** Users must be able to register and sign in with Google OAuth 2.0.  
**FR-01.3** The system must send email verification for password-based registration.  
**FR-01.4** Users must be able to reset their password via email link.  
**FR-01.5** Sessions must persist across browser refreshes using JWT refresh tokens.  
**FR-01.6** A single account must support both customer and cardholder actions (no separate account types).  
**FR-01.7** Google-registered users must be able to add password login to their account later.  
**FR-01.8** Mobile number must be collected during first-time registration.  
**FR-01.9** Passwords must be hashed using BCrypt. Plain-text passwords must never be stored.  
**FR-01.10** Users must be able to log out and have refresh tokens invalidated.

### FR-02: User Onboarding

**FR-02.1** After first registration, users must see two options: "I have a credit card" and "I do not have a credit card".  
**FR-02.2** Users must be able to skip card registration and add cards later.  
**FR-02.3** Users must be able to add multiple eligible cards under one account.

### FR-03: Card Management

**FR-03.1** The system must support five banks: HDFC Bank, ICICI Bank, SBI Card, Axis Bank, Kotak Mahindra Bank.  
**FR-03.2** The system must seed 25 demo card records (5 per bank) with clearly labeled demo data.  
**FR-03.3** Users must be able to add, edit, and remove their own card records.  
**FR-03.4** Users must be able to toggle card availability (on/off).  
**FR-03.5** Each card record must store: bank, category, variant, masked identifier, supported platforms, offer info, simulated transaction limit, availability, and verification status.  
**FR-03.6** The system must NOT collect, store, or transmit real card numbers, CVVs, or PINs.

### FR-04: Card Search and Discovery

**FR-04.1** Users must be able to search available card benefits by bank name.  
**FR-04.2** Users must be able to filter by card variant, category, platform, and offer type.  
**FR-04.3** Cardholder personally identifiable information must not appear in public search results.  
**FR-04.4** The search must display available cardholder count per card type.

### FR-05: Raise Request

**FR-05.1** Users must be able to submit a discount request specifying: platform, product name, URL, bank, card type, original price, and discount amount.  
**FR-05.2** The system must automatically calculate: discounted price, cardholder commission, platform commission, total payable, and customer net savings.  
**FR-05.3** All amounts must be validated on the backend.  
**FR-05.4** Users must review a complete cost breakdown before confirming.

### FR-06: Smart Matching

**FR-06.1** When a request is raised, the system must identify eligible cardholders matching the requested bank and card type.  
**FR-06.2** The requesting user's own cards must be excluded from matching.  
**FR-06.3** Only matching cardholders must receive notifications; unrelated cardholders must not be notified.  
**FR-06.4** The first cardholder to accept locks the request atomically (concurrency-safe).  
**FR-06.5** Requests must expire after a configurable timeout if no cardholder accepts.  
**FR-06.6** If the allocated cardholder cancels before payment, the system must reallocate to the next eligible cardholder.

### FR-07: Notifications

**FR-07.1** The system must send real-time WebSocket notifications for all transaction lifecycle events.  
**FR-07.2** Notifications must be persisted in the database.  
**FR-07.3** Users must be able to view notification history, mark as read, and mark all as read.  
**FR-07.4** A notification bell with unread count must appear in the navigation.  
**FR-07.5** Only authorized recipients may receive private notifications.

### FR-08: Commission Calculation

**FR-08.1** Default split: Customer saves 70%, Cardholder earns 20%, Platform earns 10% of the discount.  
**FR-08.2** Administrators must be able to configure commission percentages.  
**FR-08.3** Commission configuration applied to each transaction must be stored immutably (historical changes do not affect past transactions).  
**FR-08.4** All monetary calculations must use Java BigDecimal.

### FR-09: Payment Gateway

**FR-09.1** The system must integrate Razorpay in Test Mode.  
**FR-09.2** Payment orders must be created on the backend.  
**FR-09.3** Payment signatures must be verified on the backend before marking payment as successful.  
**FR-09.4** Razorpay webhooks must be verified and idempotently processed.  
**FR-09.5** Payment gateway secret keys must never appear in frontend code.  
**FR-09.6** Transaction receipts must be provided to users.

### FR-10: Five-Minute Checkout Session

**FR-10.1** After verified payment, a private checkout session must be created with a 5-minute server-side expiration.  
**FR-10.2** The session must be single-use and restricted to the assigned customer and cardholder.  
**FR-10.3** The frontend countdown must reflect the backend expiration timestamp (browser refresh must not reset it).  
**FR-10.4** Expired sessions must be invalid on the server, not just hidden from the frontend.  
**FR-10.5** The simulated authorization must reject amounts exceeding the approved amount, expired sessions, unauthorized users, and replay attempts.

### FR-11: Private Chat

**FR-11.1** A private chat must become available between the customer and assigned cardholder after successful allocation.  
**FR-11.2** Only the two assigned users may access the conversation.  
**FR-11.3** Messages must be delivered in real time via WebSocket.  
**FR-11.4** Message history must be persisted and scoped to each transaction.

### FR-12: Transaction Management

**FR-12.1** Each transaction must progress through a defined lifecycle of statuses.  
**FR-12.2** All status transitions must be validated on the backend.  
**FR-12.3** Users must see a transaction timeline showing current and completed steps.  
**FR-12.4** Both customers and cardholders must have full transaction history.

### FR-13: User Dashboard

**FR-13.1** A unified dashboard must show savings, earnings, active requests, incoming requests, and recent activity.  
**FR-13.2** Navigation must include all major sections as defined in the master prompt.  
**FR-13.3** New users must not see fake or placeholder statistics.

### FR-14: Admin Dashboard

**FR-14.1** A separate admin portal must exist, accessible only to users with ADMIN role.  
**FR-14.2** Admin must be able to manage users, cards, banks, offers, commissions, disputes, and refunds.  
**FR-14.3** Normal users must not access admin APIs by modifying URLs or tokens.

---

## Non-Functional Requirements

### NFR-01: Security
- Passwords hashed with BCrypt.
- JWT tokens expire and are refreshed securely.
- Role-based access control on all backend endpoints.
- Object-level authorization (users can only access their own data).
- Input validation on all API endpoints.
- SQL injection prevention via JPA parameterized queries.
- XSS prevention via proper output encoding.
- CSRF protection for state-changing requests.
- Restricted CORS configuration.
- Rate limiting on authentication endpoints.
- Payment signature and webhook verification.
- Atomic concurrency protection for request allocation.
- No secrets in frontend code or version control.

### NFR-02: Performance
- Dashboard and search pages must load within 2 seconds on a local network.
- Database queries must use indexes on foreign keys and commonly filtered columns.
- Pagination on all list endpoints (default page size: 20).
- WebSocket reconnection handled gracefully.

### NFR-03: Reliability
- No application crashes during ordinary navigation.
- Graceful error handling on all API failures.
- Idempotent payment processing (duplicate webhook protection).
- Atomic database transactions for allocation and payment operations.

### NFR-04: Usability
- Fully responsive on mobile, tablet, and desktop.
- Light and dark mode support.
- Professional fintech-grade UI design.
- Meaningful loading states, empty states, and error messages.
- Every button and navigation item must be functional.

### NFR-05: Maintainability
- Modular monolithic Spring Boot backend.
- Flyway for database migrations (all schema changes via migration files).
- Consistent code style and naming conventions.
- All architecture decisions documented.
- No unnecessary dependencies.

---

## Constraints

- No real credit card credentials collected or stored.
- No live payment settlement until provider approval.
- Google OAuth must use official Google libraries (no fake Google button).
- Mobile OTP verification uses a development stub until provider credentials are available.
- Maven Wrapper (mvnw) used since Maven is not globally installed.
- Java version on this machine: 22. Spring Boot must be compatible.

---

## Out of Scope (MVP)

- Real issuer-controlled card tokenization.
- Live payout processing.
- Mobile native apps.
- Multi-language support.
- Automated fraud detection ML models.
