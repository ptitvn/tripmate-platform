# BÁO CÁO PHASE 14B.3 – PREMIUM DASHBOARD & TRIP MANAGEMENT REDESIGN

**Ngày thực hiện:** 20/12/2026  
**Phạm vi:** Dashboard (`/app/dashboard`), My Trips (`/app/trips`), Trip Detail & Overview (`/app/trips/[tripId]`), Unified Real Trip Image System (`travel-images.js`, `TravelImage.jsx`), Budget Progress Visualization (`BudgetProgressWidget.jsx`).  
**Ràng buộc tuân thủ:** React JSX thuần (`0` file `.ts`/`.tsx`), giữ nguyên Next.js, Spring Boot, PostgreSQL, Design System Phase 14B.1, Landing Page/Auth Phase 14B.2, không chạm Admin UI/`.env`/API keys/thanh toán, **không push Git / không deploy**.

---

## 1. Các vấn đề thực tế phát hiện khi Audit (Task 01)

1. **Nguyên nhân gốc lỗi ảnh SVG trên Dashboard (Task 10):** `frontend/src/app/dashboard/page.jsx` gọi `<TravelImage province={trip.destination} alt={trip.title} />` nhưng **thiếu `allowRegionalFallback`** và thiếu `imageUrl={trip.coverImageUrl}` / `destination` / `name`, trong khi My Trips lại có `allowRegionalFallback`. Điều này khiến Dashboard luôn rơi về `FALLBACK_TRAVEL_SVG` còn My Trips hiển thị ảnh Wikimedia Commons thật.
2. **Lỗi giữ ảnh cũ trong `TravelImage.jsx`:** `useState(resolved.url)` không cập nhật khi props (`imageUrl`, `destination`, `province`) thay đổi mà không unmount component.
3. **Thiếu đồng bộ ảnh giữa Dashboard / My Trips / Trip Detail:** My Trips dùng `variantIndex={idx}` theo thứ tự danh sách, dẫn đến cùng một chuyến đi có thể ra ảnh khác khi thay đổi bộ lọc/sắp xếp hoặc xem ở Dashboard/Trip Detail.
4. **Hạn chế về phân cấp thông tin & tính năng:**
   - Dashboard chưa có layout 12 cột (Featured Trip Hero 8 cột + Smart Trip Info 4 cột), chưa có lời chào theo buổi, chưa có gợi ý rule-based (0 Credit), chưa có thống kê Địa điểm yêu thích thật.
   - My Trips chưa có sắp xếp (Sort), chưa lưu trạng thái lọc/xem qua `sessionStorage`, chưa có menu `⋮` gọn trên card, chưa có modal đổi ảnh bìa trực tiếp bằng ảnh Wikimedia Commons đã xác minh.
   - Trip Overview chưa có biểu đồ tiến độ & phân bổ ngân sách theo danh mục có xử lý an toàn `plannedBudgetVnd === 0` và cảnh báo vượt mức.

---

## 2. File đã thay đổi / thêm mới

1. **[travel-images.js](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/lib/travel-images.js)**
   - Bổ sung `REGION_ALIASES` (hỗ trợ tên có dấu, không dấu, tên tỉnh & thành phố phổ biến cho cả 10 vùng trong manifest 35 địa điểm).
   - Bổ sung `VERIFIED_COVER_PRESETS` (8 ảnh Wikimedia Commons nội bộ đã xác minh — đã sửa đúng tên file `bien-tran-phu-nha-trang.webp`).
   - Bổ sung helper thống nhất `resolveTripCoverImage(trip)` với thứ tự ưu tiên rõ ràng và cố định `variantIndex = 0`.
2. **[TravelImage.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/ui/TravelImage.jsx)**
   - Tách `InnerTravelImage` và gắn `key={resolved.url}` để đồng bộ tức thì khi `coverImageUrl` hoặc props đổi mà không vi phạm ESLint `react-hooks/set-state-in-effect`.
3. **[BudgetProgressWidget.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/trips/BudgetProgressWidget.jsx)** *(mới)*
   - Component biểu đồ ngân sách tái sử dụng (Circular Progress SVG + Linear Progress + thanh phân bổ 6 danh mục: `Di chuyển`, `Ăn uống`, `Lưu trú`, `Tham quan`, `Giải trí`, `Khác`).
   - Xử lý an toàn ngân sách = `0` (không sinh `NaN`/`Infinity`), cảnh báo rõ khi vượt mức, hỗ trợ `motion-reduce:transition-none`.
4. **[dashboard/page.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/app/dashboard/page.jsx)**
   - Lời chào cá nhân hóa theo buổi (`Chào buổi sáng/chiều/tối, {tên}!`) + mô tả động từ dữ liệu thật.
   - Bố cục **12 cột desktop**: Featured Trip Hero (**8 cột**, hỗ trợ riêng trạng thái chuyến đi đang diễn ra / sắp tới / chưa có chuyến đi) + Smart Trip Info panel (**4 cột** với `BudgetProgressWidget`, tiến độ Checklist, số chỗ ở đã lưu).
   - 4 thẻ KPI dùng dữ liệu thật (`Tổng chuyến đi`, `Chuyến đi sắp tới`, `Địa điểm yêu thích`, `AI Credits còn lại`).
   - 8 Thao tác nhanh (cuộn ngang trên mobile, grid trên desktop, gắn `tripId` tự động khi có chuyến đi).
   - Khu vực **"Gợi ý dành cho bạn"** 100% business rules (0 lần gọi Gemini, 0 Credit).
   - Đồng bộ ảnh bìa chuyến đi với My Trips & Trip Detail (`imageUrl`, `destination`, `province`, `name`, `allowRegionalFallback`, `variantIndex={0}`).
5. **[trips/page.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/app/trips/page.jsx)**
   - Bổ sung **Sắp xếp** (`Ngày khởi hành`, `Mới tạo`, `Cập nhật gần nhất`, `Tên chuyến đi A–Z`).
   - Lưu `filter`, `sortBy`, `search`, `viewMode` vào `sessionStorage` (`tripmate_trips_view_prefs`).
   - Hỗ trợ `?create=1` mở thẳng modal tạo chuyến đi từ Dashboard.
   - Nâng cấp Trip Card với **menu ba chấm (`more_horiz`)** phân quyền (`OWNER` mới thấy Đổi ảnh bìa / Lưu trữ / Xóa).
   - Bổ sung **Modal Đổi ảnh bìa** chọn từ 8 ảnh Wikimedia Commons đã xác minh hoặc URL tùy chọn (lưu thật qua `updateTripMetadata`).
   - Đồng bộ `coverImageUrl` ngay trong modal tạo chuyến đi.
6. **[trips/[tripId]/page.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/app/trips/[tripId]/page.jsx)**
   - Đồng bộ Trip Header `<TravelImage>` dùng `imageUrl={trip.coverImageUrl}`, `name={trip.title}`, `variantIndex={0}`.
7. **[TripOverviewTab.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/trips/TripOverviewTab.jsx)**
   - Nhúng `<BudgetProgressWidget />` với phân bổ danh mục tổng hợp trực tiếp từ `days[].activities[].estimatedCostVnd`.
   - Bổ sung Empty State có CTA **Thêm hoạt động đầu tiên** & **Hỏi AI về chuyến đi** (tái sử dụng `GlobalAiAssistant` duy nhất, không tạo chatbot thứ hai).

---

## 3. Kết quả kiểm thử & xác minh

| Hạng mục | Kết quả | Chi tiết |
| --- | --- | --- |
| ESLint (7 file chỉnh sửa / thêm mới) | **PASS** | `0 errors`, `4 warnings` `<img>` sẵn có |
| Route & Link Integrity (`npm run check:routes`) | **PASS** | `216` màn hình · `321` file JSX · `833` liên kết nội bộ tĩnh · `0` lỗi |
| Production Build (`npm run build`) | **PASS** | `46/46` trang tĩnh PASS (Next.js 16.5.1 Turbopack) |
| Kiểm tra TypeScript (`frontend/src`) | **PASS** | `0` file `.ts` / `.tsx` |
| Backend DB (`tripmate-postgres-1`) | **UP** | Container PostgreSQL healthy |
| Backend API (`localhost:8080`) | **OFFLINE** | Chưa khởi động trong phiên này |

---

## 4. Hạng mục chưa thể kiểm thử trực tiếp trong phiên này (Trung thực)

- **Kiểm thử E2E đăng nhập thật với 5 tình huống dữ liệu (người dùng mới, nhiều chuyến đi, đang diễn ra, đã hoàn thành, nhiều thành viên phân quyền) và ảnh Before/After có dữ liệu thật:** Chưa thực hiện được vì Backend Spring Boot (`localhost:8080`) hiện đang tắt (`BACKEND_DOWN`). Sau khi khởi động Backend (`start-backend.bat`), có thể chạy lại kiểm thử trình duyệt và chụp ảnh đầy đủ các màn hình `/app/dashboard`, `/app/trips`, `/app/trips/[tripId]`.
- **Không tự động sửa đổi dữ liệu DB hiện có / không push Git / không deploy.**
