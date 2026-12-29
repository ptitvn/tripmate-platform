# TripMate AI — Tiêu chí nghiệm thu nghiệp vụ (Business Acceptance Criteria)

Cập nhật: Phase 18 (2026-12-29) — Chỉ ghi `PASS` khi đã có bằng chứng thực thi thực tế.

| TC ID | Chức năng | Điều kiện đầu vào | Các bước | Kết quả mong đợi | Kết quả thực tế | Trạng thái | Bằng chứng |
| --- | --- | --- | --- | --- | --- | :---: | --- |
| BAC-01 | AI Planner (retry/credit) | User có credit, provider lỗi | Gọi generate với `idempotencyKey`, lỗi, rồi retry | Không mất credit trùng, không `DataIntegrityViolationException` | Khớp | PASS | `G1AiCreditLossTest` (3/3 PASS) |
| BAC-02 | AI Daily Limit đồng thời | User còn 1 lượt/ngày | Gửi 5 request song song | Đúng 1 qua, 4 bị HTTP 429 | Khớp | PASS | `G2AiDailyLimitConcurrencyTest` (1/1 PASS) |
| BAC-03 | Global AI Assistant | Đã đăng nhập | Mở chat trên nhiều route, kiểm tra ngữ cảnh & lịch sử | Không đổi route, không mất vị trí cuộn, có PII scrubber | Unit/route check đạt; chưa E2E click mới | PARTIAL | `frontend/tests/` (35/35), `check:routes` (0 lỗi) |
| BAC-04 | AI Credit & Xác minh email | User chưa xác minh | Gọi xác minh 2 lần cùng token | Lần 1 `200`, lần 2 `400`, chỉ cấp 1 lần `FREE_TRIAL` | Khớp (H2); SMTP thật chưa bật | PARTIAL | `Phase18FinalCompletionTest`, `PaymentSandboxConfigTest` |
| BAC-05 | Ngân sách vs Dự toán AI | AI baseline `4.5M`, budget `5M`, chi `3.2M` | Gọi `getBudgetSummary` | Còn `1.8M`, `64%`, chênh AI `-1.3M` | Khớp | PASS | `Phase18FinalCompletionTest#task17And18` |
| BAC-06 | Ngân sách đặc biệt (0đ, 80%, 100%, 120%) | Trip ngân sách `0đ` và `1M` | Ghi chi phí tăng dần | Không NaN/Infinity; cảnh báo 0đ+chi, 80%, 100%, 120% | Khớp | PASS | `Phase18FinalCompletionTest#task17And18` |
| BAC-07 | Chia tiền & xóa thành viên | A trả `300k` cho A/B/C | Thử xóa B (có chia tiền), xóa D (không liên kết) | Xóa B bị `409 Conflict`, xóa D thành công, tổng số dư `= 0` | Khớp | PASS | `Phase18FinalCompletionTest#task16` |
| BAC-08 | Đối soát công nợ & khóa chi | A/B có settlement `PENDING`/`CONFIRMED` | VIEWER ghi settlement; 2 confirm song song | VIEWER `403 TRIP_EDIT_FORBIDDEN`; 1 confirm qua, 1 bị `409` | Khớp | PASS | `G3G4SettlementGuardsTest`, `G10SettlementAndLeaveMatrixTest` |
| BAC-09 | Mời & liên kết thành viên | Owner mời EDITOR/VIEWER | Accept invite, kiểm tra rời chuyến khi còn nợ | Liên kết `user_id` đúng, không rời được khi còn nợ (`409`) | Khớp | PASS | `LeaveTripBalanceTest`, `V25` trên Postgres 17 |
| BAC-10 | Phân quyền RBAC | Khách / USER / ADMIN | Gọi `/api/community/posts/reports/my`, `/api/trips`, `/api/admin/overview` | Khách `401` (không còn `500`), USER `403` trên Admin | Khớp | PASS | `Phase18FinalCompletionTest#task01` |
| BAC-11 | Chia sẻ chuyến đi công khai | Trip có mô tả, ngân sách, chi phí hoạt động | Gọi `GET /api/public/trips/{token}` | Ẩn `description`, `plannedBudgetVnd`, `currency`, `estimatedCostVnd` | Khớp | PASS | `G8PublicSharePrivacyTest` (1/1 PASS) |
| BAC-12 | Đặt lại mật khẩu | User có 2 token reset liên tiếp | Dùng token cũ rồi token mới rồi dùng lại token mới | Token cũ `400`, token mới `200`, dùng lại `400` | Khớp (H2); SMTP thật chưa bật | PARTIAL | `Phase18FinalCompletionTest#task08` |
| BAC-13 | Nhập chuyến đi JSON/CSV | Tệp mẫu JSON/CSV trên `/app/trips` | Mở modal, xem trước, xác nhận nhập | Validate theo dòng/cột, gọi `POST /api/trips/import` | Frontend build & route check đạt; chưa E2E browser upload | PARTIAL | `TripImportModal.jsx`, `npm run build` (51/51) |
| BAC-14 | Gemini sinh 3 phương án + lịch trình thật | Yêu cầu Đà Lạt 3N2Đ 2 người 5tr | Chạy live với `AI_API_KEY` | Trả 3 phương án khác biệt + lịch trình từng ngày | Chưa chạy live gọi Gemini trong phiên này (tránh tốn quota) | BLOCKED | Cần xác nhận chạy live hoặc kiểm thử thủ công |
