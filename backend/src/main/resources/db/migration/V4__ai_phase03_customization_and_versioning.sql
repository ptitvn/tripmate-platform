-- Phase 03: AI Itinerary Optimization, Smart Customization, Proposals & Versioning (non-destructive)

ALTER TABLE ai_itineraries ADD COLUMN IF NOT EXISTS version_number INT NOT NULL DEFAULT 1;

CREATE TABLE IF NOT EXISTS ai_itinerary_versions (
    id VARCHAR(36) PRIMARY KEY,
    itinerary_id VARCHAR(36) NOT NULL REFERENCES ai_itineraries(id) ON DELETE CASCADE,
    user_id BIGINT NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    version_number INT NOT NULL,
    change_type VARCHAR(40) NOT NULL,
    change_summary VARCHAR(300),
    ai_generated BOOLEAN NOT NULL DEFAULT FALSE,
    payload_json TEXT NOT NULL,
    warnings_json TEXT,
    estimated_total_cost_vnd BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_ai_itin_ver_num UNIQUE (itinerary_id, version_number)
);

CREATE INDEX IF NOT EXISTS idx_ai_itin_ver_lookup ON ai_itinerary_versions(itinerary_id, version_number DESC);

CREATE TABLE IF NOT EXISTS ai_itinerary_proposals (
    id VARCHAR(36) PRIMARY KEY,
    itinerary_id VARCHAR(36) NOT NULL REFERENCES ai_itineraries(id) ON DELETE CASCADE,
    user_id BIGINT NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    proposal_type VARCHAR(40) NOT NULL,
    target_day_number INT,
    target_activity_id VARCHAR(64),
    base_version INT NOT NULL,
    idempotency_key VARCHAR(80),
    user_instruction TEXT,
    proposal_json TEXT,
    status VARCHAR(30) NOT NULL,
    provider VARCHAR(40) NOT NULL,
    model VARCHAR(80) NOT NULL,
    prompt_version VARCHAR(50) NOT NULL,
    input_tokens INT,
    output_tokens INT,
    latency_ms BIGINT,
    credit_cost INT NOT NULL DEFAULT 1,
    error_code VARCHAR(80),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    applied_at TIMESTAMP WITH TIME ZONE,
    CONSTRAINT uk_ai_prop_user_idem UNIQUE (user_id, idempotency_key)
);

CREATE INDEX IF NOT EXISTS idx_ai_prop_itin ON ai_itinerary_proposals(user_id, itinerary_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_prop_created_status ON ai_itinerary_proposals(created_at, status);
