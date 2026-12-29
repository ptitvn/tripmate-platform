# Phase 17.1H – Báo cáo Nghiệm thu Cuối cùng (`PHASE-17.1H-NOTIFICATION-FINAL.md`)

**Trạng thái:** **PASS**  
**Ngày nghiệm thu:** 2026-12-23  
**Nhánh:** `hardening/production-readiness`

---

## 1. Tóm tắt Kết quả
Phase 17.1H đã hoàn thiện hệ thống thông báo toàn diện cho TripMate AI từ tầng Database (`V24`), Backend Event-Driven + SSE + Scheduler + Admin Campaigns, tới Frontend Context + Bell Popover + Notification Center + Settings + Admin Management, không sử dụng dữ liệu mock và không tạo hệ thống thông báo trùng lặp.

## 2. Các vấn đề phát hiện và khắc phục trong quá trình kiểm thử
1. **Race condition `ai_user_quotas_pkey` trên `/api/dashboard/summary` cho user mới:**
   - **Nguyên nhân:** Hai request đồng thời vào `AiUsageService.getOrCreateQuota` cùng chạy trong transaction chính gây vi phạm khóa chính và làm abort PostgreSQL transaction (`25P02`).
   - **Khắc phục:** Chạy `createWalletWithGrant` trong `requiresNewTx` (`PROPAGATION_REQUIRES_NEW`) với fallback an toàn cho `@Transactional` test chưa commit `app_users`. Đã xác minh lại bằng `mvn -B clean test` (**124/124 PASS**) và Playwright E2E trên PostgreSQL 17 (**0 HTTP 500**).
2. **Lỗi `HttpMessageNotWritableException` khi ngắt kết nối SSE `/api/notifications/stream`:**
   - **Nguyên nhân:** `GlobalExceptionHandler.handleUnexpected` bắt `AsyncRequestTimeoutException` / `AsyncRequestNotUsableException` và cố ghi JSON vào response `text/event-stream`.
   - **Khắc phục:** Bổ sung `@ExceptionHandler({AsyncRequestTimeoutException.class, AsyncRequestNotUsableException.class})` trả về `void`.

## 3. Bằng chứng Nghiệm thu
- Audit: [PHASE-17.1H-NOTIFICATION-AUDIT.md](file:///d:/Pictures/Downloads/TripMate-source/TripMate/docs/reports/PHASE-17.1H-NOTIFICATION-AUDIT.md)
- Implementation: [PHASE-17.1H-NOTIFICATION-IMPLEMENTATION.md](file:///d:/Pictures/Downloads/TripMate-source/TripMate/docs/reports/PHASE-17.1H-NOTIFICATION-IMPLEMENTATION.md)
- E2E & Verification: [PHASE-17.1H-NOTIFICATION-E2E.md](file:///d:/Pictures/Downloads/TripMate-source/TripMate/docs/reports/PHASE-17.1H-NOTIFICATION-E2E.md)
- Backend `mvn -B clean test`: **124/124 PASS** (`0` fail, `0` error, `0` skipped).
- Frontend `npm test`: **30/30 PASS**; `check:routes`: **0 lỗi** (`216` màn hình, `339` file JSX, `844` liên kết); `lint`: **0 errors**; `build`: **51/51**; Playwright E2E: **PASS**.
