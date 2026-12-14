-- ============================================================================
-- TripMate AI — Flyway Database Migration V2 (Phase 01: Auth Audit & AI Core)
-- Không xóa bảng hay dữ liệu hiện có; tương thích PostgreSQL 17 & H2 PostgreSQL-Mode.
-- ============================================================================

ALTER TABLE app_users ADD COLUMN IF NOT EXISTS status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE';
ALTER TABLE app_users ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE app_users ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP;

CREATE TABLE IF NOT EXISTS ai_user_quotas (
    user_id            BIGINT PRIMARY KEY,
    credits_remaining  INTEGER NOT NULL DEFAULT 10,
    total_credits_used INTEGER NOT NULL DEFAULT 0,
    updated_at         TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_ai_credits_non_negative CHECK (credits_remaining >= 0)
);

CREATE TABLE IF NOT EXISTS ai_option_generations (
    id                    VARCHAR(36) PRIMARY KEY,
    user_id               BIGINT       NOT NULL,
    idempotency_key       VARCHAR(80),
    destination           VARCHAR(160) NOT NULL,
    start_date            DATE         NOT NULL,
    end_date              DATE         NOT NULL,
    duration_days         INTEGER      NOT NULL,
    traveler_count        INTEGER      NOT NULL,
    requested_budget_vnd  BIGINT       NOT NULL DEFAULT 0,
    preferences_json      TEXT         NOT NULL,
    result_json           TEXT,
    selected_option_id    VARCHAR(60),
    prompt_version        VARCHAR(32)  NOT NULL,
    provider              VARCHAR(40)  NOT NULL,
    model                 VARCHAR(80)  NOT NULL,
    status                VARCHAR(20)  NOT NULL,
    input_tokens          INTEGER,
    output_tokens         INTEGER,
    credits_charged       INTEGER      NOT NULL DEFAULT 0,
    latency_ms            BIGINT,
    error_code            VARCHAR(60),
    created_at            TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at            TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_ai_gen_user_idem UNIQUE (user_id, idempotency_key)
);

CREATE INDEX IF NOT EXISTS idx_ai_gen_user_created ON ai_option_generations (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_gen_created_status ON ai_option_generations (created_at, status);
