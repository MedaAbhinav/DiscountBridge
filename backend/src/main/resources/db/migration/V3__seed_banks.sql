-- =============================================
-- V3: Bank reference data + banks table
-- =============================================

CREATE TABLE IF NOT EXISTS banks (
    id              VARCHAR(36)     PRIMARY KEY DEFAULT gen_random_uuid()::text,
    name            VARCHAR(100)    NOT NULL,
    code            VARCHAR(20)     NOT NULL UNIQUE,
    logo_url        TEXT,
    is_active       BOOLEAN         NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

-- Seed the five supported banks
INSERT INTO banks (id, name, code, is_active) VALUES
    ('bank-hdfc-001',  'HDFC Bank',              'HDFC',   TRUE),
    ('bank-icici-001', 'ICICI Bank',              'ICICI',  TRUE),
    ('bank-sbi-001',   'SBI Card',                'SBI',    TRUE),
    ('bank-axis-001',  'Axis Bank',               'AXIS',   TRUE),
    ('bank-kotak-001', 'Kotak Mahindra Bank',     'KOTAK',  TRUE)
ON CONFLICT (code) DO NOTHING;
