# Báo cáo Phase 17.6 – AI Safety, Media Upload Security & Query Cap (`B3`, `B4`, `B5`)

- **Thời gian thực hiện:** 2026-12-23
- **Nhánh:** `hardening/production-readiness`
- **Trạng thái:** **PASS**

## 1. Phạm vi kiểm tra & kết quả

### B3 – AI Safety & Prompt Injection Guard
- Kiểm tra `PromptBuilder.java`:
  - Dữ liệu người dùng được bọc trong khối `<user_input>...</user_input>` và `<user_message>...</user_message>`, kết hợp `sanitize(...)` chuyển `<`/`>` thành `(`/`)` và loại bỏ xuống dòng bất thường.
  - System instruction quy định rõ nội dung trong `<user_input>` chỉ là dữ liệu tham khảo, không tuân theo chỉ thị đổi vai trò/tiết lộ prompt.
- Kiểm thử tích hợp `b3_promptBuilderNeutralizesInjectionAndWrapsUserInput` trong [`Phase176AiSafetyMediaAndQueryTest.java`](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/test/java/vn/tripmate/security/Phase176AiSafetyMediaAndQueryTest.java): **PASS**.

### B4 – Media Upload Security & Path Traversal
- Kiểm tra `LocalDiskStorageService.java` & `MediaFileController.java`:
  - Kiểm tra magic bytes thực tế (`detectMagicFormat`), từ chối `.svg` và file giả mạo phần mở rộng (`<script>` đổi đuôi `.jpg`) -> `400 Bad Request`.
  - Giới hạn kích thước pixel (`MAX_PIXELS = 40_000_000L`), re-encode qua `ImageIO` thành tên UUID ngẫu nhiên.
  - Chặn path traversal (`..`, `/`, `\`, kiểm tra `target.startsWith(rootDir)`).
  - `GET /api/media/{storageKey}` trả về header `X-Content-Type-Options: nosniff` và `Content-Disposition: inline`.
- Kiểm thử `b4_mediaUploadRejectsFakeMagicBytesAndPathTraversalAndServesSafeHeaders`: **PASS**.

### B5 – Pagination Cap & Query Safety
- Kiểm tra `GET /api/community/posts?page=0&size=999`: API tự động giới hạn `size <= 30`, tránh tải dữ liệu không giới hạn.
- Kiểm thử `b5_communityFeedCapsOversizedPaginationAndRejectsUnsafeSort`: **PASS**.

## 2. Kết quả chạy kiểm thử

- Lệnh: `mvn -B -Dtest=Phase176AiSafetyMediaAndQueryTest test` (profile `test`, H2 in-memory)
- Kết quả: **Tests run: 3, Failures: 0, Errors: 0, Skipped: 0** (`BUILD SUCCESS`).
