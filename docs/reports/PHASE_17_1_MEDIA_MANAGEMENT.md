# TripMate AI — Phase 17.1 Report: Complete Admin Media Management

**Ngày thực hiện:** 2026-12-21  
**Nhánh / Commit gốc:** `main` · `21a3780` (thay đổi Phase 17.1 hiện nằm cục bộ, **chưa commit / chưa push GitHub / chưa deploy VPS**)  
**Mục tiêu:** Sửa triệt để lỗi cập nhật ảnh không hiển thị trên `/admin/images` và trang chi tiết, đồng thời nâng cấp `/admin/images` thành hệ thống quản lý phương tiện hoàn chỉnh (Upload thật, StorageService, thư viện đa ảnh, Lightbox, Audit Log, Flyway V20).

---

## 1. Nguyên nhân lỗi gốc trên commit `21a3780`

1. **`frontend/src/lib/travel-images.js`:** `resolveTravelImage()` kiểm tra `BY_SLUG.has(slug)` từ `destination-images-manifest.json` **trước** `imageUrl` trả về từ Database API → mọi ảnh bìa Admin cập nhật trong PostgreSQL đều bị ảnh tĩnh cục bộ đè lên.
2. **`frontend/src/app/admin/images/page.jsx`:** Render trực tiếp mảng `DESTINATION_IMAGE_MANIFEST` cố định (35 mục) thay vì đọc danh sách động từ PostgreSQL → địa điểm mới (#36+) không bao giờ xuất hiện, và ảnh bìa mới chọn không phản ánh sau F5.
3. **`AdminDestinationImageController.java`:** Thiếu upload `MultipartFile`, thiếu `StorageService` / endpoint phục vụ ảnh, hard-delete không bảo vệ `Destination.coverImageUrl`, chưa có soft-delete/restore/reorder/optimistic locking/pagination.
4. **`WikimediaImageSearchService.java`:** Nuốt ngoại lệ / HTTP 429 / timeout và trả về `List.of()` khiến không phân biệt được “không có kết quả” với “lỗi dịch vụ”.

---

## 2. Danh sách tệp đã tạo / chỉnh sửa

### Database & Config
- [V20__admin_media_management.sql](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/resources/db/migration/V20__admin_media_management.sql) *(mới)* — bổ sung cột metadata lưu trữ, soft-delete, `display_order`, `@Version` cho `destination_images`, backfill 35 dòng hiện có, và tạo bảng `destination_image_history`. Tương thích cả PostgreSQL 17 và H2 `MODE=PostgreSQL`.
- [application.yml](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/resources/application.yml) — cấu hình `spring.servlet.multipart` (`12MB`/`25MB`) và `tripmate.storage.upload-dir` / `max-file-bytes` (`10MB`).
- [compose.yml](file:///d:/Pictures/Downloads/TripMate-source/TripMate/compose.yml), [compose.prod.yml](file:///d:/Pictures/Downloads/TripMate-source/TripMate/compose.prod.yml) — thêm persistent volume `tripmate_uploads:/app/uploads` và `UPLOAD_DIR: /app/uploads` (không mất ảnh khi restart/rebuild container).
- [SecurityConfig.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/config/SecurityConfig.java) — mở `GET /api/media/**` công khai (`permitAll`), giữ nguyên `/api/admin/**` chỉ `ROLE_ADMIN`.

### Backend Java
- [StorageService.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/media/StorageService.java) *(mới)* — interface lưu trữ mở rộng được sang object storage sau này.
- [LocalDiskStorageService.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/media/LocalDiskStorageService.java) *(mới)* — kiểm tra giới hạn 10 MB, MIME & **magic bytes** thực tế (JPG/PNG/WebP), giới hạn 40 MP chống image bomb, chặn path traversal, tên file UUID, mã SHA-256 chống trùng, re-encode xóa EXIF/metadata riêng tư và tự tạo thumbnail (`-thumb`).
- [MediaFileController.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/media/MediaFileController.java) *(mới)* — `GET /api/media/{storageKey}` kèm `X-Content-Type-Options: nosniff` và cache dài hạn immutable.
- [DestinationImage.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/destination/entity/DestinationImage.java), [DestinationImageHistory.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/destination/entity/DestinationImageHistory.java) *(mới)*, [DestinationImageRepository.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/destination/repository/DestinationImageRepository.java), [DestinationImageHistoryRepository.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/destination/repository/DestinationImageHistoryRepository.java) *(mới)*.
- [WikimediaImageSearchService.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/admin/service/WikimediaImageSearchService.java) — trả `SearchResult` phân biệt rõ `OK` / `NO_RESULTS` / `RATE_LIMITED` (429) / `TIMEOUT` (504) / `ERROR` (502), kèm `isAllowedWikimediaUrl`.
- [AdminDestinationImageController.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/admin/AdminDestinationImageController.java) — nâng cấp toàn bộ API quản lý phương tiện (overview phân trang, upload multipart, chọn Wikimedia có kiểm soát xung đột `expectedCoverUrl`, đặt bìa, sửa metadata + `@Version`, kiểm duyệt, sắp xếp thứ tự, xóa mềm bảo vệ cover, khôi phục, lịch sử + Audit Log).
- [Phase06aDtos.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/destination/dto/Phase06aDtos.java), [DestinationService.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/destination/service/DestinationService.java) — bổ sung danh sách `gallery` hoạt động trên `DestinationDetailDto`.
- [Phase171MediaManagementTest.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/test/java/vn/tripmate/admin/Phase171MediaManagementTest.java) *(mới)*.

### Frontend React JSX
- [travel-images.js](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/lib/travel-images.js) — đảo ưu tiên: **Database `imageUrl` hợp lệ đứng số 1**, manifest cục bộ làm fallback; bổ sung nhãn tiếng Việt (`getImageStatusLabel`, `getImageSourceLabel`, `formatFileSize`).
- [TravelImage.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/ui/TravelImage.jsx) — fallback 2 tầng (manifest cục bộ → SVG trung tính) khi ảnh DB gặp lỗi tải.
- [MediaReplaceModal.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/admin/MediaReplaceModal.jsx) *(mới)* — Modal 4 tab (Tải ảnh kéo-thả/cắt/xoay/tỷ lệ 16:9-4:3-1:1/thanh tiến trình XHR/hủy/thử lại/báo trùng SHA-256; Tìm Wikimedia có phân biệt lỗi; Thư viện ảnh toàn hệ thống; Quản lý thư viện địa điểm & lịch sử), so sánh trước–sau trực tiếp.
- [admin/images/page.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/app/admin/images/page.jsx) — thiết kế lại hoàn chỉnh Media Management: 6 KPI thật từ DB + storage, bộ lọc đầy đủ, Grid/List View, phân trang backend, thao tác trực tiếp trên từng thẻ địa điểm, nhãn tiếng Việt (không lộ `IMPORTED_CANDIDATE`).
- [DestinationGalleryLightbox.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/ui/DestinationGalleryLightbox.jsx) *(mới)* & [explore/[slug]/page.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/app/explore/[slug]/page.jsx) — hiển thị thumbnail strip + `Xem tất cả ảnh →` + Lightbox (Prev/Next, bàn phím, vuốt mobile, zoom, ghi nguồn/giấy phép) khi có `> 1` ảnh; giữ nguyên bố cục 1 ảnh gọn đẹp khi chỉ có `1` ảnh.

---

## 3. API đã triển khai (`/api/admin/destinations/images` & `/api/media`)

| Method | Endpoint | Chức năng |
| --- | --- | --- |
| `GET` | `/api/media/{storageKey}` | Phục vụ ảnh upload công khai (`nosniff`, cache 30 ngày) |
| `GET` | `/api/admin/destinations/images/overview` | Thống kê thật + danh sách địa điểm phân trang & lọc đa tiêu chí |
| `GET` | `/api/admin/destinations/images/destination/{id}` | Danh sách ảnh (kể cả đã xóa mềm) của 1 địa điểm |
| `GET` | `/api/admin/destinations/images/destination/{id}/history` | Lịch sử thay đổi ảnh của địa điểm |
| `GET` | `/api/admin/destinations/images/candidates?q=...` | Tìm ảnh Wikimedia Commons (trả đúng 429/504/502 khi lỗi) |
| `POST` | `/api/admin/destinations/images/{destinationId}/upload` | Upload `MultipartFile` thật (≤ 10 MB, SHA-256 dedup, thumbnail) |
| `POST` | `/api/admin/destinations/images/{destinationId}/select` | Chọn ảnh Wikimedia hoặc tái sử dụng ảnh thư viện (check `expectedCoverUrl`) |
| `POST` | `/api/admin/destinations/images/{imageId}/set-cover` | Đặt ảnh đã có làm ảnh bìa |
| `PATCH` | `/api/admin/destinations/images/{imageId}` | Sửa metadata & trạng thái kiểm duyệt (optimistic lock `version`) |
| `PATCH` | `/api/admin/destinations/images/{imageId}/verify` | Duyệt / cập nhật trạng thái xác minh |
| `PUT` | `/api/admin/destinations/images/destination/{id}/reorder` | Cập nhật thứ tự thư viện ảnh |
| `DELETE` | `/api/admin/destinations/images/{imageId}` | Xóa mềm + tự chuyển cover sang ảnh thay thế (không để URL chết) |
| `POST` | `/api/admin/destinations/images/{imageId}/restore` | Khôi phục ảnh đã xóa mềm (tùy chọn đặt lại làm bìa) |

---

## 4. Kết quả kiểm thử TEST 01 – TEST 17

| Mã test | Nội dung | Kết quả | Môi trường / Bằng chứng |
| --- | --- | --- | --- |
| **TEST 01** | Admin upload ảnh từ máy tính | **PASS** | Live PG17 + Chrome: HTTP `201`, lưu `/api/media/b2bab299-...png` + `-thumb.png` (`17.0 KB`) |
| **TEST 02** | Thay ảnh *Chùa Thiên Mụ & Dạo Sông Hương* (#30) | **PASS** | Live PG17 + Chrome: cập nhật cover thật trong PostgreSQL |
| **TEST 03** | Kiểm tra API trả URL ảnh mới | **PASS** | `GET /api/destinations/chua-thien-mu-song-huong` trả `/api/media/b2bab299-...png`, `galleryLen: 2` |
| **TEST 04** | Admin hiển thị ngay ảnh mới | **PASS** | Live Chrome: ảnh mới tải `naturalWidth > 0` ngay trên `/admin/images` |
| **TEST 05** | F5 vẫn hiển thị ảnh mới | **PASS** | `TEST_04_05_ADMIN_F5_SHOWS_NEW: true` |
| **TEST 06** | Tài khoản người dùng thường thấy ảnh mới ở Explore Detail | **PASS** | `P171 User QA`: `{"heroFound":true,"hasGallery":true}` (ảnh `phase17-1-after-detail-1440.png`) |
| **TEST 07** | Restart Backend vẫn giữ ảnh | **PASS** | Sau restart `task-5881`: `AFTER_RESTART_MEDIA_HTTP: 200`, đúng URL upload trước đó |
| **TEST 08** | Upload nhiều ảnh, sắp xếp & đổi ảnh đại diện | **PASS** | H2 (`Phase171MediaManagementTest`) |
| **TEST 09** | Khôi phục ảnh cũ | **PASS** | H2 (`restoreImage`) + Live PG17 khôi phục về `/images/destinations/hue/chua-thien-mu-song-huong.webp` |
| **TEST 10** | Kiểm tra ảnh trùng SHA-256 | **PASS** | Live PG17 + Chrome: `409 Conflict` |
| **TEST 11** | File sai định dạng / giả mạo & quá 10 MB | **PASS** | Live PG17 (`shell.jpg` giả → `400`); H2 (`>10MB` → `413`, path traversal → empty) |
| **TEST 12** | User thường không thể quản trị ảnh | **PASS** | Live PG17: `GET /api/admin/destinations/images/overview` → `403 Forbidden` |
| **TEST 13** | Địa điểm #36 tự xuất hiện trong Media Management | **PASS** | H2 (`Phase171MediaManagementTest`: tạo địa điểm mới, xuất hiện trong `/overview`) |
| **TEST 14** | Tìm kiếm Wikimedia Commons thật | **PASS** | Live PG17 + Internet thật: `HTTP 200`, trả **4 ảnh ứng viên hợp lệ** cho `Thien Mu Pagoda Hue` |
| **TEST 15** | Wikimedia lỗi vẫn upload được từ máy tính | **PARTIAL** | Kiến trúc tách độc lập giữa tab Wikimedia & Upload (đã verify code & unit test); chưa ngắt mạng mô phỏng live lỗi Wikimedia trên trình duyệt |
| **TEST 16** | Hai Admin cùng thay ảnh 1 địa điểm | **PASS** | H2 (`expectedCoverUrl` cũ → `409 Conflict`) |
| **TEST 17** | Responsive desktop (1440), tablet (768), mobile (390) | **PASS** | Live Chrome: `ADMIN_IMAGES_OVERFLOWS: 0 []`, `PAGE_ERRORS: 0 []` |

### Kết quả build & kiểm tra tĩnh
- **Backend (`Phase171MediaManagementTest`, `Phase07aAdminSecurityAndIntegrationTest`, `Phase06aExploreAndGroundingTest`):** **8/8 PASS** (H2 PostgreSQL mode, `BUILD SUCCESS`)
- **Frontend ESLint (6 file thay đổi/mới):** **0 errors**, 11 warnings (`@next/next/no-img-element`)
- **Frontend `npm run check:routes`:** **PASS** (`216 màn hình · 323 file JSX · 830 liên kết nội bộ tĩnh · 0 lỗi`)
- **Frontend `npm run build`:** **PASS** (`46/46` static pages, sau chỉnh nhỏ bỏ pill `showAttribution` trùng trên hero trang chi tiết)

---

## 5. Ảnh chụp đối chiếu (lưu trong thư mục artifacts)
- Trước sửa: `phase17-1-before-admin-images-1440.png` (giao diện cũ dùng `DESTINATION_IMAGE_MANIFEST` & nhãn thô `IMPORTED_CANDIDATE`)
- Sau sửa (1440px): `phase17-1-after-admin-images-1440.png`, `phase17-1-after-admin-modal-1440.png`, `phase17-1-after-detail-1440.png`
- Sau sửa (390px mobile): `phase17-1-after-admin-images-390.png`

---

## 6. Ghi chú môi trường & Docker
- **Local:** Ảnh upload mặc định lưu tại `backend/uploads/` (đã nằm ngoài `frontend/public/`).
- **Docker:** Đã thêm named volume `tripmate_uploads:/app/uploads` trong `compose.yml` và `compose.prod.yml` để giữ ảnh qua restart/rebuild container. *(Chưa chạy `docker compose build` lại container Backend/Frontend trong phiên này — chỉ chạy trực tiếp `postgres:17-alpine` + Spring Boot local + Next.js local.)*
- **WebP transcoding:** JVM chuẩn không tích hợp bộ mã hóa WebP gốc; do đó ảnh JPG/PNG được re-encode tối ưu (xóa EXIF + resize ≤ 2400px + thumbnail 480px) và tệp WebP tải lên hợp lệ được xác minh magic bytes + lưu nguyên bản.

---

## 7. Điểm dừng
- Đã hoàn tất **Phase 17.1**, khôi phục nguyên trạng ảnh bìa gốc *Chùa Thiên Mụ & Dạo Sông Hương*, không sửa `.env`, không push GitHub, không deploy VPS, không chuyển sang Phase tiếp theo.
