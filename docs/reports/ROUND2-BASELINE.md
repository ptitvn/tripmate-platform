# TripMate AI — Round 2 Baseline

- **Ngày thực hiện:** 2026-12-29
- **Nhánh:** `fix/reliability-round2` (tạo từ `main` @ `e805d58`)
- **Migration mới nhất:** `V25__fix_trip_member_linking_and_invitations.sql` (tiếp theo: `V26`)
- **`.gitignore`:** `docs/` đang bị ignore bởi Git (vẫn tạo đầy đủ file báo cáo cục bộ và tóm tắt trong phản hồi cuối).

## 1. Backend Baseline (`cd backend && mvn -B clean test`)

- **Kết quả:** `BUILD SUCCESS` (exit code 0)
- **Thời gian:** `03:15 min`
- **Tổng hợp Surefire:** `Tests run: 136, Failures: 0, Errors: 0, Skipped: 0`
- **Ghi chú:** Compile `260` source files và `47` test files.

## 2. Frontend Baseline (`cd frontend && npm ci && npm run check:routes && npm run lint && npm test && npm run build`)

- **Kết quả:** exit code 0
- **`npm ci`:** `added 450 packages, and audited 451 packages in 42s`, `found 0 vulnerabilities`
- **`npm run check:routes`:** `216 màn hình · 343 file JSX · 846 liên kết nội bộ tĩnh đã kiểm tra · 0 lỗi`
- **`npm run lint`:** `✖ 229 problems (0 errors, 229 warnings)`
- **`npm test`:** `tests 35, pass 35, fail 0, cancelled 0, skipped 0` (`duration_ms 184.2654`)
- **`npm run build`:** `Compiled successfully in 3.0s`, `Generating static pages using 11 workers (51/51) in 694ms`
