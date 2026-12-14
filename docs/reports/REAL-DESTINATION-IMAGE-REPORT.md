# TRIPMATE AI – REAL DESTINATION IMAGE SYSTEM & AUTOMATIC IMPORTER REPORT

- **Ngày hoàn tất:** 2026-12-14
- **Nhánh Git:** `main` (`https://github.com/ptitvn/tripmate-platform.git`)
- **Trạng thái tổng thể:** **PASS (35/35 địa điểm có ảnh Wikimedia Commons đích danh, 35/35 SHA-256 duy nhất, 0 trùng lặp, 0 ảnh sai quốc gia)**

---

## 1. Tổng hợp số liệu kiểm toán hình ảnh

| Chỉ số | Kết quả |
| --- | --- |
| Tổng số địa điểm trong Database | **35** |
| Số địa điểm đã có ảnh Wikimedia Commons `.webp` cục bộ đích danh | **35 / 35** |
| Số ảnh bị trùng SHA-256 / URL | **0** (35/35 SHA-256 duy nhất) |
| Số ảnh sai địa danh / sai quốc gia (Petronas Malaysia, gán theo tỉnh…) đã loại bỏ hoàn toàn | **100% đã thay thế** |
| Số ảnh ứng viên sai ngữ cảnh bị Importer phát hiện & loại bỏ trong quá trình kiểm duyệt | **7** (`bien-an-bang`, `dinh-fansipan`, `song-nho-que-hem-tu-san`, `rung-dua-bay-mau`, `xuan-huong`, `lang-chai-ham-ninh`, `An Bang Cemetery`) → đã tìm lại đúng địa danh |
| Số địa điểm chưa có ảnh (`NEEDS_REVIEW`) | **0** |
| Tổng dung lượng 35 file `.webp` tối ưu (`1200×800 max`, quality 82) | ~6.4 MB (trung bình ~182 KB/ảnh, tải cực nhanh trên localhost & Vercel) |

## 2. Nguyên nhân gốc rễ trước khi sửa (`TASK IMG-01`)

- `frontend/src/lib/travel-images.js` trước đây ánh xạ ảnh theo **tỉnh thành** (ví dụ 1 URL cho toàn bộ Huế nên *Đại Nội Huế*, *Chùa Thiên Mụ*, *Lăng Tự Đức* dùng chung 1 ảnh) và chứa 1 URL ảnh tháp đôi Petronas (Malaysia) gán nhầm cho Hà Giang.
- Cột `destinations.cover_image_url` trong `V7` ban đầu là `NULL`, chưa có bảng `destination_images` lưu tác giả, giấy phép và mã băm đối soát.

## 3. Công cụ Automatic Destination Image Importer (`TASK IMG-02`–`05`)

- **Script:** `scripts/import-destination-images.mjs` (Node.js + `sharp`).
- **Tính năng đã triển khai:**
  - Truy vấn **Wikidata P18** & **Wikimedia Commons MediaWiki Action API** (`action=query`, `generator=search`, `gsrnamespace=6`, `iiprop=url|extmetadata|size|mime|sha1`) với truy vấn đích danh (`intitle:`) và bộ lọc từ khóa bắt buộc (`mustMatch`).
  - Chỉ chấp nhận giấy phép mở hợp lệ: **Public Domain**, **CC0**, **CC BY**, **CC BY-SA**.
  - Chống trùng lặp bằng `sha1` (Commons) và `sha256` (file `.webp` cục bộ).
  - Hỗ trợ `--dry-run`, `--slug=<slug>`, `--replace`, `--skip-existing`, retry có giới hạn, rate-limiting và `User-Agent` chuẩn Wikimedia.
  - Lưu cục bộ tại `frontend/public/images/destinations/<province>/<slug>.webp`, sinh `frontend/src/data/destination-images-manifest.json` và Flyway `V12__real_destination_images.sql`.

## 4. Danh sách đối soát nguồn & giấy phép 35 địa điểm tiêu biểu

- **Huế (4 địa điểm — 4 ảnh hoàn toàn khác nhau):**
  - `dai-noi-hue`: `File:Huế (2024) - Meridian Gate - Ngọ Môn (Hoàng thành Huế) - img 02.jpg` (`CC BY 4.0`)
  - `chua-thien-mu-song-huong`: `File:Hue Vietnam Thien-Mu-Temple-and-Pagoda-01.jpg` (`CC BY-SA 3.0`)
  - `lang-tu-duc-hue`: `File:Tomb of Tu Duc 3.jpg` (`CC BY 2.0`)
  - `am-thuc-cho-dong-ba`: `File:Dong Ba market, Thành phố Huế, Vietnam (Unsplash).jpg` (`CC0`)
- **Hà Nội (4/4):** `Hoan Kiem Lake` (`CC0`), `Văn Miếu - Khuê Văn Các` (`CC BY-SA 4.0`), `Temple Trấn Quốc` (`CC BY-SA 4.0`), `Vietnam Museum of Ethnology` (`CC BY 3.0`).
- **Đà Lạt (4/4):** `Xuan Huong Lake` (`CC BY 2.0`), `Hồ Tuyền Lâm` (`CC BY-SA 3.0`), `Datanla Waterfall` (`CC BY 2.0`), `Doi che Cau Dat` (`CC BY 2.0`).
- **Đà Nẵng (4/4), Hội An (3/3), Nha Trang (3/3), Phú Quốc (4/4), Sa Pa (3/3), Hà Giang (3/3), Hạ Long (3/3):** Đầy đủ metadata trong `frontend/src/data/destination-images-manifest.json` và bảng `destination_images` (Flyway `V12`).

## 5. Tích hợp Database, Backend Admin & Frontend (`TASK IMG-06`–`09`)

- **Database (`V12__real_destination_images.sql`):** Tạo bảng `destination_images` (`destination_id`, `image_url`, `source_url`, `author`, `license`, `license_url`, `attribution`, `image_hash`, `width`, `height`, `is_cover`, `verification_status`, `verified_at`) và cập nhật `destinations.cover_image_url`.
- **Backend Admin API:** `DestinationImage.java`, `DestinationImageRepository.java`, `AdminDestinationImageController.java` (`GET/PATCH/DELETE /api/admin/destinations/images`, bảo vệ `ROLE_ADMIN`, ghi `AdminAuditLog`).
- **Frontend Image Resolver (`travel-images.js` & `TravelImage.jsx`):**
  - Ưu tiên tuyệt đối ảnh cục bộ theo `slug` từ manifest (35/35 địa điểm).
  - Xóa bỏ hoàn toàn URL Unsplash cũ và ảnh Petronas.
  - Hiển thị ghi nguồn & giấy phép Wikimedia Commons trên Trang chi tiết địa điểm (`/explore/[slug]`), hiển thị nhãn *Ảnh minh họa khu vực* trên AI Travel Options khi dùng ảnh cấp tỉnh, và placeholder trung tính nếu địa điểm mới chưa có ảnh.
  - Bổ sung trang Contact Sheet kiểm duyệt ảnh cho Admin tại `/admin/images` (giữ nguyên `AdminLayout` hiện có).

## 6. Kết quả Build & Kiểm thử (`TASK IMG-10`)

- **Frontend:** `npm run check:routes` (**216 màn hình · 301 file JSX · 813 liên kết · 0 lỗi**), `npm run lint` (**0 errors**), `npm run build` (**PASS**, 39 static pages + 5 dynamic routes).
- **Backend:** `mvn clean test package` (**48/48 tests PASS**, Flyway `V1`–`V12` hợp lệ, `BUILD SUCCESS`).
- **Admin Live Wikimedia Candidate Search:** Bổ sung `WikimediaImageSearchService.java` (`GET /api/admin/destinations/images/candidates?q=...`, `POST /api/admin/destinations/images/{id}/select`) cùng giao diện tìm & duyệt ảnh ứng viên miễn phí ngay trong `/admin/images`.
- **Kiểm tra hiển thị thực tế bằng trình duyệt Chrome (`verify-destination-images.mjs`):**
  - `/` (`imgs=7`, `broken=0`)
  - `/explore` (`imgs=12`, `broken=0`)
  - `/explore/chua-thien-mu-song-huong`, `/explore/dai-noi-hue`, `/explore/lang-tu-duc-hue` (`broken=0`, **3/3 ảnh Huế riêng biệt**: `chua-thien-mu-song-huong.webp`, `dai-noi-hue.webp`, `lang-tu-duc-hue.webp`).
  - Ảnh chụp minh chứng: `docs/reports/screenshots/img-home-verified.png`, `docs/reports/screenshots/img-hue-thien-mu.png`.
- **Không ảnh hưởng:** WorkspaceLayout (`/app/*`), AI Planner, Trip Management, Finance đều giữ nguyên ổn định; chưa triển khai VPS và tạm hoãn toàn bộ hạng mục thanh toán tiền thật.
