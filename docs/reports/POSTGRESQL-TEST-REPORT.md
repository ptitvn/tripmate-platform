# BÁO CÁO KIỂM THỬ POSTGRESQL 17 & BACKUP/RESTORE — TRIPMATE AI (Phase 08: T103/T107/T108)

> **Ngày kiểm thử:** 2026-12-14  
> **Môi trường thực tế:** Docker Engine `29.10.1` · Container `tripmate-postgres-1` (`postgres:17-alpine`, PostgreSQL `17.12`, `healthy`)  
> **Trạng thái:** **`PASS`** (Flyway `V1`→`V10`, Hibernate `ddl-auto: validate`, `compose.prod.yml config`, `pg_dump` Backup & `psql` Restore).

## 1. Xác minh Docker Compose & PostgreSQL 17
- `docker info`: `Docker Server: 29.10.1`
- `docker compose -f compose.prod.yml config -q`: **Exit code `0` (PASS)**
- `docker compose ps`: `tripmate-postgres-1` (`postgres:17-alpine`, `Up (healthy)`, `127.0.0.1:5432->5432/tcp`)

## 2. Kiểm thử Flyway Migration `V1` → `V10` & Hibernate `validate` trên PostgreSQL 17 thật
Chạy trên database kiểm thử độc lập `tripmate_pg_verify` (không ảnh hưởng database `tripmate` của người dùng) với `SPRING_PROFILES_ACTIVE=prod` (`spring.jpa.hibernate.ddl-auto=validate`):
- **Backend khởi động:** `PG_BACKEND_READY=True` (`/api/health` → `200`, `/api/destinations?size=5` → `200`).
- **Bảng `flyway_schema_history` trên PostgreSQL 17:**

| Version | Description | Success |
|---:|---|---|
| 1 | `init week01 foundation schema` | `t` (PASS) |
| 2 | `ai phase01 auth and options` | `t` (PASS) |
| 3 | `ai phase02 detailed itineraries` | `t` (PASS) |
| 4 | `ai phase03 customization and versioning` | `t` (PASS) |
| 5 | `ai phase04 trip management and collaboration` | `t` (PASS) |
| 6 | `ai phase05 preferences ledger feedback` | `t` (PASS) |
| 7 | `phase06a destinations and accommodations` | `t` (PASS) |
| 8 | `phase06b finance and settlements` | `t` (PASS) |
| 9 | `phase06c utilities notifications community` | `t` (PASS) |
| 10 | `phase07a admin audit and config` | `t` (PASS) |

## 3. Kiểm thử Backup & Restore thực tế (`T108`)
- **Backup (`pg_dump --no-owner --no-privileges`):** Tạo thành công `backups/verify/tripmate_pg_verify.sql` dung lượng **`108,562` bytes**.
- **Restore (`psql -v ON_ERROR_STOP=1`):** Khôi phục sang database độc lập `tripmate_restore_verify` → **`RESTORE_EXIT=0`**.
- **Xác minh dữ liệu sau Restore:**
  - `flyway_migrations`: **`10`**
  - `destinations`: **`35`**
  - `destination_categories`: **`14`**
- Sau khi kiểm thử, cả 2 database tạm (`tripmate_pg_verify`, `tripmate_restore_verify`) đã được dọn sạch; database `tripmate` của người dùng được bảo toàn nguyên vẹn.
