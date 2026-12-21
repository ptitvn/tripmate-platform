# HƯỚNG DẪN TRIỂN KHAI, BACKUP & ROLLBACK — TRIPMATE AI (v1.0.0-mvp)

## 1. Kiến trúc Production định hướng
- **Internet → HTTPS (443) → Nginx Reverse Proxy (`deploy/nginx/tripmate.conf`)**
  - `/` → `frontend:3000` (Next.js standalone production, `ENABLE_DESIGN_PREVIEW=false`)
  - `/api/ai/` → `backend:8080` (`proxy_read_timeout 90s`, `proxy_next_upstream off` để tránh gọi trùng AI)
  - `/api/` → `backend:8080` (Spring Boot `SPRING_PROFILES_ACTIVE=prod`)
- **Internal Docker Network (`tripmate_internal`):** PostgreSQL 17 (`tripmate_pg_data` persistent volume) và Backend **không mở cổng ra Internet**.

## 2. Chuẩn bị Linux VPS (Ubuntu 22.04/24.04)
1. Cài đặt Docker Engine & Docker Compose plugin, tạo user non-root thuộc nhóm `docker`.
2. Cấu hình SSH Key Authentication và Firewall (`ufw`): chỉ mở cổng SSH (theo cấu hình server), `80/tcp`, `443/tcp`. Tuyệt đối không mở cổng `5432` hay `8080`.
3. Tạo file `.env.prod` (chmod `600`, không commit vào Git) với các biến bắt buộc:
   - `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD` (mạnh, ngẫu nhiên)
   - `CORS_ALLOWED_ORIGINS=https://your-domain.com`
   - `SESSION_COOKIE_SECURE=true`
   - `AI_PROVIDER=gemini`, `AI_API_KEY=...`, `AI_MODEL=gemini-3.5-flash-lite`, `AI_ENABLED=true` *(tự xác minh tên model hiện hành trên tài liệu chính thức Google Gemini API trước khi phát hành)*
   - `MAIL_ENABLED=true`, `MAIL_FROM=no-reply@your-domain.com`, SMTP credentials (cần thiết cho xác minh email & đặt lại mật khẩu)
   - `tripmate.payment.sandbox-enabled=false` (giữ `false` trên production)
   - `NEXT_PUBLIC_SENTRY_DSN=` *(tùy chọn — chỉ kích hoạt khi cấu hình Sentry SDK)*
   - `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY=...` (chỉ bật Maps Embed API, giới hạn HTTP Referrer)
   - `ADMIN_BOOTSTRAP_EMAIL=...`, `ADMIN_BOOTSTRAP_PASSWORD=...` (`>= 12` ký tự, chỉ dùng lần đầu khởi tạo Admin)

## 3. Cấu hình Domain & HTTPS (Let's Encrypt)
1. Trỏ DNS `A` (và `AAAA` nếu có IPv6) về IP VPS.
2. Thay `YOUR_DOMAIN` trong `TripMate/deploy/nginx/tripmate.conf` bằng domain thực tế.
3. Cấp chứng chỉ TLS bằng Certbot (`webroot` vào `./deploy/certbot/www`) và thiết lập gia hạn tự động (`certbot renew` cron/systemd timer).

## 4. Triển khai & Kiểm tra Health
```bash
cd TripMate
docker compose -f compose.prod.yml --env-file .env.prod up -d --build
docker compose -f compose.prod.yml ps
curl -fsS https://your-domain.com/api/health
```

## 5. Backup & Restore PostgreSQL
- **Backup tự động (cron hàng ngày, giữ 7 ngày):**
  ```bash
  BACKUP_DIR=/var/backups/tripmate RETENTION_DAYS=7 ./deploy/scripts/backup-postgres.sh
  ```
  > **Lưu ý an toàn:** Nên đồng bộ thư mục `/var/backups/tripmate` sang lưu trữ ngoài VPS (object storage hoặc máy chủ phụ) để bảo vệ trước sự cố mất toàn bộ VPS.
- **Kiểm tra Restore trên Database test riêng biệt (KHÔNG ghi đè production):**
  ```bash
  TARGET_DB=tripmate_restore_test ./deploy/scripts/restore-postgres.sh /var/backups/tripmate/tripmate_tripmate_YYYYMMDDTHHMMSSZ.sql.gz
  ```

## 6. Quy trình Rollback
1. Trước mỗi lần deploy mới, ghi lại Git commit SHA / Image Tag hiện tại và chạy `backup-postgres.sh`.
2. Nếu Health Check hoặc Smoke Test thất bại sau deploy:
   - Dừng bản mới và khởi chạy lại Image Tag ổn định trước đó (`docker compose -f compose.prod.yml up -d`).
   - Lưu ý: Rollback mã ứng dụng **không tự động rollback Flyway migration**. Chỉ khôi phục Database từ bản backup khi có xác nhận và quy trình bảo trì rõ ràng.
