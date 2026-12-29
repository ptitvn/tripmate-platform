# TripMate AI — Xác minh Cơ sở dữ liệu PostgreSQL 17 & Flyway (Phase 18)

- **Ngày kiểm tra:** 2026-12-29
- **Môi trường:** Docker container `tripmate-postgres-1` (`PostgreSQL 17.12`, cổng `127.0.0.1:5432`)
- **Database kiểm tra:** `tripmate` (KHÔNG thực hiện clean, drop hay reset dữ liệu thật)

## 1. Lịch sử Flyway (`flyway_schema_history`)
Toàn bộ **25 migration** từ `V1` đến `V25` đều có `success = t`:
- `V1` `init week01 foundation schema`
- `V2`–`V6` `ai phase01..phase05`
- `V7`–`V9` `phase06a..phase06c`
- `V10`–`V11` `admin audit/config`, `payment sandbox orders`
- `V12`–`V15` `real destination images`, `user profile/settings`, `analytics`, `oauth & password reset`
- `V16`–`V20` `ai chat/conversations/proposals/persistence`, `admin media management`
- `V21`–`V24` `security hardening`, `community moderation`, `report reason 1000`, `complete notifications`
- `V25` `fix trip member linking and invitations`

Khi backend khởi động lại (`Spring Boot 4.1.2`, profile `postgres`):
`Current version of schema "public": 25` — `Schema "public" is up to date. No migration necessary.` (Không chạy trùng migration).

## 2. Ràng buộc toàn vẹn (`information_schema.table_constraints`)
- **Tổng số bảng:** `57`
- **PRIMARY KEY:** `57`
- **FOREIGN KEY:** `50`
- **UNIQUE:** `28`
- **CHECK:** `523`

## 3. Dữ liệu thực tế hiện có (trích mẫu)
- `destinations`: `35` (tất cả `ACTIVE`, bao gồm Hồ Hoàn Kiếm, Văn Miếu, Hồ Xuân Hương, Hồ Tuyền Lâm, Đồi chè Cầu Đất, Bãi biển Mỹ Khê, Chùa Thiên Mụ...)
- `destination_categories`: `14` · `destination_images`: `42`
- `app_users`: `38` · `user_oauth_identities`: `2`
- `trips`: `14` · `trip_members`: `21` · `trip_activities`: `12` · `trip_budgets`: `13`
- `finance_expenses`: `4` · `finance_expense_splits`: `8` · `finance_settlements`: `4`
- `ai_option_generations`: `11` · `ai_itineraries`: `2` · `ai_assistant_conversations`: `17` · `ai_assistant_messages`: `56` · `ai_credit_transactions`: `42`
- `notifications`: `14` · `community_posts`: `1` · `community_post_reports`: `1` · `payment_orders`: `3` · `admin_audit_logs`: `41`

## 4. Hạn chế chưa xác minh
- Chưa chạy lại bộ migration `V1`→`V25` từ đầu trên một container PostgreSQL 17 hoàn toàn trống (mới xác minh trạng thái `public` đã ở `V25` và khởi động lại backend idempotent; toàn bộ 155+ test backend đã chạy `V1`→`V25` sạch từ đầu trên H2).
