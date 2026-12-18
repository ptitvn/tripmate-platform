-- =====================================================================
-- V18: Phase 12 AI Agent Action Proposals & Execution History
-- Compatible with PostgreSQL 17 and H2 PostgreSQL compatibility mode
-- =====================================================================

CREATE TABLE IF NOT EXISTS ai_action_proposals (
    id                   VARCHAR(36) PRIMARY KEY,
    user_id              BIGINT NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    conversation_id      VARCHAR(36) NOT NULL REFERENCES ai_assistant_conversations(id) ON DELETE CASCADE,
    trip_id              BIGINT NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
    action_type          VARCHAR(40) NOT NULL,
    title                VARCHAR(200) NOT NULL,
    summary              TEXT,
    payload_json         TEXT NOT NULL,
    warnings_json        TEXT,
    source_version       INT NOT NULL DEFAULT 1,
    status               VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    idempotency_key      VARCHAR(80),
    executed_result_json TEXT,
    created_at           TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at           TIMESTAMP WITH TIME ZONE NOT NULL,
    executed_at          TIMESTAMP WITH TIME ZONE,
    updated_at           TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ai_action_prop_conv_status
    ON ai_action_proposals (user_id, conversation_id, status);
CREATE INDEX IF NOT EXISTS idx_ai_action_prop_trip
    ON ai_action_proposals (trip_id, status);
CREATE INDEX IF NOT EXISTS idx_ai_action_prop_idem
    ON ai_action_proposals (user_id, idempotency_key);
