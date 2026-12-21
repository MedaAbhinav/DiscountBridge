-- =============================================
-- V1: Core user tables
-- =============================================

CREATE TABLE IF NOT EXISTS users (
    id              VARCHAR(36)     PRIMARY KEY,
    email           VARCHAR(255)    NOT NULL UNIQUE,
    full_name       VARCHAR(100)    NOT NULL,
    mobile_number   VARCHAR(20),
    password_hash   VARCHAR(255),
    profile_picture_url TEXT,
    email_verified  BOOLEAN         NOT NULL DEFAULT FALSE,
    onboarding_completed BOOLEAN    NOT NULL DEFAULT FALSE,
    is_active       BOOLEAN         NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_roles (
    user_id         VARCHAR(36)     NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role            VARCHAR(50)     NOT NULL,
    PRIMARY KEY (user_id, role)
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_mobile ON users(mobile_number);
