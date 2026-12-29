# PHASE 17.1D – QUẢN LÝ ĐỊA ĐIỂM VÀ DANH MỤC

- **Ngày thực hiện:** 2026-12-23
- **Nhánh hiện tại:** `hardening/production-readiness` (chưa commit / chưa push / chưa deploy theo quy định)
- **Môi trường xác minh:** Spring Boot 4.1.2 (Java 21 target / JDK 23 runtime) + PostgreSQL 17.12 (`tripmate-postgres-1`, Flyway `v22`) + Next.js 16.5.1 (App Router, thuần React JSX — **0 file `.ts`/`.tsx`**)

---

## 1. Kiểm tra hiện trạng ban đầu (Audit trước khi sửa)

- **Cấu trúc Phase 17.1B & 17.1C:** Các module đã tách (`AdminSystemHealth`, `AdminAuditLog`, `AdminUserManagement`, `AdminCreditManagement`, `AdminCommunityModeration`) hoạt động độc lập, không bị gộp trùng tab. Không chỉnh sửa lan sang các module này.
- **Backend đã có trên HEAD:** `AdminManagementController` và `AdminManagementService` đã có sẵn `GET /api/admin/destinations`, `POST /api/admin/destinations`, `PATCH /api/admin/destinations/{destinationId}`, `PATCH /api/admin/destinations/{destinationId}/status`, `PATCH /api/admin/destinations/{destinationId}/verification`, `GET /api/admin/categories`, `POST /api/admin/categories`, `PATCH /api/admin/categories/{categoryId}`.
- **Các điểm còn thiếu / lỗi được phát hiện khi kiểm tra code:**
  1. `frontend/src/services/admin.service.js` thiếu `updateDestination`, `deleteDestination`, `createCategory`, `updateCategory`, `listDestinationsPage`.
  2. `frontend/src/app/admin/page.jsx` chỉ có form thêm nhanh 4 trường và bảng đọc 5 cột; chưa có form sửa nạp đủ dữ liệu cũ, chưa có tab quản lý Danh mục, chưa có thao tác Xem / Ẩn / Hiện / Xác minh / Xóa / Quản lý ảnh, chưa lưu bộ lọc/trang lên URL.
  3. `AdminManagementService.updateCategory` chỉ sửa `destination_categories.name` mà **không đồng bộ `destinations.category`**, gây đứt liên kết dạng chuỗi khi đổi tên danh mục, và chưa kiểm tra trùng tên khi sửa.
  4. `DestinationService.listCategories()` (`/api/destination-categories`) chưa đọc `destination_categories.active` và `display_order`.
  5. Chưa có API xóa cứng có kiểm tra ràng buộc sử dụng (`DELETE /api/admin/destinations/{destinationId}`), chưa có phân trang phía server (`GET /api/admin/destinations/page`) và chưa có kiểm tra cặp tọa độ (`latitude`/`longitude`) hoặc khoảng chi phí (`min <= max`).
  6. `/admin/images` chưa hỗ trợ lọc trực tiếp theo `destinationId` và chưa có đường quay lại giữ nguyên bộ lọc của `/admin?tab=destinations`.

---

## 2. Thay đổi theo từng file

### Backend (Java 21 / Spring Boot 4)
1. [Phase07aAdminDtos.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/admin/dto/Phase07aAdminDtos.java)
   - Bổ sung `AdminDestinationStatsDto` và `AdminDestinationPageDto` phục vụ phân trang phía server + thống kê 6 chỉ số.
2. [DestinationRepository.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/destination/repository/DestinationRepository.java)
   - Bổ sung `JpaSpecificationExecutor<Destination>`, `findAllByCategoryIgnoreCase`, `existsByNameIgnoreCaseAndProvinceIgnoreCase`, `countByStatus`, `countByVerificationStatus`.
3. [FavoriteRepository.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/favorite/FavoriteRepository.java), [TripRepository.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/trip/TripRepository.java), [ActivityRepository.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/itinerary/ActivityRepository.java), [AiItineraryRepository.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/ai/repository/AiItineraryRepository.java), [CommunityPostRepository.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/community/repository/CommunityPostRepository.java)
   - Bổ sung kiểm tra tham chiếu đầy đủ trước khi cho phép xóa cứng địa điểm: `Favorite` (`placeSlug`), `DestinationImage` (mọi ảnh kể cả lưu trữ), `DestinationImageHistory`, `Trip` (`destination`), `TripActivity` (`place`), `AiItinerary` (`destination`) và `CommunityPost` (`destination`, `itinerarySnapshotJson`). Nếu có tham chiếu, trả `HTTP 409 DESTINATION_IN_USE` và hướng dẫn chuyển sang `HIDDEN` hoặc `ARCHIVED`.
4. [DestinationService.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/destination/service/DestinationService.java)
   - Cập nhật `listCategories()` đọc từ `DestinationCategoryRepository.findAllByOrderByDisplayOrderAscIdAsc()`, chỉ trả về các danh mục đang `active = true` theo đúng `displayOrder`, nhưng **không làm mất hoặc ẩn địa điểm cũ** khi một danh mục bị ẩn.
5. [AdminManagementService.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/admin/service/AdminManagementService.java) & [AdminManagementController.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/admin/AdminManagementController.java)
   - Giữ nguyên `GET /api/admin/destinations` để tương thích client cũ; bổ sung `GET /api/admin/destinations/page` phân trang & lọc phía server (`q` có dấu/không dấu, `province`, `category`, `status`, `verificationStatus`, `sort`).
   - Hoàn thiện `createDestination` & `updateDestination`: kiểm tra đủ cặp tọa độ `[-90, 90]` / `[-180, 180]`, khoảng chi phí `max >= min`, URL hợp lệ, danh mục tồn tại, chống trùng tên + tỉnh (`409`), **giữ nguyên `slug`** khi sửa tên để không hỏng link đã chia sẻ, bảo toàn trường ảnh/nguồn không sửa và ghi `AdminAuditLog`.
   - Bổ sung `DELETE /api/admin/destinations/{destinationId}`: chặn `409 DESTINATION_IN_USE` nếu địa điểm đã có lượt yêu thích hoặc ảnh đang hoạt động; chỉ cho xóa cứng khi chưa dùng và ghi `AdminAuditLog`.
   - Hoàn thiện `createCategory` & `updateCategory`: chặn trùng tên (`409 CATEGORY_EXISTS`); khi đổi tên danh mục thì **cập nhật nguyên tử** `destinations.category` + `search_normalized` cho toàn bộ địa điểm liên quan trong cùng transaction và ghi chi tiết vào `AdminAuditLog`.
6. [AdminDestinationImageController.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/admin/AdminDestinationImageController.java)
   - Bổ sung `@RequestParam(required = false) Long destinationId` cho `GET /api/admin/destinations/images/overview` (giữ overload 9 tham số cũ để không phá `Phase171MediaManagementTest`).

### Frontend (React JSX — không TSX)
7. [admin.service.js](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/services/admin.service.js)
   - Bổ sung `listDestinationsPage`, `updateDestination`, `deleteDestination`, `createCategory`, `updateCategory`.
8. [AdminDestinationsManager.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/admin/AdminDestinationsManager.jsx)
   - Module riêng cho `/admin?tab=destinations` với 2 sub-tab **Địa điểm** và **Danh mục**, đồng bộ toàn bộ `subtab`, `q`, `province`, `category`, `status`, `verificationStatus`, `sort`, `page` lên URL.
   - Dùng chung form Modal thêm/sửa địa điểm nạp đủ trường cũ, khóa `slug` khi sửa, validate tọa độ/chi phí/URL, chống bấm lưu 2 lần (`savingDest`).
   - Hỗ trợ đầy đủ thao tác: Xem (`/explore/{slug}`), Sửa, Ẩn/Hiện (`ACTIVE` / `HIDDEN`), Xác minh (`VERIFIED` / `CURATED_REFERENCE` / `UNVERIFIED`), Xóa (kèm cảnh báo khi đang được sử dụng) và **Quản lý ảnh** (`/admin/images?destinationId={id}&returnTo={url}` — tái sử dụng `/admin/images`, không tạo công cụ upload thứ hai).
   - Tab **Danh mục**: thêm, sửa, thứ tự hiển thị, bật/tắt `active`, hiển thị số địa điểm liên kết và cảnh báo đồng bộ tự động khi đổi tên.
9. [page.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/app/admin/page.jsx)
   - Gắn `<AdminDestinationsManager />` cho `tab === 'destinations'` và gỡ bỏ form/bảng đơn giản cũ bị dư thừa.
10. [page.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/app/admin/images/page.jsx)
    - Đọc `destinationId` và `returnTo` từ `useSearchParams()` (bọc `<Suspense>`), lọc thẳng theo `destinationId` và kiểm tra chặt chẽ `returnTo` qua hàm [sanitizeAdminReturnTo](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/lib/admin-navigation.js#L134-L162) (chỉ cho phép đường dẫn nội bộ `/admin`, `/admin/images`, `/admin/analytics`, chặn open-redirect `//`, `https://`, `\`, `/admin-fake`) trước khi hiển thị nút **Quay lại Quản lý địa điểm** giữ nguyên bộ lọc trước đó.

### Migration & Cấu hình
- **Database Migration:** **Không cần thêm migration mới** vì bảng `destinations` (`V7`), `destination_categories` (`V10`), `destination_images` (`V12`/`V20`) và `admin_audit_logs` (`V10`) trên PostgreSQL 17.12 (Flyway `v22`) đã có đủ cột và ràng buộc cần thiết. Không sửa bất kỳ file `V1–V22` nào.
- **Cấu hình `.env` / `.env.example`:** Không thêm biến môi trường mới và giữ nguyên tuyệt đối `.env` thật.

### Quyết định thiết kế & Phương án thay thế
- **Quyết định đồng bộ danh mục nguyên tử:** Bảng `destinations` liên kết danh mục bằng cột chuỗi `category` (chưa dùng khóa ngoại `category_id`). Thay vì thêm cột FK mới gây rủi ro tương thích cho các API Explore/AI Grounding cũ, chọn phương án **đồng bộ nguyên tử `destinations.category` + `search_normalized` trong `@Transactional` của `updateCategory`** và đọc danh sách lọc công khai từ `destination_categories` theo `displayOrder`. An toàn, giữ 100% tương thích API/AI hiện tại.

---

## 3. Kết quả kiểm thử thực tế

| Hạng mục kiểm thử | Lệnh thực chạy | Exit code | Kết quả |
|---|---|---|---|
| **Backend Full Suite** (`mvn -B clean test`) | `mvn.cmd -B clean test` | `0` | **PASS** — `Tests run: 106, Failures: 0, Errors: 0, Skipped: 0` (bao gồm `Phase171dDestinationsAndCategoriesTest` mới kiểm thử trọn vòng đời danh mục, địa điểm, tọa độ, chi phí, giữ slug, tìm kiếm không dấu, ẩn/khôi phục, bảo vệ xóa cứng kể cả khi gắn với `Trip`/`TripActivity`, RBAC `403`, CSRF `403` và `AdminAuditLog`) |
| **Frontend Unit & Boundary Tests** | `npm test` | `0` | **PASS** — `tests 17, pass 17, fail 0` (bao gồm `destinations-categories.test.mjs` và kiểm thử `sanitizeAdminReturnTo`) |
| **Frontend Route Integrity** | `npm run check:routes` | `0` | **PASS** — `216 màn hình · 333 file JSX · 841 liên kết nội bộ tĩnh đã kiểm tra · 0 lỗi` |
| **Frontend ESLint** | `npm run lint` | `0` | **PASS** — `0 errors, 229 warnings` (0 lỗi/cảnh báo mới) |
| **Frontend Production Build** | `npm run build` | `0` | **PASS** — `Compiled successfully in 8.6s · Generating static pages (51/51)` |
| **TS/TSX Guard** | `Get-ChildItem frontend\src -Include *.ts,*.tsx` | `0` | **PASS** — `0` file `.ts`/`.tsx` |
| **Live PostgreSQL 17 & Proxy Check** | `GET /api/health`, `/api/destination-categories`, `/api/admin/destinations/page` (unauth), `/admin?tab=destinations`, `/admin/images?destinationId=1` | `0` | **PASS** — Health `UP / PostgreSQL`; `/api/destination-categories` trả `14` danh mục; `/api/admin/destinations/page` chưa đăng nhập trả `HTTP 401`; `/admin?tab=destinations` & `/admin/images?destinationId=1` trả `HTTP 200` |
| **Browser E2E (Playwright + Chrome Headless)** | `node scratch/e2e-171d.mjs` | `0` | **PASS** — Đăng nhập Admin qua `/login`, tạo danh mục & địa điểm, sửa mô tả (giữ slug), sang `/admin/images` và quay lại giữ nguyên từ khóa lọc, đổi tên danh mục đồng bộ sang địa điểm, kiểm tra `/explore` & `/explore/{slug}`, F5, Back/Forward, ẩn/khôi phục, responsive `1440px` / `768px` / `390px` (đã dọn sạch dữ liệu thử E2E khỏi PostgreSQL). |

---

## 4. Bằng chứng ảnh chụp & Ghi nhận bổ sung

- **Ảnh chụp E2E thực tế (Playwright + Chrome Headless):**
  - [phase17-1d-destinations-1440.png](file:///C:/Users/LE%20DONG/.gemini/antigravity/brain/0afdd045-6797-44da-b400-dd202baa2c9a/phase17-1d-destinations-1440.png)
  - [phase17-1d-categories-1440.png](file:///C:/Users/LE%20DONG/.gemini/antigravity/brain/0afdd045-6797-44da-b400-dd202baa2c9a/phase17-1d-categories-1440.png)
  - [phase17-1d-images-return-1440.png](file:///C:/Users/LE%20DONG/.gemini/antigravity/brain/0afdd045-6797-44da-b400-dd202baa2c9a/phase17-1d-images-return-1440.png)
  - [phase17-1d-explore-1440.png](file:///C:/Users/LE%20DONG/.gemini/antigravity/brain/0afdd045-6797-44da-b400-dd202baa2c9a/phase17-1d-explore-1440.png)
  - [phase17-1d-detail-1440.png](file:///C:/Users/LE%20DONG/.gemini/antigravity/brain/0afdd045-6797-44da-b400-dd202baa2c9a/phase17-1d-detail-1440.png)
  - [phase17-1d-destinations-768.png](file:///C:/Users/LE%20DONG/.gemini/antigravity/brain/0afdd045-6797-44da-b400-dd202baa2c9a/phase17-1d-destinations-768.png)
  - [phase17-1d-destinations-390.png](file:///C:/Users/LE%20DONG/.gemini/antigravity/brain/0afdd045-6797-44da-b400-dd202baa2c9a/phase17-1d-destinations-390.png)
- **Ghi nhận ngoài phạm vi 17.1D phát hiện khi chạy E2E trên PostgreSQL thật:** Khi tài khoản mới tạo bằng SQL chưa có bản ghi `ai_user_quotas`, widget `GlobalAiAssistant` gọi API đọc quota nhưng `AiUsageService.getQuotaStatus` / `getWallet` nằm trong ngữ cảnh `readOnly = true` khiến PostgreSQL báo `cannot execute INSERT in a read-only transaction`. Cần lưu ý kiểm tra khi triển khai Phase 17.1E hoặc tách `REQUIRES_NEW` cho khởi tạo ví quota.
