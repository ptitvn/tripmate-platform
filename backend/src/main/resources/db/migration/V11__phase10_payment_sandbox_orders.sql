-- Phase 10 (T128-T129): Credit Packages & Sandbox Payment Orders

CREATE TABLE IF NOT EXISTS credit_packages (
    code VARCHAR(40) PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    credits INTEGER NOT NULL,
    price_vnd BIGINT NOT NULL,
    description VARCHAR(500),
    target_audience VARCHAR(250),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS payment_orders (
    id VARCHAR(36) PRIMARY KEY,
    order_code VARCHAR(50) NOT NULL UNIQUE,
    user_id BIGINT NOT NULL REFERENCES app_users(id),
    package_code VARCHAR(40) NOT NULL REFERENCES credit_packages(code),
    package_name VARCHAR(120) NOT NULL,
    credits INTEGER NOT NULL,
    amount_vnd BIGINT NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'VND',
    provider VARCHAR(40) NOT NULL DEFAULT 'SANDBOX_TEST',
    payment_method VARCHAR(40) NOT NULL DEFAULT 'SANDBOX_QR',
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    sandbox_mode BOOLEAN NOT NULL DEFAULT TRUE,
    idempotency_key VARCHAR(120),
    signature_hash VARCHAR(128) NOT NULL,
    credit_transaction_id VARCHAR(36),
    failure_reason VARCHAR(300),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    paid_at TIMESTAMP WITH TIME ZONE,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_payment_orders_user_created ON payment_orders(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_payment_orders_status ON payment_orders(status);
CREATE INDEX IF NOT EXISTS idx_payment_orders_idemp ON payment_orders(user_id, idempotency_key);

INSERT INTO credit_packages (code, name, credits, price_vnd, description, target_audience, active, sort_order)
SELECT 'PACK_SMALL', 'Gói Nhỏ', 15, 19000, 'Phù hợp 1–2 chuyến đi ngắn (khoảng 5 lịch trình cơ bản).', 'Cá nhân hoặc cặp đôi đi cuối tuần', TRUE, 1
WHERE NOT EXISTS (SELECT 1 FROM credit_packages WHERE code = 'PACK_SMALL');

INSERT INTO credit_packages (code, name, credits, price_vnd, description, target_audience, active, sort_order)
SELECT 'PACK_STANDARD', 'Gói Chuẩn', 40, 39000, 'Phổ biến nhất — tiết kiệm 23%/Credit (khoảng 13 lịch trình cơ bản).', 'Người đi du lịch thường xuyên', TRUE, 2
WHERE NOT EXISTS (SELECT 1 FROM credit_packages WHERE code = 'PACK_STANDARD');

INSERT INTO credit_packages (code, name, credits, price_vnd, description, target_audience, active, sort_order)
SELECT 'PACK_GROUP', 'Gói Nhóm', 100, 79000, 'Tiết kiệm nhất — chỉ 790đ/Credit (khoảng 33 lịch trình cơ bản).', 'Nhóm bạn, gia đình lớn hoặc tổ chức nhiều chuyến đi', TRUE, 3
WHERE NOT EXISTS (SELECT 1 FROM credit_packages WHERE code = 'PACK_GROUP');
