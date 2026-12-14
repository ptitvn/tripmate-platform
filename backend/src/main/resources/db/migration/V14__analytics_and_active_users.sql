-- Phase ANA (ANA-05, ANA-08): Web Analytics Events & Real-Time Active User Tracking (non-destructive)

ALTER TABLE app_users ADD COLUMN IF NOT EXISTS last_active_at TIMESTAMP WITH TIME ZONE;
CREATE INDEX IF NOT EXISTS idx_app_users_last_active ON app_users (last_active_at);

CREATE TABLE IF NOT EXISTS analytics_events (
    id          BIGSERIAL PRIMARY KEY,
    event_name  VARCHAR(60)  NOT NULL,
    user_id     BIGINT,
    session_key VARCHAR(64),
    route_path  VARCHAR(160),
    target_key  VARCHAR(100),
    environment VARCHAR(20)  NOT NULL DEFAULT 'production',
    created_at  TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_analytics_created ON analytics_events (created_at);
CREATE INDEX IF NOT EXISTS idx_analytics_event_created ON analytics_events (event_name, created_at);
CREATE INDEX IF NOT EXISTS idx_analytics_user_event ON analytics_events (user_id, event_name, created_at);
CREATE INDEX IF NOT EXISTS idx_analytics_session_created ON analytics_events (session_key, created_at);
