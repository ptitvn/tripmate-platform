# BÁO CÁO PHASE 14B.5 – PREMIUM EXPLORE, INTERACTIVE MAPS & ACCOMMODATION

**Ngày thực hiện:** 21/12/2026  
**Phạm vi:** Explore (`ExploreContent.jsx`), Destination Detail (`explore/[slug]/page.jsx`), Interactive Maps (`MapContent.jsx`), Accommodation Finder (`AccommodationContent.jsx`, `explore.service.js`), Favorites (`favorites/page.jsx`).  
**Ràng buộc tuân thủ:** React JSX thuần (`0` file `.ts`/`.tsx`), giữ nguyên Next.js, Spring Boot, PostgreSQL, Design System hiện tại, không tạo chatbot / bản đồ / dashboard thứ hai, không chạm `.env`/API keys/billing/thanh toán/Admin UI, **không push Git / không deploy**.

---

## 1. Kết quả kiểm tra (Audit) trước khi chỉnh sửa

- **Lỗi thực tế phát hiện tại `favorites/page.jsx` (Task 13):** Nút thêm vào chuyến đi vẫn dùng lệnh gọi `addTripActivity(Number(selectedTripId), 1, { startTime: '09:00', endTime: '11:00' })` cũ (hardcode Ngày 1 và khung giờ `09:00–11:00`), chưa tái sử dụng component dùng chung `<AddPlaceToTripForm />` (chọn ngày, giờ, kiểm tra trùng giờ & trùng địa điểm).
- **Thiếu sót tại `ExploreContent.jsx`:** Chế độ xem (`grid` / `list`) chưa được lưu lại khi mở chi tiết địa điểm rồi quay lại; chưa có nút chuyển nhanh sang **Bản đồ** kèm từ khóa & danh mục đang lọc.
- **Thiếu kết nối ngữ cảnh Trợ lý AI dùng chung (Task 18):** `MapContent.jsx`, `explore/[slug]/page.jsx`, `AccommodationContent.jsx` chưa có nút **Hỏi AI** truyền ngữ cảnh trực tiếp (điền sẵn vào khung chat mà không tự gửi / không tự trừ Credit).
- **Thiếu nhà cung cấp đặt phòng:** `explore.service.js` mới hỗ trợ `Booking.com`, `Agoda`, `Traveloka` — đã bổ sung thêm `Expedia` với URL Encode tiếng Việt & ngày tháng chuẩn.

---

## 2. Danh sách file đã chỉnh sửa

1. **[ExploreContent.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/features/ExploreContent.jsx)**
   - Cập nhật tiêu đề: **"Khám phá điểm đến tiếp theo của bạn"** và mô tả tương ứng.
   - Lưu `viewMode` (`grid` / `list`) vào `sessionStorage` (`tripmate:explore-view`) để giữ nguyên chế độ xem khi quay lại từ chi tiết địa điểm.
   - Bổ sung nút chuyển nhanh **Bản đồ** ngay cạnh `Lưới | Danh sách`, truyền đúng query `q` & `category`.
2. **[favorites/page.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/app/favorites/page.jsx)**
   - **Sửa lỗi hardcode Ngày 1 `09:00–11:00`**: thay thế bằng modal dùng chung **`<AddPlaceToTripForm />`** (hỗ trợ chọn chuyến đi, chọn ngày, giờ bắt đầu/kết thúc, cảnh báo trùng lịch & địa điểm trùng).
   - Bổ sung chuyển đổi chế độ xem **Lưới / Danh sách** và nút mở nhanh trên **Bản đồ**.
3. **[explore.service.js](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/services/explore.service.js)**
   - Bổ sung **Expedia** (`www.expedia.com`) vào `buildExternalAccommodationLinks` với URL Encode an toàn (không tự tạo affiliate ID, không giả lập API giá phòng).
4. **[MapContent.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/features/MapContent.jsx)**
   - Bổ sung nút **"Hỏi AI gợi ý khu vực này"** kết nối thẳng vào `GlobalAiAssistant` duy nhất (`openGeneralChat`, 0 Credit, không tự gửi).
5. **[explore/[slug]/page.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/app/explore/[slug]/page.jsx)**
   - Bổ sung nút **"Hỏi AI về địa điểm này"** mở đúng `GlobalAiAssistant` với tên địa điểm & tỉnh thành điền sẵn (0 Credit).
6. **[AccommodationContent.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/features/AccommodationContent.jsx)**
   - Bổ sung nút **"Hỏi AI nên ở khu vực nào"** truyền điểm đến, số đêm, số người, ngân sách dự kiến vào `GlobalAiAssistant` (0 Credit, giữ nguyên ghi chú minh bạch về giá phòng từ nền tảng bên ngoài).

---

## 3. Nguồn dữ liệu, Ảnh, Bản đồ & Booking

- **Nguồn dữ liệu tìm kiếm địa điểm:** Ưu tiên database nội bộ đã xác minh (`/api/destinations`, 35 địa danh Việt Nam), mở rộng qua `/api/places/search` (có phân biệt nguồn `DB` / `EXTERNAL` / `MAPS_QUERY_FALLBACK`).
- **Nguồn ảnh:** Wikimedia Commons cục bộ (`frontend/public/images/destinations/`, 35 file WebP kèm tác giả, giấy phép & `destination-images-manifest.json`). Không dùng Gemini bịa URL ảnh.
- **Công nghệ bản đồ:** `AiItineraryMap.jsx` + Google Maps Search / Directions URL fallback (không tự bật Google Cloud Billing hoặc Places API trả phí).
- **Nhà cung cấp Booking hoạt động thực tế (redirect an toàn, tab mới):** `Booking.com`, `Agoda`, `Traveloka`, `Expedia` — tất cả truyền đúng `destination`, `checkIn`, `checkOut`, `guests`, `rooms`. Không hiển thị giá phòng giả, không thanh toán trên TripMate.

---

## 4. Kết quả kiểm thử (Trung thực PASS / PARTIAL / BLOCKED)

| Hạng mục | Trạng thái | Chi tiết |
| --- | --- | --- |
| ESLint (6 file chỉnh sửa) | **PASS** | `0 errors`, `1 warning` `<img>` sẵn có |
| Route & Link Integrity (`npm run check:routes`) | **PASS** | `216` màn hình · `321` file JSX · `834` liên kết nội bộ tĩnh · `0` lỗi |
| Production Build (`npm run build`) | **PASS** | `46/46` trang tĩnh PASS (Next.js 16.5.1 Turbopack) |
| Kiểm tra URL Encode Booking (4 nhà cung cấp) | **PASS** | `Đà Lạt`, `4 người`, `2 phòng`, `2027-01-12` → `2027-01-15` encode chính xác cho Booking.com, Agoda, Traveloka, Expedia |
| Sửa lỗi hardcode `09:00–11:00` ở Favorites | **PASS** | Đã thay bằng `<AddPlaceToTripForm />` dùng chung |
| Kiểm thử Browser E2E có đăng nhập (20 CASE + ảnh Before/After) | **BLOCKED** | Các server nền (`localhost:3000` và `localhost:8080`) đã dừng sau khi hệ thống restart; chưa thực hiện kiểm thử trực tiếp trên trình duyệt trong phiên này |
| Định vị trình duyệt (Browser Geolocation / Nearby) | **PARTIAL** | Chưa tích hợp nút yêu cầu vị trí trực tiếp trên `MapContent.jsx` (vẫn tìm theo từ khóa & gợi ý nhanh an toàn, không thu thập vị trí nền) |

---

## 5. Lưu ý chi phí & cấu hình thêm

- Không có API trả phí mới nào được bật trong Phase 14B.5.
- Nếu muốn kích hoạt Google Places API hoặc Google Maps JavaScript API đầy đủ trong tương lai, cần cấu hình key & billing thủ công trên Google Cloud (hiện tại dự án dùng cơ chế miễn phí/fallback an toàn).
- **Không tự động push Git, không deploy, không thay đổi `.env` / API Key.**
