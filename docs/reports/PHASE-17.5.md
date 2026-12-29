# Báo cáo Phase 17.5 – Authorization (IDOR/RBAC) & Credit/Finance Integrity (`B1`, `B2`)

- **Thời gian thực hiện:** 2026-12-23
- **Nhánh:** `hardening/production-readiness`
- **Trạng thái:** **PASS**

## 1. Phạm vi kiểm tra & kết quả

### B1 – IDOR / RBAC & Quyền thành viên chuyến đi
- Kiểm toán `docs/reports/AUTHZ-AUDIT.md` và kiểm thử tích hợp trong [`Phase175AuthzAndCreditIntegrityTest.java`](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/test/java/vn/tripmate/security/Phase175AuthzAndCreditIntegrityTest.java):
  - **Guest (chưa đăng nhập):** truy cập `/api/trips/{id}`, `/api/admin/overview` bị từ chối (`401`/`403`).
  - **Outsider (người dùng khác không thuộc chuyến đi):** đọc/ghi tài nguyên chuyến đi bị chặn (`403`/`404`).
  - **Viewer:** được phép xem chi tiết chuyến đi (`200`), bị chặn ghi checklist (`403`/`404`).
  - **Editor:** được phép thêm checklist (`200`/`201`), bị chặn xóa chuyến đi (`403`/`404`).
  - **Revoked collaborator:** sau khi xóa quyền thành viên, truy cập lại chuyến đi bị chặn (`403`/`404`).
  - **Non-admin trên `/api/admin/**`:** bị chặn (`403`).

### B2 – Tính đúng đắn AI Credit, Idempotency & Chia tiền nhóm
- Kiểm thử trong `b2_concurrentCreditDeductionIdempotentAdminAdjustmentAndZeroSumSplit`:
  - **Concurrency / Pessimistic Locking:** cấp 1 Credit, bắn 5 request trừ Credit đồng thời (`ExecutorService` + `CountDownLatch`) -> chỉ 1 request thành công (`200`), 4 request còn lại bị từ chối (`402`/`409`/`400`), số dư cuối cùng `>= 0` (không âm).
  - **Admin Credit Idempotency:** gửi trùng `idempotencyKey` khi điều chỉnh Credit -> chỉ cộng 1 lần duy nhất (`200` + không nhân đôi giao dịch).
  - **Zero-sum Settlement (`SettlementCalculator`):** kiểm tra chia tiền nhóm đảm bảo tổng số dư ròng (`totalNet`) bằng `0`.

## 2. Kết quả chạy kiểm thử

- Lệnh: `mvn -B -Dtest=Phase175AuthzAndCreditIntegrityTest test` (profile `test`, H2 in-memory tương thích PostgreSQL)
- Kết quả: **Tests run: 2, Failures: 0, Errors: 0, Skipped: 0** (`BUILD SUCCESS`).
