-- =====================================================================
-- V16: Conversational AI Assistant for 3-Option Refinement & Custom Options
-- Compatible with PostgreSQL 17 and H2 PostgreSQL compatibility mode
-- =====================================================================

ALTER TABLE ai_option_generations ADD COLUMN IF NOT EXISTS options_version INT NOT NULL DEFAULT 1;
ALTER TABLE ai_option_generations ADD COLUMN IF NOT EXISTS original_result_json TEXT;
ALTER TABLE ai_option_generations ADD COLUMN IF NOT EXISTS custom_options_json TEXT;
ALTER TABLE ai_option_generations ADD COLUMN IF NOT EXISTS option_constraints_json TEXT;

ALTER TABLE ai_itineraries ADD COLUMN IF NOT EXISTS option_version INT NOT NULL DEFAULT 1;

CREATE TABLE IF NOT EXISTS ai_chat_threads (
    id                        VARCHAR(36) PRIMARY KEY,
    user_id                   BIGINT NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    generation_id             VARCHAR(36) NOT NULL REFERENCES ai_option_generations(id) ON DELETE CASCADE,
    scope                     VARCHAR(64) NOT NULL,
    summary_text              TEXT,
    constraints_json          TEXT,
    pending_proposal_id       VARCHAR(36),
    last_applied_snapshot_json TEXT,
    last_undo_token           VARCHAR(36),
    last_undo_applied_at      TIMESTAMP WITH TIME ZONE,
    version_number            INT NOT NULL DEFAULT 1,
    deleted_by_user           BOOLEAN NOT NULL DEFAULT FALSE,
    created_at                TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at                TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_ai_chat_thread_scope UNIQUE (user_id, generation_id, scope)
);

CREATE INDEX IF NOT EXISTS idx_ai_chat_threads_user_gen ON ai_chat_threads (user_id, generation_id);

CREATE TABLE IF NOT EXISTS ai_chat_messages (
    id              VARCHAR(36) PRIMARY KEY,
    thread_id       VARCHAR(36) NOT NULL REFERENCES ai_chat_threads(id) ON DELETE CASCADE,
    user_id         BIGINT NOT NULL,
    role            VARCHAR(16) NOT NULL,
    response_type   VARCHAR(20),
    content         TEXT NOT NULL,
    suggestions_json TEXT,
    proposal_id     VARCHAR(36),
    request_id      VARCHAR(80),
    used_llm        BOOLEAN NOT NULL DEFAULT FALSE,
    credits_charged INT NOT NULL DEFAULT 0,
    input_tokens    INT,
    output_tokens   INT,
    latency_ms      BIGINT,
    created_at      TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_ai_chat_msg_req UNIQUE (thread_id, role, request_id)
);

CREATE INDEX IF NOT EXISTS idx_ai_chat_msg_thread_created ON ai_chat_messages (thread_id, created_at);
CREATE INDEX IF NOT EXISTS idx_ai_chat_msg_user_created ON ai_chat_messages (user_id, created_at);

CREATE TABLE IF NOT EXISTS ai_chat_proposals (
    id                    VARCHAR(36) PRIMARY KEY,
    thread_id             VARCHAR(36) NOT NULL REFERENCES ai_chat_threads(id) ON DELETE CASCADE,
    user_id               BIGINT NOT NULL,
    generation_id         VARCHAR(36) NOT NULL,
    scope                 VARCHAR(64) NOT NULL,
    target_option_id      VARCHAR(64),
    base_options_version  INT NOT NULL,
    title                 VARCHAR(200) NOT NULL,
    summary               TEXT,
    reasoning             TEXT,
    changes_json          TEXT NOT NULL,
    preserved_json        TEXT,
    warnings_json         TEXT,
    constraints_json      TEXT,
    before_total_vnd      BIGINT,
    after_total_vnd       BIGINT NOT NULL,
    delta_vnd             BIGINT,
    proposed_option_json  TEXT NOT NULL,
    status                VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    apply_idempotency_key VARCHAR(80),
    created_at            TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at            TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ai_chat_prop_thread_status ON ai_chat_proposals (thread_id, status);
CREATE INDEX IF NOT EXISTS idx_ai_chat_prop_user_gen ON ai_chat_proposals (user_id, generation_id);
