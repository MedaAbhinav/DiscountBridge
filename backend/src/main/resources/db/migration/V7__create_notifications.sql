-- =============================================
-- V7: Notifications table
-- =============================================

CREATE TABLE IF NOT EXISTS notifications (
    id              VARCHAR(36)     PRIMARY KEY DEFAULT gen_random_uuid()::text,
    user_id         VARCHAR(36)     NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type            VARCHAR(50)     NOT NULL,
    title           VARCHAR(255)    NOT NULL,
    message         TEXT            NOT NULL,
    is_read         BOOLEAN         NOT NULL DEFAULT FALSE,
    reference_id    VARCHAR(36),
    reference_type  VARCHAR(50),
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON notifications(user_id, is_read) WHERE is_read = FALSE;
