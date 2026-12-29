# Báo cáo Phase 17.8 – DevOps, Observability, Backup/Restore & Supply Chain (`D1`–`D6`)

- **Thời gian thực hiện:** 2026-12-23
- **Nhánh:** `hardening/production-readiness`
- **Trạng thái:** **PASS**

## 1. Kết quả kiểm tra từng hạng mục

### D1 – Sentry Scrub PII & Request Correlation (`X-Request-Id`)
- `frontend/src/lib/monitoring.js`: `scrubPii` ẩn toàn bộ các khóa nhạy cảm (`password`, `token`, `secret`, `cookie`, `authorization`, `apiKey`, `csrf`, `email`) theo đệ quy; `reportClientError` không gửi ra ngoài khi `NEXT_PUBLIC_SENTRY_DSN` trống. Đã kiểm chứng qua `frontend/tests/monitoring.test.mjs` (`24/24 PASS`).
- `RequestCorrelationFilter`: kiểm chứng qua [`Phase178DevOpsObservabilityTest.java`](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/test/java/vn/tripmate/security/Phase178DevOpsObservabilityTest.java) — echo chính xác `X-Request-Id` truyền vào và tự sinh UUID nếu thiếu.

### D2 – Health Probes & Actuator Restriction
- `/api/health/liveness` và `/api/health/readiness` trả về `200 OK`.
- `/actuator/env` bị chặn (`401`/`403`/`404`).

### D3 – PostgreSQL 17 Backup & Restore Rehearsal
- Kiểm tra trực tiếp trên container `tripmate-postgres-1` (PostgreSQL 17) với database tạm `tripmate_backup_rehearsal`:
  - `pg_dump -U tripmate -d tripmate --no-owner --no-privileges` -> restore bằng `psql -v ON_ERROR_STOP=1` -> truy vấn kiểm tra `app_users` (`21` dòng) -> xóa database tạm `tripmate_backup_rehearsal` và tệp tạm `/tmp/rehearsal.sql`.
  - Database thật `tripmate` và Docker volume được giữ nguyên vẹn.

### D4 – Docker & Nginx Hardening
- Xác nhận `compose.prod.yml` chạy Postgres `postgres:17-alpine` nội bộ (`tripmate_internal`), healthcheck `pg_isready`, log rotation (`10m` x `5`), `AI_MODEL` mặc định `gemini-3.5-flash-lite`.

### D5 – Supply Chain (`npm audit`)
- Chạy `npm audit --audit-level=high` trong `frontend/`: **`found 0 vulnerabilities`** (exit code `0`).

### D6 – AI Model Alignment
- Xác nhận cấu hình mặc định trong `compose.prod.yml` và `docs/DEPLOYMENT.md` đồng bộ sử dụng `gemini-3.5-flash-lite`.

## 2. Kết quả chạy kiểm thử

- Backend: `mvn -B -Dtest=Phase178DevOpsObservabilityTest test` -> **Tests run: 1, Failures: 0, Errors: 0, Skipped: 0**
- Frontend: `npm test` -> **24/24 PASS** (`0` failures)
- Security audit: `npm audit --audit-level=high` -> **0 vulnerabilities**
- PG17 Backup/Restore Rehearsal: **PASS**
