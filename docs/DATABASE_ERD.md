# Thiết kế Cơ sở dữ liệu & ERD Tổng quan — TripMate AI

Tài liệu đặc tả thiết kế cơ sở dữ liệu quan hệ (**PostgreSQL 17**) dựa trên **SRS v1.0** và lộ trình **15 tuần** của nền tảng **TripMate AI**.

> [!IMPORTANT]
> **Nguyên tắc triển khai theo giai đoạn (Phased Schema Evolution):**
> - **Tuần 1 (Đã triển khai thực tế qua Flyway `V1__init_week01_foundation_schema.sql`):** Thiết lập cơ chế kết nối PostgreSQL, HikariCP, Flyway Migration (`flyway_schema_history`) và nhóm bảng nền tảng hiện có (`app_users`, `trips`, `trip_stays`, `favorites`, `trip_members`, `trip_activities`, `trip_expenses`, `trip_expense_participants`, `trip_checklist_items`) với cơ chế idempotent bảo toàn 100% dữ liệu người dùng.
> - **Tuần 2 – Tuần 15 (Thiết kế tổng quan):** Mở rộng tuần tự qua các bản migration `V2__...` đến `V15__...` cho 13 nhóm nghiệp vụ hoàn chỉnh bên dưới.

---

## 1. Sơ đồ ERD Tổng quan (13 Nhóm Nghiệp vụ)

```mermaid
erDiagram
    ROLES ||--o{ USER_ROLES : grants
    APP_USERS ||--o{ USER_ROLES : has
    APP_USERS ||--o{ PASSWORD_RESET_TOKENS : requests
    APP_USERS ||--o{ NOTIFICATIONS : receives
    APP_USERS ||--o{ FAVORITES : bookmarks
    APP_USERS ||--o{ TRIPS : owns
    APP_USERS ||--o{ AI_TRAVEL_PLANS : generates
    APP_USERS ||--o{ COMMUNITY_POSTS : publishes
    APP_USERS ||--o{ REVIEWS : writes
    APP_USERS ||--o{ PAYMENT_ORDERS : places

    PROVINCES ||--o{ DESTINATIONS : contains
    CATEGORIES ||--o{ DESTINATIONS : classifies
    DESTINATIONS ||--o{ ACCOMMODATIONS : hosts
    DESTINATIONS ||--o{ FAVORITES : target
    DESTINATIONS ||--o{ REVIEWS : rated_by

    TRIPS ||--o{ TRIP_MEMBERS : includes
    TRIPS ||--o{ TRIP_STAYS : books_redirect
    TRIPS ||--o{ ITINERARY_DAYS : schedules
    ITINERARY_DAYS ||--o{ TRIP_ACTIVITIES : contains
    TRIPS ||--o{ TRIP_BUDGETS : allocates
    TRIPS ||--o{ TRIP_EXPENSES : logs
    TRIP_EXPENSES ||--o{ EXPENSE_SHARES : splits
    TRIPS ||--o{ SETTLEMENTS : settles
    TRIPS ||--o{ TRIP_CHECKLIST_ITEMS : prepares
    TRIPS ||--o{ AI_TRAVEL_PLANS : drafts
    TRIPS ||--o| COMMUNITY_POSTS : shared_as

    ACCOMMODATIONS ||--o{ BOOKING_REDIRECTS : tracks
    APP_USERS ||--o{ BOOKING_REDIRECTS : clicks

    COMMUNITY_POSTS ||--o{ POST_COMMENTS : has
    SUBSCRIPTION_PLANS ||--o{ PAYMENT_ORDERS : defines
```

---

## 2. Chi tiết 13 Nhóm Nghiệp vụ, Khóa, Kiểu dữ liệu & Ràng buộc

### 2.1. User và Role (Tuần 1–3, Tuần 14)
- **`app_users`**:
  - **PK:** `id` (`BIGINT IDENTITY`)
  - **Cột chính:** `email` (`VARCHAR(160) NOT NULL`), `name` (`VARCHAR(80) NOT NULL`), `password_hash` (`VARCHAR(100) NOT NULL`), `role` (`VARCHAR(20) NOT NULL DEFAULT 'USER'`), `status` (`VARCHAR(20) DEFAULT 'ACTIVE'`), `avatar_url` (`VARCHAR(500)`), `created_at` (`TIMESTAMPTZ`), `updated_at` (`TIMESTAMPTZ`).
  - **Unique Constraint:** `uk_user_email (email)`.
  - **Index:** `idx_users_status (status)`.
- **`roles` & `user_roles` (Mở rộng RBAC Tuần 14):** Quản lý phân quyền `GUEST`, `USER`, `ADMIN`.
- **`password_reset_tokens` (Tuần 3):** `id` (PK), `user_id` (FK → `app_users.id`), `token_hash` (`VARCHAR(128) UNIQUE`), `expires_at` (`TIMESTAMPTZ`), `used_at` (`TIMESTAMPTZ`).

### 2.2. Destination (Tuần 5–6, Tuần 14)
- **`provinces`**: `id` (PK), `code` (`VARCHAR(32) UNIQUE`), `name` (`VARCHAR(100)`), `region` (`VARCHAR(30)`).
- **`categories`**: `id` (PK), `slug` (`VARCHAR(60) UNIQUE`), `name` (`VARCHAR(80)`).
- **`destinations`**:
  - **PK:** `id` (`BIGINT IDENTITY`)
  - **FK:** `province_id` → `provinces(id)`, `category_id` → `categories(id)`
  - **Cột chính:** `slug` (`VARCHAR(100) NOT NULL`), `name` (`VARCHAR(160) NOT NULL`), `summary` (`TEXT`), `latitude` (`NUMERIC(9,6)`), `longitude` (`NUMERIC(9,6)`), `ticket_price_vnd` (`BIGINT`), `opening_hours` (`VARCHAR(160)`), `image_url` (`VARCHAR(500)`), `source_url` (`VARCHAR(500)`), `license_note` (`VARCHAR(255)`), `verified_at` (`DATE`).
  - **Unique Constraint:** `uk_destination_slug (slug)`.
  - **Index:** `idx_destination_province_cat (province_id, category_id)`.
- **`favorites`**:
  - **PK:** `id` (`BIGINT IDENTITY`), `owner_id` (FK logic → `app_users.id`), `place_slug` (`VARCHAR(80)`).
  - **Unique Constraint:** `uk_favorite_owner_slug (owner_id, place_slug)`.

### 2.3. Accommodation & 2.4. Booking / Redirect Tracking (Tuần 4–5, Tuần 7)
> Theo SRS v1.0 mục 1.2 & BR-04: TripMate không bán phòng trực tiếp; hệ thống quản lý danh mục tham chiếu, log chuyển hướng đối tác (`Booking.com`, `Agoda`, `Traveloka`) và ghi chú lưu trú tự khai (`trip_stays`).
- **`accommodations`**: `id` (PK), `destination_id` (FK → `destinations.id`), `name` (`VARCHAR(160)`), `address` (`VARCHAR(255)`), `latitude`, `longitude`, `reference_provider` (`VARCHAR(30)`).
- **`booking_redirects`**: `id` (PK), `user_id` (FK nullable → `app_users.id`), `trip_id` (FK nullable → `trips.id`), `provider` (`VARCHAR(20)`), `destination_query` (`VARCHAR(160)`), `check_in` (`DATE`), `check_out` (`DATE`), `adults` (`INT`), `rooms` (`INT`), `target_url` (`TEXT`), `clicked_at` (`TIMESTAMPTZ`).
- **`trip_stays`** *(Đã có trong V1)*:
  - **PK:** `id` (`BIGINT IDENTITY`), **FK:** `trip_id` → `trips(id) ON DELETE CASCADE`.
  - **Cột chính:** `name` (`VARCHAR(160)`), `address` (`VARCHAR(200)`), `check_in` (`DATE`), `check_out` (`DATE`), `provider` (`VARCHAR(20)`), `status` (`VARCHAR(20)`: `PLANNED` | `USER_BOOKED`), `cost_vnd` (`BIGINT >= 0`).
  - **Check Constraint:** `chk_stay_dates (check_out > check_in)`.
  - **Index:** `idx_stay_trip (trip_id)`.

### 2.5. Trip và Trip Member (Tuần 1, Tuần 4, Tuần 7)
- **`trips`** *(Đã có trong V1)*:
  - **PK:** `id` (`BIGINT IDENTITY`), **FK:** `owner_id` → `app_users(id)`.
  - **Cột chính:** `title` (`VARCHAR(120)`), `destination` (`VARCHAR(120)`), `start_date` (`DATE`), `end_date` (`DATE`), `budget_vnd` (`BIGINT >= 0`).
  - **Check Constraint:** `chk_trip_dates (end_date >= start_date)`.
  - **Index:** `idx_trip_owner (owner_id)`.
- **`trip_members`** *(Đã có trong V1, mở rộng quyền Tuần 7)*:
  - **PK:** `id` (`BIGINT IDENTITY`), **FK:** `trip_id` → `trips(id) ON DELETE CASCADE`, `user_id` (nullable FK → `app_users.id`), `name` (`VARCHAR(60)`), `member_role` (`OWNER` | `EDITOR` | `VIEWER`).
  - **Index:** `idx_member_trip (trip_id)`.
- **`trip_invitations` (Tuần 7):** `id` (PK), `trip_id` (FK), `token_hash` (`VARCHAR(128) UNIQUE`), `invited_role` (`VARCHAR(20)`), `expires_at` (`TIMESTAMPTZ`), `revoked_at` (`TIMESTAMPTZ`).

### 2.6. Itinerary và Itinerary Item (Tuần 1, Tuần 7)
- **`itinerary_days` (Tuần 7):** `id` (PK), `trip_id` (FK → `trips.id`), `day_number` (`INT`), `travel_date` (`DATE`), `summary` (`VARCHAR(200)`), `UNIQUE (trip_id, travel_date)`.
- **`trip_activities`** *(Đã có trong V1)*:
  - **PK:** `id` (`BIGINT IDENTITY`), **FK:** `trip_id` → `trips(id) ON DELETE CASCADE`.
  - **Cột chính:** `activity_date` (`DATE`), `start_time` (`VARCHAR(5)`), `title` (`VARCHAR(120)`), `place` (`VARCHAR(150)`), `note` (`VARCHAR(500)`), mở rộng `sort_order` (`INT`), `destination_id` (nullable FK), `stay_id` (nullable FK).
  - **Index:** `idx_activity_trip (trip_id)`.

### 2.7. Budget, Expense & Settlement (Tuần 1, Tuần 8–9)
> Theo quy tắc nghiệp vụ **BR-01**: Toàn bộ số tiền lưu bằng **số nguyên VND (`BIGINT`)**, tuyệt đối không dùng `FLOAT`/`DOUBLE` tránh sai số làm tròn.
- **`trip_budgets` (Tuần 8):** Phân bổ hạn mức theo hạng mục (`TRANSPORT`, `STAY`, `FOOD`, `TICKET`, `OTHER`), `UNIQUE (trip_id, category)`.
- **`trip_expenses`** *(Đã có trong V1)*:
  - **PK:** `id` (`BIGINT IDENTITY`), **FK:** `trip_id` → `trips(id)`, `payer_member_id` → `trip_members(id)`.
  - **Cột chính:** `title` (`VARCHAR(120)`), `amount_vnd` (`BIGINT > 0`), mở rộng `category` (`VARCHAR(30)`), `spent_date` (`DATE`), `stay_id` (nullable FK tránh tính trùng tiền phòng theo BR-06).
  - **Index:** `idx_expense_trip (trip_id)`.
- **`trip_expense_participants` / `expense_shares`** *(Đã có trong V1, mở rộng chia tùy chỉnh Tuần 9)*: Lưu thành viên tham gia và `share_amount_vnd` (`BIGINT`), đảm bảo `SUM(share_amount_vnd) = expense.amount_vnd`.
- **`settlements` (Tuần 9):** `id` (PK), `trip_id` (FK), `from_member_id` (FK), `to_member_id` (FK), `amount_vnd` (`BIGINT > 0`), `status` (`PENDING` | `PAID`), `paid_at` (`TIMESTAMPTZ`).

### 2.8. Checklist (Tuần 1, Tuần 10)
- **`trip_checklist_items`** *(Đã có trong V1)*:
  - **PK:** `id` (`BIGINT IDENTITY`), **FK:** `trip_id` → `trips(id) ON DELETE CASCADE`.
  - **Cột chính:** `title` (`VARCHAR(120)`), `done` (`BOOLEAN DEFAULT FALSE`), mở rộng `category_group` (`VARCHAR(60)`), `assignee_member_id` (nullable FK), `sort_order` (`INT`).
  - **Index:** `idx_checklist_trip (trip_id)`.

### 2.9. AI Travel Plan & Quota (Tuần 11)
- **`ai_travel_plans`**:
  - **PK:** `id` (`BIGINT IDENTITY`), **FK:** `user_id` → `app_users(id)`, `trip_id` (nullable FK → `trips.id`).
  - **Cột chính:** `destination` (`VARCHAR(160)`), `preferences_prompt` (`VARCHAR(500)`), `budget_vnd` (`BIGINT`), `model_name` (`VARCHAR(60)`), `draft_json` (`JSONB`), `prompt_tokens` (`INT`), `completion_tokens` (`INT`), `status` (`DRAFT` | `APPLIED` | `FAILED`), `created_at` (`TIMESTAMPTZ`).
  - **Index:** `idx_ai_plan_user_created (user_id, created_at DESC)`.

### 2.10. Community Post & 2.11. Comment và Review (Tuần 12)
- **`community_posts`**: `id` (PK), `author_id` (FK → `app_users.id`), `source_trip_id` (nullable FK → `trips.id`), `slug` (`VARCHAR(140) UNIQUE`), `title` (`VARCHAR(160)`), `public_snapshot_json` (`JSONB` đã lọc dữ liệu nhạy cảm theo FR-12.01), `visibility` (`PUBLIC` | `HIDDEN`), `published_at` (`TIMESTAMPTZ`).
- **`post_comments`**: `id` (PK), `post_id` (FK → `community_posts.id`), `author_id` (FK → `app_users.id`), `content` (`VARCHAR(1000)`), `created_at` (`TIMESTAMPTZ`).
- **`reviews`**: `id` (PK), `destination_id` (FK → `destinations.id`), `user_id` (FK → `app_users.id`), `rating` (`SMALLINT CHECK (rating BETWEEN 1 AND 5)`), `comment` (`VARCHAR(1000)`), `UNIQUE (destination_id, user_id)`.
- **`content_reports` (Tuần 12 & 14):** `id` (PK), `reporter_id` (FK), `target_type` (`POST` | `REVIEW` | `COMMENT`), `target_id` (`BIGINT`), `reason` (`VARCHAR(300)`), `status` (`OPEN` | `RESOLVED` | `REJECTED`).

### 2.12. Notification (Tuần 7, Tuần 12)
- **`notifications`**:
  - **PK:** `id` (`BIGINT IDENTITY`), **FK:** `user_id` → `app_users(id) ON DELETE CASCADE`.
  - **Cột chính:** `type` (`VARCHAR(40)`), `title` (`VARCHAR(160)`), `body` (`VARCHAR(500)`), `action_url` (`VARCHAR(255)`), `is_read` (`BOOLEAN DEFAULT FALSE`), `created_at` (`TIMESTAMPTZ`).
  - **Index:** `idx_notification_user_unread (user_id, is_read, created_at DESC)`.

### 2.13. Payment & Subscription Sandbox (Tuần 13)
- **`subscription_plans`**: `id` (PK), `code` (`VARCHAR(30) UNIQUE`: `FREE`, `TRIP_PASS`, `PREMIUM`), `name` (`VARCHAR(80)`), `price_vnd` (`BIGINT`), `ai_quota_grant` (`INT`).
- **`payment_orders`**:
  - **PK:** `id` (`BIGINT IDENTITY`), **FK:** `user_id` → `app_users(id)`, `plan_id` → `subscription_plans(id)`, `trip_id` (nullable FK → `trips.id`).
  - **Cột chính:** `order_code` (`VARCHAR(40) UNIQUE`), `amount_vnd` (`BIGINT`), `provider` (`VIETQR_SANDBOX` | `PAYOS_SANDBOX`), `status` (`PENDING` | `PAID` | `EXPIRED` | `FAILED`), `idempotency_key` (`VARCHAR(80) UNIQUE`), `paid_at` (`TIMESTAMPTZ`).
  - **Index:** `idx_payment_user_status (user_id, status)`.
