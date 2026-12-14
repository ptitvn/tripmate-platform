-- Phase 05: Personal Travel Preferences, Credit Transaction Ledger, Token Usage Logs & AI Feedback (non-destructive)

ALTER TABLE ai_user_quotas ADD COLUMN IF NOT EXISTS reserved_credits INT NOT NULL DEFAULT 0;
ALTER TABLE ai_user_quotas ADD COLUMN IF NOT EXISTS plan_code VARCHAR(30) NOT NULL DEFAULT 'FREE';
ALTER TABLE ai_user_quotas ADD COLUMN IF NOT EXISTS version_number BIGINT NOT NULL DEFAULT 0;

ALTER TABLE ai_option_generations ADD COLUMN IF NOT EXISTS deleted_by_user BOOLEAN NOT NULL DEFAULT FALSE;

CREATE TABLE IF NOT EXISTS user_travel_preferences (
    user_id BIGINT PRIMARY KEY REFERENCES app_users(id) ON DELETE CASCADE,
    use_in_planner BOOLEAN NOT NULL DEFAULT TRUE,
    travel_style VARCHAR(80),
    personality_style VARCHAR(60),
    interests_json TEXT,
    pace VARCHAR(40),
    crowd_preference VARCHAR(60),
    transport_modes_json TEXT,
    accommodation_types_json TEXT,
    favorite_foods VARCHAR(250),
    vegetarian BOOLEAN NOT NULL DEFAULT FALSE,
    dietary_restrictions VARCHAR(250),
    mobility_needs VARCHAR(250),
    usual_budget_vnd BIGINT NOT NULL DEFAULT 0,
    favorite_activities VARCHAR(300),
    avoid_activities VARCHAR(300),
    favorite_destinations VARCHAR(250),
    extra_notes VARCHAR(400),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS ai_credit_transactions (
    id VARCHAR(36) PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    request_id VARCHAR(80),
    transaction_type VARCHAR(30) NOT NULL,
    amount INT NOT NULL,
    balance_before INT NOT NULL,
    balance_after INT NOT NULL,
    description VARCHAR(300),
    reference_id VARCHAR(80),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_ai_credit_tx_user ON ai_credit_transactions(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS ai_usage_logs (
    id VARCHAR(36) PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    request_id VARCHAR(80),
    operation_type VARCHAR(40) NOT NULL,
    provider VARCHAR(40) NOT NULL,
    model VARCHAR(80) NOT NULL,
    prompt_version VARCHAR(50),
    input_tokens INT,
    output_tokens INT,
    cached_tokens INT,
    total_tokens INT,
    estimated_cost_usd DECIMAL(12, 6),
    currency VARCHAR(10) NOT NULL DEFAULT 'USD',
    duration_ms BIGINT,
    status VARCHAR(30) NOT NULL,
    error_category VARCHAR(80),
    credit_consumed INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_ai_usage_user ON ai_usage_logs(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_usage_status ON ai_usage_logs(status, created_at DESC);

CREATE TABLE IF NOT EXISTS ai_feedbacks (
    id VARCHAR(36) PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    generation_id VARCHAR(36),
    itinerary_id VARCHAR(36),
    feedback_type VARCHAR(30) NOT NULL,
    rating INT,
    reason VARCHAR(120),
    comment VARCHAR(500),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_ai_feedback_user ON ai_feedbacks(user_id, created_at DESC);
