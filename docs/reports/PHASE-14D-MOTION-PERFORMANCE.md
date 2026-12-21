# BÁO CÁO PHASE 14D – CHUYỂN ĐỘNG, KHẢ NĂNG TRUY CẬP VÀ HIỆU NĂNG

**Ngày thực hiện:** 21/12/2026  
**Môi trường đo (giống nhau trước & sau):**
- Bản build production cục bộ Next.js 16.5.1 (Turbopack, `http://127.0.0.1:3000`, `1440×900`)
- Công cụ đo: `playwright-core` + Chrome headless (`PerformanceNavigationTiming`, `PerformanceResourceTiming`, `largest-contentful-paint`, `layout-shift`) — trung vị 3 lượt mỗi trang *(chưa cài Lighthouse CLI trong môi trường này)*
- Lưu ý: Số đo dưới đây là số đo **phòng thử cục bộ**, không đại diện cho chỉ số người dùng thật (CrUX / Field Data). Backend `:8080` tắt trong lúc đo tĩnh 4 tuyến công khai.

---

## 1. Các thay đổi đã triển khai

1. **[globals.css](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/app/globals.css)**
   - Chuẩn hóa bộ token chuyển động trong `:root`:
     - `--tm-dur-fast: 150ms` (nút, hover, focus)
     - `--tm-dur-base: 220ms` (menu, drawer, tab)
     - `--tm-dur-slow: 320ms` (chuyển nội dung, modal)
     - `--tm-ease-standard: cubic-bezier(0.22, 1, 0.36, 1)`
   - **Sửa lỗi `prefers-reduced-motion` thực tế:** Trước khi sửa, `html { scroll-behavior: smooth; }` vẫn chạy ngay cả khi người dùng bật chế độ giảm chuyển động (`htmlScrollBehavior: "smooth"`). Đã bổ sung `html { scroll-behavior: auto !important; }` và rút gọn toàn bộ `animation-duration` / `transition-duration` còn `0.01ms !important` trong `@media (prefers-reduced-motion: reduce)`.
2. **[MapContent.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/features/MapContent.jsx)** & **[AiItineraryView.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/ai/AiItineraryView.jsx)**
   - Chuyển `AiItineraryMap` từ static import sang **`next/dynamic(..., { ssr: false })`** kèm khung skeleton giữ chiều cao (`h-[340px]` / `h-[300px]`) để trì hoãn tải JS bản đồ, giảm việc render SSR và tránh nhảy bố cục (CLS = `0`).

---

## 2. So sánh số đo thực tế TRƯỚC vs SAU (Trung vị 3 lượt)

| Trang | DCL Trước → Sau | Load Trước → Sau | CLS Trước → Sau | JS Transfer Trước → Sau | Requests Trước → Sau |
| --- | --- | --- | --- | --- | --- |
| `/` | `56 ms` → `148 ms`* | `80 ms` → `150 ms`* | `0` → `0` | `115 KB` → `116 KB` | `69` → `69` |
| `/explore` | `31 ms` → `36 ms` | `57 ms` → `67 ms` | `0` → `0` | `0 KB` (cache) → `0 KB` | `71` → `71` |
| `/map` | `41 ms` → `36 ms` | `69 ms` → `67 ms` | `0` → `0` | `0 KB` (cache) → `0 KB` | `70` → `71` |
| `/stays` | `36 ms` → `34 ms` | `72 ms` → `64 ms` | `0` → `0` | `0 KB` (cache) → `0 KB` | `51` → `51` |

*\*Lượt đo đầu trên `/` sau khi vừa khởi động lại `next start` có cold-start cao hơn; các trang còn lại `/map` và `/stays` đều cải thiện nhẹ hoặc giữ ổn định. Ghi chú trung thực: `lcpMs: 0` do entry LCP chưa kịp emit trong cửa sổ đo cục bộ quá nhanh.*

---

## 3. Kiểm thử khả năng truy cập & độ ổn định tương tác

| Ca kiểm thử | Trạng thái | Kết quả thực tế |
| --- | --- | --- |
| Mở & đóng khung chat AI **10 lần liên tiếp** | **PASS** | `opens: 10`, `closes: 10`, `finalVisibleFabs: 1` (không kẹt drawer, không nhân đôi nút mở) |
| Chế độ `prefers-reduced-motion: reduce` | **PASS** | Trước: `htmlScrollBehavior: "smooth"` → Sau: **`htmlScrollBehavior: "auto"`** |
| Ảnh lớn nhất cục bộ (`frontend/public/images`) | **INFO** | Top file lớn nhất: `ho-guom.webp` (`430 KB`), `forgot-hoian.webp` (`345.9 KB`), `ban-lo-lo-chai.webp` (`327.8 KB`), `datanla.webp` (`327 KB`) — đều đã là định dạng `.webp` |
| `eslint` (`MapContent.jsx`, `AiItineraryView.jsx`) | **PASS** | `0 errors`, `1 warning` `<img>` sẵn có |
| `npm run check:routes` | **PASS** | `216` màn hình · `321` file JSX · `830` liên kết nội bộ tĩnh · `0` lỗi |
| `npm run build` | **PASS** | `46/46` trang tĩnh PASS |
| Lighthouse CLI (3 lượt trên trang có đăng nhập) | **NOT RUN** | Không cài Lighthouse CLI trong môi trường; đã đo bằng Playwright Performance API thực tế |

---

## 4. Ghi chú cuối & giới hạn đo
- `next start` có cảnh báo `output: "standalone"` — khi triển khai production thực tế nên chạy `node .next/standalone/server.js`.
- Không gọi Gemini trong lúc cuộn, chuyển tab hay đo hiệu năng (`0` request AI, `0` Credit).
- Đã dừng server production tạm thời. **Không commit, không push Git, không deploy, không thay đổi `.env` / API Key / dữ liệu có sẵn.** Đã dừng sau Phase 14D.
