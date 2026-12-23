-- =============================================
-- V6: Discount requests, recipients & allocations
-- =============================================

CREATE TABLE IF NOT EXISTS discount_requests (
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

CREATE TABLE IF NOT EXISTS request_recipients (
    id              VARCHAR(36)     PRIMARY KEY DEFAULT gen_random_uuid()::text,
    request_id      VARCHAR(36)     NOT NULL REFERENCES discount_requests(id) ON DELETE CASCADE,
    cardholder_id   VARCHAR(36)     NOT NULL REFERENCES users(id),
    card_id         VARCHAR(36)     REFERENCES cards(id) ON DELETE SET NULL,
    notified_at     TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    response        VARCHAR(20),
    responded_at    TIMESTAMPTZ,
    UNIQUE (request_id, cardholder_id)
);

CREATE TABLE IF NOT EXISTS request_allocations (
    id              VARCHAR(36)     PRIMARY KEY DEFAULT gen_random_uuid()::text,
    request_id      VARCHAR(36)     NOT NULL UNIQUE REFERENCES discount_requests(id) ON DELETE CASCADE,
    cardholder_id   VARCHAR(36)     NOT NULL REFERENCES users(id),
    card_id         VARCHAR(36)     REFERENCES cards(id) ON DELETE SET NULL,
    allocated_at    TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    version         INTEGER         NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_discount_requests_customer ON discount_requests(customer_id);
CREATE INDEX IF NOT EXISTS idx_discount_requests_status ON discount_requests(status);
CREATE INDEX IF NOT EXISTS idx_discount_requests_expires ON discount_requests(expires_at);
CREATE INDEX IF NOT EXISTS idx_request_recipients_cardholder ON request_recipients(cardholder_id);
CREATE INDEX IF NOT EXISTS idx_request_recipients_request ON request_recipients(request_id);
