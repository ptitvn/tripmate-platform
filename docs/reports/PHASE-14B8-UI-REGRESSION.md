# BÁO CÁO PHASE 14B.8 – KIỂM THỬ VÀ SỬA LỖI GIAO DIỆN TOÀN HỆ THỐNG

**Ngày thực hiện:** 21/12/2026  
**Môi trường kiểm thử:**
- Frontend: Next.js 16.5.1 (React JSX thuần, `0` file `.ts`/`.tsx`) tại `http://localhost:3000`
- Backend: Spring Boot 4.1.2 (Java 23.0.2) tại `http://localhost:8080`
- Database thật (E2E): **PostgreSQL 17** (`tripmate-postgres-1`, healthy)
- Ràng buộc tuân thủ: Giữ nguyên CSRF, phân quyền, AI Credits, `.env`, API Keys, không chạm thiết kế Admin (để dành Phase 14C), không bật thanh toán thật, **không commit / không push Git / không deploy / không xóa dữ liệu có sẵn**.

---

## 1. Ba lỗi hiển thị thực tế phát hiện qua ảnh chụp màn hình & đã sửa ngay

1. **Lỗi vỡ bố cục nền Featured Trip Hero trên Dashboard (`dashboard/page.jsx`):**
   - *Nguyên nhân:* `<TravelImage aspectClass="absolute inset-0 w-full h-full" />` xung đột với class `relative` bên trong `TravelImage.jsx`, khiến ảnh **Đại Nội Huế** bị đẩy lên nằm phía trên badge & tiêu đề thay vì làm nền full-bleed.
   - *Đã sửa:* Bọc `<TravelImage aspectClass="h-full w-full" />` trong `<div className="absolute inset-0 w-full h-full">` — xác nhận lại qua `phase14b8-after-dashboard-1440.png` và `phase14b8-after-dashboard-390.png`.
2. **Lỗi đè badge trên Trip Card (`trips/page.jsx`):**
   - *Nguyên nhân:* Badge `Chủ sở hữu` (`bottom-3 right-3`) chồng trực tiếp lên badge `Ảnh minh họa khu vực` (`bottom-2 right-2`).
   - *Đã sửa:* Di chuyển `Chủ sở hữu` lên `top-3 right-3` — xác nhận lại qua `phase14b8-after-trips-1440.png`.
3. **Lưới nhà cung cấp chỗ ở bị lẻ 3+1 (`AccommodationContent.jsx`):**
   - *Nguyên nhân:* Sau khi thêm **Expedia** ở Phase 14B.5, lưới `md:grid-cols-3` đẩy thẻ thứ 4 xuống hàng riêng trên desktop.
   - *Đã sửa:* Chuyển sang `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4` — xác nhận 4 thẻ cân đối trên 1 hàng qua `phase14b8-after-stays-1440.png`.

---

## 2. Ma trận kiểm thử toàn hệ thống (`verify-phase14b8.mjs` — PostgreSQL 17 + Chrome)

### A. Kiểm tra phân quyền (RBAC)
| Ca kiểm thử | Loại | Trạng thái | Kết quả thực tế |
| --- | --- | --- | --- |
| Khách → `/app/dashboard` | LIVE PG17 | **PASS** | Tự chuyển hướng về `/login` |
| Khách → `/admin` | LIVE PG17 | **PASS** | Tự chuyển hướng về `/login` |
| User thường → `/admin` | LIVE PG17 | **PASS** | Hiển thị màn **403 — Không có quyền truy cập**, `0` request `/api/admin/` (`phase14b8-admin-blocked-1440.png`) |

### B. Kiểm tra tuyến công khai (9/9 trang ở `1440×900`)
`/`, `/login`, `/register`, `/forgot-password`, `/explore`, `/explore/dai-noi-hue`, `/map`, `/stays`, `/community`:
- Tràn ngang: **0/9** (**PASS**)
- Ảnh vỡ (`naturalWidth === 0`): **0** (**PASS**)
- Nút mở chat AI trùng (`fabBtns > 1`): **0** (**PASS** — đúng 1 nút trên trang nội dung, 0 nút trên `/login`, `/register`, `/forgot-password`)

### C. Kiểm tra Workspace đăng nhập thật (16/16 trang ở `1440×900`, tài khoản QA có 2 chuyến Huế & Đà Lạt)
`/app/dashboard`, `/app/trips`, `/app/trips/43`, `/app/ai-planner`, `/app/explore`, `/app/map`, `/app/stays`, `/app/favorites`, `/app/budget`, `/app/split`, `/app/checklist`, `/app/profile`, `/app/settings`, `/app/notifications`, `/app/community`, `/app/billing/credits`:
- Tràn ngang: **0/16** (**PASS**)
- Ảnh vỡ: **0** (**PASS**)
- Nút mở chat AI: **đúng 1/16 trang** (**PASS**)

### D. Ma trận Responsive 8 viewport (`360, 390, 430, 768, 1024, 1280, 1440, 1920 px`)
- **5 trang trọng yếu × 8 viewport = 40/40 PASS** (`/app/dashboard`, `/app/trips`, `/app/trips/[id]`, `/app/ai-planner`, `/app/explore`).

### E. Luồng nghiệp vụ & Khả năng chịu lỗi
| Luồng | Loại | Trạng thái | Kết quả |
| --- | --- | --- | --- |
| Trang chủ tìm `Huế` → `/login?next=/app/ai-planner?...` giữ `tripmate_home_prefill` | LIVE | **PASS** | `homeSearchToLoginPrefill: true` |
| Explore `q=Huế` → Chi tiết → Back giữ từ khóa | LIVE | **PASS** | `exploreBackKeepsQuery: true` |
| Lỗi `503` trên `/api/dashboard/summary` | **MOCK** | **PASS** | Hiển thị thông báo lỗi tiếng Việt + nút **Thử lại**, không hiện số `0` giả |
| Lỗi console / JS `pageerror` | LIVE | **PASS** | `pageErrors: []`, `consoleErrors: []` |

---

## 3. Kết quả kiểm tra tĩnh & Production Build (sau khi sửa lỗi)
- `eslint` (`dashboard/page.jsx`, `trips/page.jsx`, `AccommodationContent.jsx`): **PASS** (`0 errors`, `3 warnings` `<img>` sẵn có)
- `npm run check:routes`: **PASS** (`216` màn hình · `321` file JSX · `832` liên kết nội bộ tĩnh · `0` lỗi)
- `npm run build`: **PASS** (`46/46` trang tĩnh)

---

## 4. Ảnh Before / After đã lưu trong thư mục artifacts
- Before: `phase14b8-dashboard-1440.png`, `phase14b8-dashboard-390.png`, `phase14b8-trips-1440.png`, `phase14b8-stays-1440.png`, `phase14b8-admin-blocked-1440.png`
- After: `phase14b8-after-dashboard-1440.png`, `phase14b8-after-dashboard-390.png`, `phase14b8-after-trips-1440.png`, `phase14b8-after-stays-1440.png`

---

## 5. Hạng mục chưa chạy trực tiếp (`NOT RUN`)
- **Zoom 200% thủ công, kiểm tra focus-trap / phím Tab chi tiết trên mọi modal và kiểm tra bàn phím ảo trên thiết bị di động thật:** `NOT RUN` (chưa có thiết bị vật lý/audit axe).
- **Quản trị Admin UI:** ngoài phạm vi Phase 14B.8 (để dành Phase 14C).
- **Không commit, không push Git, không deploy, không thay đổi `.env` / API Key / dữ liệu có sẵn.** Đã dừng các tiến trình server tạm thời và dừng sau Phase 14B.8.
