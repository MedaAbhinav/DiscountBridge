-- =============================================
-- V5: Cards table + 25 demo users & demo cards
-- =============================================
-- Security note: Only fictional masked identifiers (XXXX-XXXX-XXXX-10xx)
-- are seeded. No real card numbers, CVVs, or PINs are ever stored.

CREATE TABLE IF NOT EXISTS cards (
    id                  VARCHAR(36)     PRIMARY KEY DEFAULT gen_random_uuid()::text,
    user_id             VARCHAR(36)     NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    bank_id             VARCHAR(36)     NOT NULL REFERENCES banks(id),
    category            VARCHAR(50)     NOT NULL,
    variant             VARCHAR(100)    NOT NULL,
    masked_identifier   VARCHAR(20)     NOT NULL,
    supported_platforms TEXT[],
    offer_info          TEXT,
    simulated_limit     NUMERIC(12,2),
    is_available        BOOLEAN         NOT NULL DEFAULT TRUE,
    is_verified         BOOLEAN         NOT NULL DEFAULT FALSE,
    is_demo             BOOLEAN         NOT NULL DEFAULT FALSE,
    created_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cards_user ON cards(user_id);
CREATE INDEX IF NOT EXISTS idx_cards_bank ON cards(bank_id);
CREATE INDEX IF NOT EXISTS idx_cards_available ON cards(is_available) WHERE is_available = TRUE;
CREATE INDEX IF NOT EXISTS idx_cards_category ON cards(category);

-- Seed 25 demo users (password_hash is NULL so password login is impossible)
INSERT INTO users (id, email, full_name, mobile_number, password_hash, email_verified, onboarding_completed, is_active) VALUES
    ('demo-user-hdfc-1',  'demo.hdfc1@discountbridge.internal',  'Demo User HDFC 1',  NULL, NULL, TRUE, TRUE, TRUE),
    ('demo-user-hdfc-2',  'demo.hdfc2@discountbridge.internal',  'Demo User HDFC 2',  NULL, NULL, TRUE, TRUE, TRUE),
    ('demo-user-hdfc-3',  'demo.hdfc3@discountbridge.internal',  'Demo User HDFC 3',  NULL, NULL, TRUE, TRUE, TRUE),
    ('demo-user-hdfc-4',  'demo.hdfc4@discountbridge.internal',  'Demo User HDFC 4',  NULL, NULL, TRUE, TRUE, TRUE),
    ('demo-user-hdfc-5',  'demo.hdfc5@discountbridge.internal',  'Demo User HDFC 5',  NULL, NULL, TRUE, TRUE, TRUE),

    ('demo-user-icici-1', 'demo.icici1@discountbridge.internal', 'Demo User ICICI 1', NULL, NULL, TRUE, TRUE, TRUE),
    ('demo-user-icici-2', 'demo.icici2@discountbridge.internal', 'Demo User ICICI 2', NULL, NULL, TRUE, TRUE, TRUE),
    ('demo-user-icici-3', 'demo.icici3@discountbridge.internal', 'Demo User ICICI 3', NULL, NULL, TRUE, TRUE, TRUE),
    ('demo-user-icici-4', 'demo.icici4@discountbridge.internal', 'Demo User ICICI 4', NULL, NULL, TRUE, TRUE, TRUE),
    ('demo-user-icici-5', 'demo.icici5@discountbridge.internal', 'Demo User ICICI 5', NULL, NULL, TRUE, TRUE, TRUE),

    ('demo-user-sbi-1',   'demo.sbi1@discountbridge.internal',   'Demo User SBI 1',   NULL, NULL, TRUE, TRUE, TRUE),
    ('demo-user-sbi-2',   'demo.sbi2@discountbridge.internal',   'Demo User SBI 2',   NULL, NULL, TRUE, TRUE, TRUE),
    ('demo-user-sbi-3',   'demo.sbi3@discountbridge.internal',   'Demo User SBI 3',   NULL, NULL, TRUE, TRUE, TRUE),
    ('demo-user-sbi-4',   'demo.sbi4@discountbridge.internal',   'Demo User SBI 4',   NULL, NULL, TRUE, TRUE, TRUE),
    ('demo-user-sbi-5',   'demo.sbi5@discountbridge.internal',   'Demo User SBI 5',   NULL, NULL, TRUE, TRUE, TRUE),

    ('demo-user-axis-1',  'demo.axis1@discountbridge.internal',  'Demo User Axis 1',  NULL, NULL, TRUE, TRUE, TRUE),
    ('demo-user-axis-2',  'demo.axis2@discountbridge.internal',  'Demo User Axis 2',  NULL, NULL, TRUE, TRUE, TRUE),
    ('demo-user-axis-3',  'demo.axis3@discountbridge.internal',  'Demo User Axis 3',  NULL, NULL, TRUE, TRUE, TRUE),
    ('demo-user-axis-4',  'demo.axis4@discountbridge.internal',  'Demo User Axis 4',  NULL, NULL, TRUE, TRUE, TRUE),
    ('demo-user-axis-5',  'demo.axis5@discountbridge.internal',  'Demo User Axis 5',  NULL, NULL, TRUE, TRUE, TRUE),

    ('demo-user-kotak-1', 'demo.kotak1@discountbridge.internal', 'Demo User Kotak 1', NULL, NULL, TRUE, TRUE, TRUE),
    ('demo-user-kotak-2', 'demo.kotak2@discountbridge.internal', 'Demo User Kotak 2', NULL, NULL, TRUE, TRUE, TRUE),
    ('demo-user-kotak-3', 'demo.kotak3@discountbridge.internal', 'Demo User Kotak 3', NULL, NULL, TRUE, TRUE, TRUE),
    ('demo-user-kotak-4', 'demo.kotak4@discountbridge.internal', 'Demo User Kotak 4', NULL, NULL, TRUE, TRUE, TRUE),
    ('demo-user-kotak-5', 'demo.kotak5@discountbridge.internal', 'Demo User Kotak 5', NULL, NULL, TRUE, TRUE, TRUE)
ON CONFLICT (email) DO NOTHING;

INSERT INTO user_roles (user_id, role) VALUES
    ('demo-user-hdfc-1',  'USER'), ('demo-user-hdfc-2',  'USER'), ('demo-user-hdfc-3',  'USER'), ('demo-user-hdfc-4',  'USER'), ('demo-user-hdfc-5',  'USER'),
    ('demo-user-icici-1', 'USER'), ('demo-user-icici-2', 'USER'), ('demo-user-icici-3', 'USER'), ('demo-user-icici-4', 'USER'), ('demo-user-icici-5', 'USER'),
    ('demo-user-sbi-1',   'USER'), ('demo-user-sbi-2',   'USER'), ('demo-user-sbi-3',   'USER'), ('demo-user-sbi-4',   'USER'), ('demo-user-sbi-5',   'USER'),
    ('demo-user-axis-1',  'USER'), ('demo-user-axis-2',  'USER'), ('demo-user-axis-3',  'USER'), ('demo-user-axis-4',  'USER'), ('demo-user-axis-5',  'USER'),
    ('demo-user-kotak-1', 'USER'), ('demo-user-kotak-2', 'USER'), ('demo-user-kotak-3', 'USER'), ('demo-user-kotak-4', 'USER'), ('demo-user-kotak-5', 'USER')
ON CONFLICT (user_id, role) DO NOTHING;

-- Seed 25 demo cards (5 per bank)
INSERT INTO cards (id, user_id, bank_id, category, variant, masked_identifier, supported_platforms, offer_info, simulated_limit, is_available, is_verified, is_demo) VALUES
    -- HDFC Bank (5 cards)
    ('demo-card-hdfc-1', 'demo-user-hdfc-1', 'bank-hdfc-001', 'CREDIT', 'Regalia Gold',  'XXXX-XXXX-XXXX-1001', ARRAY['AMAZON','FLIPKART','MYNTRA'], '10% instant discount up to Rs 3,000 on electronics',    150000.00, TRUE,  TRUE, TRUE),
    ('demo-card-hdfc-2', 'demo-user-hdfc-2', 'bank-hdfc-001', 'CREDIT', 'Millennia',     'XXXX-XXXX-XXXX-1002', ARRAY['AMAZON','FLIPKART'],          '5% cashback & festival sale instant offers',             80000.00, TRUE,  TRUE, TRUE),
    ('demo-card-hdfc-3', 'demo-user-hdfc-3', 'bank-hdfc-001', 'CREDIT', 'Infinia Metal', 'XXXX-XXXX-XXXX-1003', ARRAY['AMAZON','FLIPKART','MYNTRA'], '12% instant discount on premium appliances & laptops',  300000.00, TRUE,  TRUE, TRUE),
    ('demo-card-hdfc-4', 'demo-user-hdfc-4', 'bank-hdfc-001', 'CREDIT', 'Diners Club',   'XXXX-XXXX-XXXX-1004', ARRAY['FLIPKART','MYNTRA'],          '10% off up to Rs 2,500 on fashion & lifestyle',         120000.00, TRUE,  FALSE, TRUE),
    ('demo-card-hdfc-5', 'demo-user-hdfc-5', 'bank-hdfc-001', 'DEBIT',  'EasyShop Plat', 'XXXX-XXXX-XXXX-1005', ARRAY['AMAZON','FLIPKART'],          'Flat Rs 1,000 off on orders above Rs 10,000',            40000.00, FALSE, TRUE, TRUE),

    -- ICICI Bank (5 cards)
    ('demo-card-icici-1', 'demo-user-icici-1', 'bank-icici-001', 'CREDIT', 'Amazon Pay',     'XXXX-XXXX-XXXX-1006', ARRAY['AMAZON'],                     '5% unlimited cashback for Prime members on Amazon',   100000.00, TRUE,  TRUE, TRUE),
    ('demo-card-icici-2', 'demo-user-icici-2', 'bank-icici-001', 'CREDIT', 'Sapphiro',       'XXXX-XXXX-XXXX-1007', ARRAY['AMAZON','FLIPKART','MYNTRA'], '10% instant discount up to Rs 2,500 on Great Indian', 200000.00, TRUE,  TRUE, TRUE),
    ('demo-card-icici-3', 'demo-user-icici-3', 'bank-icici-001', 'CREDIT', 'Coral',          'XXXX-XXXX-XXXX-1008', ARRAY['AMAZON','FLIPKART'],          '10% off up to Rs 1,500 on smartphones & accessories',  75000.00, TRUE,  TRUE, TRUE),
    ('demo-card-icici-4', 'demo-user-icici-4', 'bank-icici-001', 'CREDIT', 'Rubyx',          'XXXX-XXXX-XXXX-1009', ARRAY['AMAZON','MYNTRA'],            'Flat 10% instant off on home & kitchen appliances',   130000.00, TRUE,  FALSE, TRUE),
    ('demo-card-icici-5', 'demo-user-icici-5', 'bank-icici-001', 'DEBIT',  'Coral Debit',    'XXXX-XXXX-XXXX-1010', ARRAY['AMAZON','FLIPKART'],          'Flat Rs 750 off on orders above Rs 7,500',             35000.00, TRUE,  TRUE, TRUE),

    -- SBI Card (5 cards)
    ('demo-card-sbi-1', 'demo-user-sbi-1', 'bank-sbi-001', 'CREDIT', 'Cashback SBI',    'XXXX-XXXX-XXXX-1011', ARRAY['AMAZON','FLIPKART','MYNTRA'], '5% cashback on all online spends up to Rs 5,000/mo',  120000.00, TRUE,  TRUE, TRUE),
    ('demo-card-sbi-2', 'demo-user-sbi-2', 'bank-sbi-001', 'CREDIT', 'SimplyCLICK',     'XXXX-XXXX-XXXX-1012', ARRAY['AMAZON','FLIPKART'],          '10% instant discount during SBI festival sales',       90000.00, TRUE,  TRUE, TRUE),
    ('demo-card-sbi-3', 'demo-user-sbi-3', 'bank-sbi-001', 'CREDIT', 'SBI Elite',       'XXXX-XXXX-XXXX-1013', ARRAY['AMAZON','FLIPKART','MYNTRA'], '10% off up to Rs 3,500 on large appliances',          250000.00, TRUE,  TRUE, TRUE),
    ('demo-card-sbi-4', 'demo-user-sbi-4', 'bank-sbi-001', 'CREDIT', 'SimplySAVE',      'XXXX-XXXX-XXXX-1014', ARRAY['FLIPKART','MYNTRA'],          '10% instant discount up to Rs 1,250 on select items',  60000.00, FALSE, TRUE, TRUE),
    ('demo-card-sbi-5', 'demo-user-sbi-5', 'bank-sbi-001', 'DEBIT',  'Global Debit',    'XXXX-XXXX-XXXX-1015', ARRAY['AMAZON'],                     '10% off up to Rs 1,000 on Amazon sale days',           30000.00, TRUE,  FALSE, TRUE),

    -- Axis Bank (5 cards)
    ('demo-card-axis-1', 'demo-user-axis-1', 'bank-axis-001', 'CREDIT', 'Flipkart Axis',  'XXXX-XXXX-XXXX-1016', ARRAY['FLIPKART','MYNTRA'],          '5% unlimited cashback on Flipkart & Myntra',          140000.00, TRUE,  TRUE, TRUE),
    ('demo-card-axis-2', 'demo-user-axis-2', 'bank-axis-001', 'CREDIT', 'ACE',            'XXXX-XXXX-XXXX-1017', ARRAY['AMAZON','FLIPKART'],          '10% instant discount on Big Billion Days offers',      95000.00, TRUE,  TRUE, TRUE),
    ('demo-card-axis-3', 'demo-user-axis-3', 'bank-axis-001', 'CREDIT', 'Atlas',          'XXXX-XXXX-XXXX-1018', ARRAY['AMAZON','FLIPKART','MYNTRA'], '12% off on high-value electronics & laptops',         220000.00, TRUE,  TRUE, TRUE),
    ('demo-card-axis-4', 'demo-user-axis-4', 'bank-axis-001', 'CREDIT', 'Select',         'XXXX-XXXX-XXXX-1019', ARRAY['MYNTRA','AMAZON'],            'Flat 10% off up to Rs 2,000 on fashion & gadgets',    110000.00, TRUE,  TRUE, TRUE),
    ('demo-card-axis-5', 'demo-user-axis-5', 'bank-axis-001', 'DEBIT',  'Liberty Debit',  'XXXX-XXXX-XXXX-1020', ARRAY['FLIPKART'],                   'Flat Rs 500 off on orders above Rs 5,000',             25000.00, TRUE,  FALSE, TRUE),

    -- Kotak Mahindra Bank (5 cards)
    ('demo-card-kotak-1', 'demo-user-kotak-1', 'bank-kotak-001', 'CREDIT', 'Myntra Kotak', 'XXXX-XXXX-XXXX-1021', ARRAY['MYNTRA','FLIPKART'],          '7.5% instant discount on Myntra fashion orders',       85000.00, TRUE,  TRUE, TRUE),
    ('demo-card-kotak-2', 'demo-user-kotak-2', 'bank-kotak-001', 'CREDIT', 'Zen Signature','XXXX-XXXX-XXXX-1022', ARRAY['AMAZON','FLIPKART','MYNTRA'], '10% off up to Rs 2,500 on electronics & mobiles',     160000.00, TRUE,  TRUE, TRUE),
    ('demo-card-kotak-3', 'demo-user-kotak-3', 'bank-kotak-001', 'CREDIT', 'League Plat',  'XXXX-XXXX-XXXX-1023', ARRAY['AMAZON','FLIPKART'],          '10% instant discount up to Rs 1,500 on weekends',      70000.00, TRUE,  TRUE, TRUE),
    ('demo-card-kotak-4', 'demo-user-kotak-4', 'bank-kotak-001', 'CREDIT', 'Royale Sign',  'XXXX-XXXX-XXXX-1024', ARRAY['AMAZON','MYNTRA'],            'Flat Rs 2,000 off on orders above Rs 20,000',         135000.00, FALSE, TRUE, TRUE),
    ('demo-card-kotak-5', 'demo-user-kotak-5', 'bank-kotak-001', 'DEBIT',  '811 Dream Diff','XXXX-XXXX-XXXX-1025', ARRAY['AMAZON','FLIPKART'],         'Flat Rs 500 off on festival electronics orders',       30000.00, TRUE,  FALSE, TRUE)
ON CONFLICT (id) DO NOTHING;
