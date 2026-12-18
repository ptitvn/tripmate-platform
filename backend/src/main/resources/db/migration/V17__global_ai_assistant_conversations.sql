-- =====================================================================
-- V17: Phase 10 Global AI Assistant Conversations & Messages
-- Compatible with PostgreSQL 17 and H2 PostgreSQL compatibility mode
-- =====================================================================

CREATE TABLE IF NOT EXISTS ai_assistant_conversations (
    id              VARCHAR(36) PRIMARY KEY,
    user_id         BIGINT NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    scope_type      VARCHAR(24) NOT NULL DEFAULT 'GENERAL',
    scope_id        VARCHAR(64),
    title           VARCHAR(180) NOT NULL,
    summary_text    TEXT,
    constraints_json TEXT,
    last_page_path  VARCHAR(160),
    deleted_by_user BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ai_asst_conv_user_updated
    ON ai_assistant_conversations (user_id, deleted_by_user, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_asst_conv_user_scope
    ON ai_assistant_conversations (user_id, scope_type, scope_id);

CREATE TABLE IF NOT EXISTS ai_assistant_messages (
    id              VARCHAR(36) PRIMARY KEY,
    conversation_id VARCHAR(36) NOT NULL REFERENCES ai_assistant_conversations(id) ON DELETE CASCADE,
    user_id         BIGINT NOT NULL,
    role            VARCHAR(16) NOT NULL,
    source_type     VARCHAR(24),
    content         TEXT NOT NULL,
    suggestions_json TEXT,
    nav_actions_json TEXT,
    request_id      VARCHAR(80),
    used_llm        BOOLEAN NOT NULL DEFAULT FALSE,
    credits_charged INT NOT NULL DEFAULT 0,
    input_tokens    INT,
    output_tokens   INT,
    latency_ms      BIGINT,
    created_at      TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_ai_asst_msg_req UNIQUE (conversation_id, role, request_id)
);

CREATE INDEX IF NOT EXISTS idx_ai_asst_msg_conv_created
    ON ai_assistant_messages (conversation_id, created_at);
CREATE INDEX IF NOT EXISTS idx_ai_asst_msg_user_llm
    ON ai_assistant_messages (user_id, used_llm, created_at);
