# BÁO CÁO KIỂM THỬ REAL BROWSER E2E & RESPONSIVE — TRIPMATE AI (Phase 08: T104/T105)

> **Ngày kiểm thử:** 2026-12-14  
> **Công cụ thực thi:** Google Chrome Headless (`--headless=new --remote-debugging-port=9222`) + `TripMate/frontend/scripts/browser-e2e-audit.mjs` kết nối trực tiếp tới Spring Boot (`127.0.0.1:8080`) và Next.js Production Server (`127.0.0.1:3000`).  
> **Kết quả tổng thể:** **`PASS`** (Exit code `0`, **`35/35` Responsive**, **`13/13` Auth Routes**, **`10/10` E2E Full-Stack Steps**).

## 1. Kết quả Responsive trên 7 Viewport (`360px` → `1920px`)
- **Viewport đã đo:** `360px`, `390px`, `768px`, `1024px`, `1280px`, `1440px`, `1920px`.
- **Route công khai đã đo:** `/`, `/explore`, `/map`, `/stays`, `/community`.
- **Kết quả:** **`35/35` PASS** — `0` tràn ngang (`scrollWidth <= clientWidth`), `0` ảnh vỡ (`brokenImgs == 0`), `0` uncaught JS exception, `0` HTTP 5xx.

## 2. Kết quả 10 Bước E2E Full-Stack trong trình duyệt thật
| STT | Bước kiểm thử | HTTP Status | Kết quả |
|---:|---|---:|---|
| 1 | Đăng ký tài khoản mới (`POST /api/auth/register` + CSRF) | `201` | **PASS** |
| 2 | Đăng nhập phiên Cookie (`POST /api/auth/login` + CSRF) | `200` | **PASS** |
| 3 | Lấy thông tin người dùng hiện tại (`GET /api/auth/me`) | `200` | **PASS** |
| 4 | Tạo chuyến đi thật (`POST /api/trips`) | `201` | **PASS** |
| 5 | Thêm 2 thành viên chuyến đi (`POST /api/trips/{id}/members`) | `201` | **PASS** |
| 6 | Thiết lập ngân sách & dự phòng (`PUT /api/trips/{id}/budget`) | `200` | **PASS** |
| 7 | Tạo khoản chi chia đều (`POST /api/trips/{id}/finance/expenses`) | `201` | **PASS** |
| 8 | Xác minh bất biến `netBalanceCheckSumVnd === 0` | `200` | **PASS** |
| 9 | Thêm & đánh dấu hoàn thành Checklist (`POST .../checklist/items` + `/toggle`) | `200` | **PASS** |
| 10 | Tài khoản `USER` truy cập Admin API bị chặn | `403` | **PASS** |

## 3. Kết quả 13 Route sau đăng nhập trên Chrome thật
- Toàn bộ **`13/13` route PASS** (`0` page error, `0` overflow, `0` HTTP 5xx): `/dashboard`, `/trips`, `/trips/[id]`, `/ai-planner`, `/preferences`, `/ai-credits`, `/ai-history`, `/favorites`, `/budget`, `/split`, `/checklist`, `/notifications`, và `/admin` (hiển thị đúng màn hình `403 — Không có quyền truy cập` cho tài khoản `USER`).

## 4. Ảnh chụp màn hình thực tế (Screenshots)
Lưu tại `TripMate/docs/reports/screenshots/` và dữ liệu thô tại `TripMate/docs/reports/browser-e2e-raw.json`:
- `home-1440.png`
- `explore-1440.png`
- `budget-1440.png`
- `checklist-1440.png`
- `admin-403-1440.png`
- `split-390.png` (Mobile `390px`)
