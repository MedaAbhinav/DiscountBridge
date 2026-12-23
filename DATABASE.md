# DiscountBridge — Database Documentation

## Engine

PostgreSQL 14 or later (local or Neon).

## Migration Tool

Flyway. All schema changes must be made through numbered migration files at:
```
backend/src/main/resources/db/migration/
```

**Naming convention:** `V{number}__{description}.sql`  
**Rule:** Never modify an existing migration file after it has been applied to any database. Always add a new migration.

Flyway runs automatically on backend startup when `spring.flyway.enabled=true` (default).

---

## Flyway Migration Status

| File | Status | Tables / Data |
|------|--------|---------------|
| V1__create_users_tables.sql | 🔨 Written, not applied | `users`, `user_roles` |
| V2__create_token_tables.sql | 🔨 Written, not applied | `refresh_tokens`, `password_reset_tokens` |
| V3__seed_banks.sql | 🔨 Written, not applied | `banks` table + 5 bank rows |
| V4__create_audit_logs.sql | 🔨 Written, not applied | `audit_logs` |
| V5__create_cards_seed_data.sql | 🔨 Written, not applied | `cards` table + 25 demo users + 25 demo cards (5 per bank, `is_demo = TRUE`) |
| V6__create_requests_tables.sql | 🔨 Written, not applied | `discount_requests`, `request_recipients`, `request_allocations` |
| V7__create_notifications.sql | 🔨 Written, not applied | `notifications` table + unread index |

No migrations have been applied to any database yet. They will apply automatically on first backend startup.

---

## Phase 1 Schema (Written)

### users

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | VARCHAR(36) | PK | UUID |
| email | VARCHAR(255) | NOT NULL UNIQUE | Lowercase |
| full_name | VARCHAR(100) | NOT NULL | |
| mobile_number | VARCHAR(20) | | |
| password_hash | VARCHAR(255) | | NULL for Google-only accounts |
| profile_picture_url | TEXT | | |
| email_verified | BOOLEAN | NOT NULL DEFAULT FALSE | |
| onboarding_completed | BOOLEAN | NOT NULL DEFAULT FALSE | |
| is_active | BOOLEAN | NOT NULL DEFAULT TRUE | Soft-ban |
| created_at | TIMESTAMPTZ | NOT NULL DEFAULT NOW() | |
| updated_at | TIMESTAMPTZ | NOT NULL DEFAULT NOW() | |

Index: `idx_users_email` on `email`.

### user_roles

| Column | Type | Constraints |
|--------|------|-------------|
| user_id | VARCHAR(36) | FK → users.id ON DELETE CASCADE |
| role | VARCHAR(50) | 'USER', 'ADMIN' |

PK: (user_id, role).

### refresh_tokens

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | VARCHAR(36) | PK | UUID |
| user_id | VARCHAR(36) | FK → users.id ON DELETE CASCADE | |
| token_hash | VARCHAR(255) | NOT NULL UNIQUE | SHA-256 of raw token |
| expires_at | TIMESTAMPTZ | NOT NULL | 7 days from creation |
| revoked | BOOLEAN | NOT NULL DEFAULT FALSE | |
| created_at | TIMESTAMPTZ | NOT NULL DEFAULT NOW() | |

Indexes: `idx_refresh_tokens_hash`, `idx_refresh_tokens_user`.

### password_reset_tokens

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | VARCHAR(36) | PK | |
| user_id | VARCHAR(36) | FK → users.id ON DELETE CASCADE | |
| token_hash | VARCHAR(255) | NOT NULL | SHA-256 |
| expires_at | TIMESTAMPTZ | NOT NULL | 1 hour |
| used | BOOLEAN | NOT NULL DEFAULT FALSE | Single-use |
| created_at | TIMESTAMPTZ | NOT NULL DEFAULT NOW() | |

Index: `idx_reset_tokens_hash`.

### banks

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | VARCHAR(36) | PK DEFAULT gen_random_uuid() | |
| name | VARCHAR(100) | NOT NULL | |
| code | VARCHAR(20) | NOT NULL UNIQUE | HDFC, ICICI, SBI, AXIS, KOTAK |
| logo_url | TEXT | | |
| is_active | BOOLEAN | NOT NULL DEFAULT TRUE | |
| created_at | TIMESTAMPTZ | NOT NULL DEFAULT NOW() | |

**Seeded rows:** HDFC Bank, ICICI Bank, SBI Card, Axis Bank, Kotak Mahindra Bank.

### audit_logs

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | BIGSERIAL | PK | |
| user_id | VARCHAR(36) | FK → users.id ON DELETE SET NULL | Nullable (system events) |
| action | VARCHAR(100) | NOT NULL | e.g., USER_REGISTER, USER_LOGIN |
| entity_type | VARCHAR(50) | | e.g., USER, CARD, TRANSACTION |
| entity_id | VARCHAR(36) | | |
| description | TEXT | | Human-readable |
| ip_address | VARCHAR(45) | | IPv4 or IPv6 |
| user_agent | TEXT | | |
| created_at | TIMESTAMPTZ | NOT NULL DEFAULT NOW() | |

Indexes: `idx_audit_logs_user`, `idx_audit_logs_created`, `idx_audit_logs_action`.

---

## Planned Schema (Phase 2 and Later)

### V5 — cards (Phase 2)

```sql
CREATE TABLE cards (
    id                  VARCHAR(36)     PRIMARY KEY DEFAULT gen_random_uuid()::text,
    user_id             VARCHAR(36)     NOT NULL REFERENCES users(id),
    bank_id             VARCHAR(36)     NOT NULL REFERENCES banks(id),
    category            VARCHAR(50)     NOT NULL,  -- 'CREDIT', 'DEBIT'
    variant             VARCHAR(100)    NOT NULL,  -- 'Regalia', 'Sapphiro', etc.
    masked_identifier   VARCHAR(20)     NOT NULL,  -- 'XXXX-XXXX-XXXX-1234'
    supported_platforms TEXT[],                    -- ARRAY['AMAZON', 'FLIPKART', 'MYNTRA']
    offer_info          TEXT,
    simulated_limit     NUMERIC(12,2),
    is_available        BOOLEAN         NOT NULL DEFAULT TRUE,
    is_verified         BOOLEAN         NOT NULL DEFAULT FALSE,
    is_demo             BOOLEAN         NOT NULL DEFAULT FALSE,
    created_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);
```

Demo seed: 25 rows with `is_demo = TRUE`, linked to 25 demo user accounts. 5 cards per bank.

### V6 — discount_requests (Phase 3)

```sql
CREATE TABLE discount_requests (
    id                      VARCHAR(36)     PRIMARY KEY DEFAULT gen_random_uuid()::text,
    customer_id             VARCHAR(36)     NOT NULL REFERENCES users(id),
    platform                VARCHAR(50)     NOT NULL,
    product_name            VARCHAR(255)    NOT NULL,
    product_url             TEXT,
    product_image_url       TEXT,
    bank_id                 VARCHAR(36)     REFERENCES banks(id),
    card_type               VARCHAR(100),
    card_variant            VARCHAR(100),
    original_price          NUMERIC(12,2)   NOT NULL,
    bank_discount           NUMERIC(12,2)   NOT NULL,
    discounted_price        NUMERIC(12,2)   NOT NULL,
    cardholder_commission   NUMERIC(12,2)   NOT NULL,
    platform_commission     NUMERIC(12,2)   NOT NULL,
    total_payable           NUMERIC(12,2)   NOT NULL,
    customer_net_savings    NUMERIC(12,2)   NOT NULL,
    commission_config_id    VARCHAR(36),
    status                  VARCHAR(30)     NOT NULL DEFAULT 'REQUEST_CREATED',
    notes                   TEXT,
    expires_at              TIMESTAMPTZ,
    created_at              TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE TABLE request_recipients (
    id              VARCHAR(36)     PRIMARY KEY DEFAULT gen_random_uuid()::text,
    request_id      VARCHAR(36)     NOT NULL REFERENCES discount_requests(id),
    cardholder_id   VARCHAR(36)     NOT NULL REFERENCES users(id),
    card_id         VARCHAR(36)     REFERENCES cards(id),
    notified_at     TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    response        VARCHAR(20),    -- 'ACCEPTED', 'DECLINED', 'TIMEOUT'
    responded_at    TIMESTAMPTZ
);

CREATE TABLE request_allocations (
    id              VARCHAR(36)     PRIMARY KEY DEFAULT gen_random_uuid()::text,
    request_id      VARCHAR(36)     NOT NULL UNIQUE REFERENCES discount_requests(id),
    cardholder_id   VARCHAR(36)     NOT NULL REFERENCES users(id),
    card_id         VARCHAR(36)     REFERENCES cards(id),
    allocated_at    TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    version         INTEGER         NOT NULL DEFAULT 0  -- for optimistic locking
);
```

### V7 — notifications (Phase 3)

```sql
CREATE TABLE notifications (
    id              VARCHAR(36)     PRIMARY KEY DEFAULT gen_random_uuid()::text,
    user_id         VARCHAR(36)     NOT NULL REFERENCES users(id),
    type            VARCHAR(50)     NOT NULL,
    title           VARCHAR(255)    NOT NULL,
    message         TEXT            NOT NULL,
    is_read         BOOLEAN         NOT NULL DEFAULT FALSE,
    reference_id    VARCHAR(36),
    reference_type  VARCHAR(50),
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);
```

### V8 — transactions, payments, commissions (Phase 4)

```sql
CREATE TABLE commission_settings (
    id                      VARCHAR(36)     PRIMARY KEY DEFAULT gen_random_uuid()::text,
    customer_savings_pct    NUMERIC(5,2)    NOT NULL DEFAULT 70.00,
    cardholder_commission_pct NUMERIC(5,2)  NOT NULL DEFAULT 20.00,
    platform_commission_pct NUMERIC(5,2)   NOT NULL DEFAULT 10.00,
    is_active               BOOLEAN         NOT NULL DEFAULT TRUE,
    created_by              VARCHAR(36)     REFERENCES users(id),
    created_at              TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE TABLE transactions (
    id                  VARCHAR(36)     PRIMARY KEY DEFAULT gen_random_uuid()::text,
    request_id          VARCHAR(36)     NOT NULL REFERENCES discount_requests(id),
    customer_id         VARCHAR(36)     NOT NULL REFERENCES users(id),
    cardholder_id       VARCHAR(36)     NOT NULL REFERENCES users(id),
    card_id             VARCHAR(36)     REFERENCES cards(id),
    amount_paid         NUMERIC(12,2)   NOT NULL,
    cardholder_earnings NUMERIC(12,2)   NOT NULL,
    platform_earnings   NUMERIC(12,2)   NOT NULL,
    commission_snapshot JSONB,
    status              VARCHAR(30)     NOT NULL,
    created_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE TABLE payments (
    id                      VARCHAR(36)     PRIMARY KEY DEFAULT gen_random_uuid()::text,
    transaction_id          VARCHAR(36)     NOT NULL REFERENCES transactions(id),
    razorpay_order_id       VARCHAR(100)    UNIQUE,
    razorpay_payment_id     VARCHAR(100)    UNIQUE,
    amount                  NUMERIC(12,2)   NOT NULL,
    currency                VARCHAR(3)      NOT NULL DEFAULT 'INR',
    status                  VARCHAR(30)     NOT NULL,
    signature_verified      BOOLEAN         NOT NULL DEFAULT FALSE,
    webhook_event_id        VARCHAR(100),
    created_at              TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);
```

### V9 — checkout_sessions, conversations, messages (Phase 5)

```sql
CREATE TABLE checkout_sessions (
    id              VARCHAR(36)     PRIMARY KEY DEFAULT gen_random_uuid()::text,
    transaction_id  VARCHAR(36)     NOT NULL REFERENCES transactions(id),
    customer_id     VARCHAR(36)     NOT NULL REFERENCES users(id),
    cardholder_id   VARCHAR(36)     NOT NULL REFERENCES users(id),
    approved_amount NUMERIC(12,2)   NOT NULL,
    expires_at      TIMESTAMPTZ     NOT NULL,  -- server-generated, never client-controlled
    status          VARCHAR(20)     NOT NULL DEFAULT 'ACTIVE',
    used_at         TIMESTAMPTZ,
    auth_token_hash VARCHAR(255),   -- hashed single-use token
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE TABLE conversations (
    id              VARCHAR(36)     PRIMARY KEY DEFAULT gen_random_uuid()::text,
    request_id      VARCHAR(36)     NOT NULL REFERENCES discount_requests(id),
    customer_id     VARCHAR(36)     NOT NULL REFERENCES users(id),
    cardholder_id   VARCHAR(36)     NOT NULL REFERENCES users(id),
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE TABLE messages (
    id              VARCHAR(36)     PRIMARY KEY DEFAULT gen_random_uuid()::text,
    conversation_id VARCHAR(36)     NOT NULL REFERENCES conversations(id),
    sender_id       VARCHAR(36)     NOT NULL REFERENCES users(id),
    content         TEXT            NOT NULL,
    is_read         BOOLEAN         NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);
```

---

## Monetary Precision

All monetary columns use `NUMERIC(12,2)` — exact decimal storage, no floating-point rounding.  
Java side uses `java.math.BigDecimal` exclusively — never `float` or `double` for money.

---

## Notes on Demo Data

- Demo cards use `is_demo = TRUE`.
- Demo user accounts have names like "Demo User HDFC 1" and email `demo.hdfc1@discountbridge.internal`.
- Demo data is seeded in V5. It is never deleted in production — it is part of the testing experience.
- Demo cards do not contain real card numbers. `masked_identifier` values follow format `XXXX-XXXX-XXXX-{last4}` where `last4` is a fictional number.
