# TRIPMATE AI – PREMIUM VISUAL REDESIGN STAGE 05: EXPLORE, MAPS AND ACCOMMODATION

- **Ngày hoàn thành:** 2026-12-15
- **Phạm vi:** Explore Homepage, Destination Cards, Destination Detail, Two-Pane Map Experience, External Place Search, Accommodation Planner, Saved Accommodations CRUD & Favorites (`UI-501` → `UI-510`).
- **Trạng thái Git:** Chưa commit / chưa push — đang lưu local cùng Stage 01–04 và bản sửa Google OAuth chờ người dùng kiểm tra trực quan.

---

## 1. Các hạng mục đã thiết kế lại & hoàn thiện

### 1.1. Explore Homepage & Destination Cards (`UI-501`, `UI-502`)
- **[ExploreContent.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/features/ExploreContent.jsx):**
  - Banner Editorial dùng ảnh thật Vịnh Hạ Long kết hợp thanh tìm kiếm lớn (tìm tiếng Việt có dấu / không dấu, lọc nhanh theo Tỉnh/Thành và **Khoảng chi phí tham khảo**: Miễn phí, `<150k`, `<500k`, `<1tr`).
  - Dải pill chọn loại hình trải nghiệm gọn gàng (cuộn ngang mượt), lọc vùng miền, sắp xếp kết quả, chuyển đổi chế độ **Lưới / Danh sách** và hiển thị số kết quả thực tế từ PostgreSQL.
  - Thẻ địa điểm dùng ảnh thật đúng địa danh (`TravelImage` tỷ lệ đồng nhất `16:10`, hover zoom nhẹ, không gán nhầm ảnh địa danh khác, không bịa sao/lượt đánh giá), hiển thị tỉnh thành, danh mục, thời lượng dự kiến, chi phí tham khảo (`.tm-num`), nút yêu thích (tim), xem chi tiết và lập lịch AI.

### 1.2. Destination Detail (`UI-503`)
- **[explore/[slug]/page.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/app/explore/[slug]/page.jsx):**
  - Hero ảnh địa danh tỷ lệ `21:9` kèm thanh ghi rõ **Nguồn ảnh & Giấy phép** Wikimedia Commons và liên kết bản gốc.
  - Bố cục 2 cột (Giới thiệu + Thẻ thông tin thực tế: địa chỉ, chi phí tham khảo `.tm-num`, thời lượng gợi ý, trạng thái dữ liệu — không bịa giờ mở cửa/giá vé).
  - Bổ sung chức năng **Thêm vào chuyến đi** (`addTripActivity`), lưu yêu thích, lập kế hoạch AI, tìm chỗ ở gần đây, bản đồ tương tác và danh sách địa điểm gần đó có ảnh thật.
  - Hỗ trợ `?from=workspace` để giữ nguyên `WorkspaceLayout` khi người dùng đi từ `/app/explore` (không bị đá về `PublicLayout`).

### 1.3. Two-Pane Map Experience & External Place Search (`UI-504`, `UI-505`)
- **[MapContent.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/features/MapContent.jsx):**
  - Bố cục Desktop 2 vùng chuyên nghiệp: Panel tìm kiếm & danh sách bên trái (`360px`) + Bản đồ chiếm toàn bộ không gian còn lại bên phải (`flex-1`), gọn gàng trong Workspace.
  - Trên Mobile có thanh chuyển đổi nhanh giữa **Danh sách** và **Bản đồ** (`UI-509`).
  - Hỗ trợ tìm kiếm có dấu/không dấu, Enter để tìm, nút xóa từ khóa, chọn kết quả cập nhật bản đồ ngay, mở Google Maps, Chỉ đường, Lưu yêu thích và **Thêm vào chuyến đi**.
  - **Kiểm thử `Đài tưởng niệm Tuyên Quang` (`UI-505`):** Endpoint `/api/places/search?q=Đài+tưởng+niệm+Tuyên+Quang` trả về `providerUsed: "MAPS_QUERY_FALLBACK"` hợp lệ, giải thích minh bạch giới hạn dữ liệu và tự động định vị bản đồ Google Maps Embed theo từ khóa + liên kết Google Maps Search (không giả lập dữ liệu, không tự bật Billing).

### 1.4. Accommodation Planner & Saved Accommodations CRUD (`UI-506`, `UI-507`)
- **[AccommodationContent.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/features/AccommodationContent.jsx):**
  - Công cụ lập kế hoạch lưu trú gồm: Điểm đến (tự nhận `?destination=`), ngày nhận/trả phòng (tự tính số đêm), số khách, số phòng, loại hình lưu trú (tiếng Việt) và **Dự toán ngân sách lưu trú** (tự tính mục tiêu bình quân/đêm).
  - 3 thẻ nền tảng ngoài (**Booking.com**, **Agoda**, **Traveloka**) kèm ghi chú minh bạch người dùng sẽ chuyển sang trang ngoài (không nhận là đối tác, không bịa giá/phòng trống/đánh giá).
  - **Danh sách chỗ ở đã lưu (`UI-507`):** Kết nối trực tiếp `listTripAccommodations`, `createTripAccommodation`, `updateTripAccommodation`, `deleteTripAccommodation` — hiển thị đầy đủ tên, địa chỉ, ngày lưu trú, chi phí dự kiến (`.tm-num`), trạng thái, chuyến đi liên quan, nút **Sửa**, **Xóa** và **Mở trang đặt phòng ↗**.

### 1.5. Favorites (`UI-508`)
- **[favorites/page.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/app/favorites/page.jsx):**
  - Giữ toàn bộ điều hướng trong Workspace (`/app/explore`, `/app/ai-planner`, `/explore/[slug]?from=workspace`).
  - Bổ sung bộ lọc theo tỉnh thành, tìm kiếm, thẻ có ảnh địa danh thật, nút **+ Chuyến đi**, **Lập lịch AI** và **Bỏ lưu**.

---

## 2. Kết quả kiểm tra kỹ thuật & Ảnh chụp trực quan

| Kiểm tra | Kết quả | Chi tiết |
| :--- | :---: | :--- |
| `npm run check:routes` | **PASS** | 216 màn hình · 314 file JSX · 825 liên kết nội bộ tĩnh · 0 lỗi |
| `npm run lint` | **PASS** | 0 errors (218 warnings `@next/next/no-img-element` / custom font hiện hữu) |
| `npm run build` | **PASS** | Next.js 16.5.1 Turbopack build thành công (1.7s), 46/46 static pages |
| External Place Search (`Đài tưởng niệm Tuyên Quang`) | **PASS** | Trả `MAPS_QUERY_FALLBACK` + Google Maps Search URL + live embed |
| Screenshots Before / After (1440px) | **CAPTURED** | `stage05-before-{explore,map,stays}-1440.png` & `stage05-after-{explore,map,stays}-1440.png` |
