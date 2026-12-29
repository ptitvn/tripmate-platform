# TripMate AI — VPS Deployment Runbook (Chuẩn bị Triển khai)

> Tài liệu hướng dẫn triển khai TripMate AI lên VPS Linux (Ubuntu 22.04/24.04) bằng Docker Compose + Nginx. **Chỉ dùng để tham khảo khi triển khai thực tế; chưa thực hiện deploy live.**

## 1. Yêu cầu hạ tầng
- VPS Ubuntu 22.04/24.04 (tối thiểu 2 vCPU, 4 GB RAM, 40 GB SSD).
- Docker Engine + Docker Compose v2 (`docker compose version`).
- Tên miền trỏ bản ghi `A` về IP VPS và chứng chỉ TLS (Let's Encrypt / Certbot hoặc Cloudflare Origin).

## 2. Chuẩn bị biến môi trường (`.env.prod`)
1. Sao chép từ `.env.example` sang `.env.prod` trên VPS (tuyệt đối không commit lên Git).
2. Thiết lập bắt buộc:
   - `DB_PASSWORD`: mật khẩu PostgreSQL mạnh (ngẫu nhiên >= 24 ký tự).
   - `CORS_ALLOWED_ORIGINS`: domain chính thức (`https://tripmate.example.com`).
   - `SESSION_COOKIE_SECURE=true`
   - `AI_PROVIDER=gemini`, `AI_MODEL=gemini-3.5-flash-lite`, `AI_API_KEY=...`
   - `GOOGLE_OAUTH_ENABLED`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` (nếu bật Google Login trên domain).
   - `MAIL_ENABLED=true`, `SPRING_MAIL_HOST`, `SPRING_MAIL_PORT`, `SPRING_MAIL_USERNAME`, `SPRING_MAIL_PASSWORD`, `AUTH_DEBUG_TOKEN_LOG_ENABLED=false`.

## 3. Khởi chạy & Kiểm tra sức khỏe
```bash
docker compose -f compose.prod.yml --env-file .env.prod up -d --build
docker compose -f compose.prod.yml ps
curl -fsS http://127.0.0.1/api/health/readiness
```

## 4. Sao lưu & Phục hồi (PostgreSQL 17)
- Sao lưu định kỳ qua cron:
  ```bash
  BACKUP_DIR=/var/backups/tripmate RETENTION_DAYS=7 ./deploy/scripts/backup-postgres.sh
  ```
- Diễn tập phục hồi trên database tạm trước khi chạm dữ liệu thật:
  ```bash
  TARGET_DB=tripmate_restore_test ./deploy/scripts/restore-postgres.sh /var/backups/tripmate/tripmate_xxx.sql.gz
  ```

## 5. Rollback nhanh
- Giữ tag image trước khi cập nhật, hoặc checkout commit ổn định trước đó và chạy `docker compose -f compose.prod.yml --env-file .env.prod up -d`.
- Nếu có migration Flyway mới, luôn khôi phục từ bản dump trước migration nếu cần quay lui schema.
