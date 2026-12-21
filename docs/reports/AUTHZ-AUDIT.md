# Authorization & Access Control Audit (`AUTHZ-AUDIT.md`)

Ngày kiểm toán: 2026-12-21 · Nhánh: `hardening/production-readiness`

Toàn bộ 25 controller Spring Boot dưới `backend/src/main/java/vn/tripmate/**` được rà soát theo cấu hình `SecurityConfig.java` (mặc định `anyRequest().authenticated()`, CSRF bật toàn cục, `/api/admin/**` và `/api/v1/admin/**` yêu cầu `ROLE_ADMIN`).

| # | Controller | Phạm vi Endpoint | Cơ chế bảo vệ | Ghi chú kiểm toán |
| --- | --- | --- | --- | --- |
| 1 | `AuthController` | `/api/auth/**` | Public có rate-limit (`RateLimitFilter`), CSRF endpoint `/csrf`, đổi session ID (`changeSessionId`), mật khẩu policy 10–72 ký tự, token reset/verify SHA-256 single-use | ĐÃ KIỂM CHỨNG |
| 2 | `UserProfileController` | `/api/users/me/**` | Authenticated, chỉ thao tác theo `principal.getName()`. Không cho sửa `role`/`credits` | ĐÃ KIỂM CHỨNG |
| 3 | `AdminDestinationImageController` | `/api/admin/destinations/images/**` | `hasRole("ADMIN")` + `requireAdminUser(principal)` + optimistic concurrency + audit log | ĐÃ KIỂM CHỨNG |
| 4 | `AdminManagementController` | `/api/admin/**` | `hasRole("ADMIN")` + audit log cho khóa/mở khóa, cộng/trừ Credit, tạm dừng AI | ĐÃ KIỂM CHỨNG |
| 5 | `AiItineraryCustomizationController` | `/api/ai/**` | Authenticated + kiểm tra quyền sở hữu generation/plan theo `userId` | ĐÃ KIỂM CHỨNG |
| 6 | `AiOptionChatController` | `/api/ai/**` | Authenticated + kiểm tra quyền sở hữu option/session + giới hạn quota | ĐÃ KIỂM CHỨNG |
| 7 | `AiPhase05Controller` | `/api/ai/**` | Authenticated + kiểm tra quyền sở hữu trip/generation | ĐÃ KIỂM CHỨNG |
| 8 | `AiPlannerController` | `/api/ai/**` | Authenticated + `AiUsageService` kiểm tra `email_verified` khi `require-email-verification=true` + atomic Credit ledger | ĐÃ KIỂM CHỨNG |
| 9 | `GlobalAiAssistantController` | `/api/ai/assistant/**` | Public-guide có rate-limit `15/phút/IP`; hội thoại user yêu cầu authenticated + kiểm tra owner + xác nhận action phía server | ĐÃ KIỂM CHỨNG |
| 10 | `AnalyticsController` | `/api/analytics/**` | Public `POST /events` có rate-limit `60/phút/IP`, `@Valid`/`@Size` validation; UTF-8 tiếng Việt đã sửa | ĐÃ KIỂM CHỨNG |
| 11 | `PaymentController` | `/api/billing/**`, `/api/admin/billing/**` | Danh sách gói public/auth; tạo & confirm đơn theo `userId` + HMAC + idempotency + `findByUserIdForUpdate` pessimistic lock; admin routes yêu cầu `ROLE_ADMIN`; `sandbox-enabled` mặc định `false` | ĐÃ KIỂM CHỨNG |
| 12 | `HealthController` | `/api/health`, `/liveness`, `/readiness` | Public probe, không lộ mật khẩu/stacktrace/secret | ĐÃ KIỂM CHỨNG |
| 13 | `HealthV1Controller` | `/api/v1/health` | Public probe tối giản | ĐÃ KIỂM CHỨNG |
| 14 | `CommunityController` | `/api/community/posts/**` | `GET` public chỉ trả bài `PUBLISHED` (bài ẩn chỉ cho tác giả xem); `size` cap = 30; `POST/PATCH/DELETE/save/copy-trip/report` yêu cầu auth + kiểm tra authorId; `POST /report` có rate-limit `10/giờ/IP` | ĐÃ KIỂM CHỨNG |
| 15 | `DestinationController` | `/api/destinations/**` | Public read-only catalog | ĐÃ KIỂM CHỨNG |
| 16 | `PlaceSearchController` | `/api/places/**` | Public/read-only proxy tìm kiếm địa điểm | ĐÃ KIỂM CHỨNG |
| 17 | `FavoriteController` | `/api/favorites/**` | Authenticated, scope theo `ownerId` từ `principal` | ĐÃ KIỂM CHỨNG |
| 18 | `TripFinanceController` | `/api/trips/{tripId}/budget/**`, `/finance/**` | Authenticated + kiểm tra quyền thành viên/owner chuyến đi qua `TripAuthorizationService` | ĐÃ KIỂM CHỨNG |
| 19 | `MediaFileController` | `/api/media/{key}` | Public đọc ảnh UUID bất biến, trả `X-Content-Type-Options: nosniff`, `Cache-Control`, upload được kiểm tra magic-bytes + 40 MP bomb guard ở `LocalDiskStorageService` | ĐÃ KIỂM CHỨNG |
| 20 | `StayController` | `/api/trips/{tripId}/stays/**` | Authenticated + `findOwnedTrip` / `TripAuthorizationService` | ĐÃ KIỂM CHỨNG |
| 21 | `TripAccommodationController` | `/api/trips/{tripId}/accommodations/**` | Authenticated + `TripAuthorizationService` | ĐÃ KIỂM CHỨNG |
| 22 | `TripController` | `/api/trips/**` | Authenticated, mọi endpoint gọi `TripService.findOwnedTrip(owner, id)` (trả 404 thay vì 403 để tránh dò ID) | ĐÃ KIỂM CHỨNG |
| 23 | `TripManagementController` | `/api/trips/{tripId}/**` | Authenticated + `TripAuthorizationService` (role-based collaborator checks) | ĐÃ KIỂM CHỨNG |
| 24 | `NotificationController` | `/api/notifications/**`, `/api/users/me/notification-preferences` | Authenticated, chỉ thao tác bản ghi thuộc `userId` hiện tại | ĐÃ KIỂM CHỨNG |
| 25 | `TripUtilitiesController` | `/api/trips/{tripId}/checklist/**`, `/tasks/**`, `/notes/**`, `/export/preview` | Authenticated + `TripAuthorizationService` | ĐÃ KIỂM CHỨNG |

## Rà soát bảo mật bổ sung (B3–B5)
- **SQL/JPQL Injection (B5):** `0` kết quả `nativeQuery`, `createNativeQuery`, hoặc `JdbcTemplate` trong toàn bộ `backend/src/main/java`.
- **XSS Frontend (B4):** `0` kết quả `dangerouslySetInnerHTML` trong toàn bộ `frontend/src`.
- **Prompt Injection (B3):** `PromptBuilder.java` đã đóng gói đầu vào trong `<user_input>` và chỉ thị mô hình không coi là lệnh hệ thống.
- **Upload (B4):** `LocalDiskStorageService.java` kiểm tra phần mở rộng, MIME, magic bytes, giới hạn 10 MB và giới hạn pixel 40 MP; lưu dưới tên UUID.
- **Pagination (B5):** `CommunityService.listPublishedPosts` giới hạn `size` tối đa `30`.
