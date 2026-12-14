# BÁO CÁO KIỂM THỬ LIVE AI — TRIPMATE AI (Phase 08: T102)

> **Ngày kiểm tra:** 2026-12-14  
> **Trạng thái Live Gemini AI:** **`PASS`** (HTTP `200 OK` với model `gemini-3.5-flash-lite` trên `generativelanguage.googleapis.com`).

## 1. Nguyên nhân gốc rễ đã được giải quyết triệt để
1. Khóa mới do Google AI Studio cấp (`AQ....`) xác thực trực tiếp qua **Gemini Developer API (`generativelanguage.googleapis.com/v1beta/models/{model}:generateContent`)** với header `x-goog-api-key` — không dùng `aiplatform.googleapis.com` (vốn trả `403 SERVICE_DISABLED` khi GCP project chưa bật Vertex AI API).
2. Google trả `404 NOT_FOUND` cho `gemini-2.5-flash` đối với người dùng mới và yêu cầu chuyển sang **`gemini-3.5-flash-lite`**.
3. Đã cập nhật `TripMate/.env`, `HttpLlmClient.java` và `AiProperties.java` sử dụng mặc định `gemini-3.5-flash-lite` và endpoint `generativelanguage.googleapis.com`.

## 2. Bằng chứng Live Smoke Test & Full-Stack E2E thực tế trên PostgreSQL 17
- **Smoke Test trực tiếp:** `POST https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent` → **`HTTP 200 OK`**, `{"ok": true, "city": "Đà Lạt"}` (`40` tokens).
- **Live E2E Request #1 (`POST /api/ai/options`):** **`HTTP 201`** (`12,336 ms`) — 3 phương án Đà Lạt khác biệt, lưu vào `ai_option_generations` trên PostgreSQL 17, trừ `1` Credit (`10 → 9`).
- **Live E2E Request #2 (`POST /api/ai/itineraries`):** **`HTTP 201`** (`7,411 ms`) — lịch trình chi tiết 2 ngày (`3.870.000 ₫` / `4.000.000 ₫`), lưu vào `ai_itineraries` trên PostgreSQL 17, trừ `2` Credits (`9 → 7`).
- **Read-Back & Apply to Trip:** **`HTTP 200` / `201`** (`0` Credit, tạo Trip `7` hoạt động trong `trip_activities`).
- **Bảo mật:** API Key chỉ lưu trong `TripMate/.env` (được `.gitignore`), không in ra log hoặc báo cáo.
