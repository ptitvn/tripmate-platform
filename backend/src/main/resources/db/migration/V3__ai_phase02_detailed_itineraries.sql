-- Phase 02: Detailed Personalized Itinerary Generation (non-destructive)
-- Lưu lịch trình chi tiết từng ngày sinh từ một phương án AI đã chọn ở Phase 01

CREATE TABLE IF NOT EXISTS ai_itineraries (
    id VARCHAR(36) PRIMARY KEY,
    generation_id VARCHAR(36) NOT NULL REFERENCES ai_option_generations(id) ON DELETE CASCADE,
    selected_option_id VARCHAR(64) NOT NULL,
    user_id BIGINT NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    idempotency_key VARCHAR(80),
    title VARCHAR(200) NOT NULL,
    description TEXT,
    departure_location VARCHAR(120),
    destination VARCHAR(160) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    duration_days INT NOT NULL,
    traveler_count INT NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'VND',
    requested_budget_vnd BIGINT NOT NULL DEFAULT 0,
    estimated_total_cost_vnd BIGINT NOT NULL DEFAULT 0,
    estimated_cost_per_person_vnd BIGINT NOT NULL DEFAULT 0,
    option_estimated_cost_vnd BIGINT NOT NULL DEFAULT 0,
    budget_difference_vnd BIGINT NOT NULL DEFAULT 0,
    pace VARCHAR(40),
    travel_style VARCHAR(120),
    status VARCHAR(30) NOT NULL,
    prompt_version VARCHAR(50) NOT NULL,
    provider VARCHAR(40) NOT NULL,
    model VARCHAR(80) NOT NULL,
    itinerary_payload_json TEXT,
    warnings_json TEXT,
    input_tokens INT,
    output_tokens INT,
    latency_ms BIGINT,
    credit_cost INT NOT NULL DEFAULT 2,
    error_code VARCHAR(80),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_ai_itin_user_idem UNIQUE (user_id, idempotency_key)
);

CREATE INDEX IF NOT EXISTS idx_ai_itin_user_created ON ai_itineraries(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_itin_gen_option ON ai_itineraries(user_id, generation_id, selected_option_id);
CREATE INDEX IF NOT EXISTS idx_ai_itin_created_status ON ai_itineraries(created_at, status);
