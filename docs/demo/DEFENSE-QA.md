# TripMate AI — 10 câu hỏi phản biện & câu trả lời ngắn (`DEFENSE-QA.md`)

> Tất cả câu trả lời bám trực tiếp vào mã nguồn thực tế trong repo. Không bịa số liệu người dùng, doanh thu hoặc độ chính xác.

---

### 1. Hệ thống cá nhân hóa lịch trình như thế nào và tránh suy diễn sai ra sao?
Người dùng có hồ sơ sở thích riêng (nhịp độ, mức độ đông đúc, ẩm thực, dị ứng, di chuyển) tại [preferences/page.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/app/preferences/page.jsx), lưu qua `AiPhase05Service`. Trí nhớ ngắn hạn của từng cuộc trò chuyện được tách riêng khỏi sở thích lâu dài; người dùng chủ động bật/tắt/xóa hồ sơ và yêu cầu cụ thể trong chuyến đi hiện tại luôn có ưu tiên cao hơn sở thích mặc định.

### 2. Nếu Gemini AI bị lỗi 429, 503 hoặc timeout thì ứng dụng xử lý ra sao?
Toàn bộ cuộc gọi AI đi qua [HttpLlmClient.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/ai/provider/HttpLlmClient.java) và [AiCostGuardService.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/ai/service/AiCostGuardService.java):
- Khi gặp `HTTP 429`: **không** retry dồn dập mà kích hoạt cooldown ngay và trả thông báo thân thiện.
- Khi gặp `503` (tối đa 3 lần thử gồm cả backoff): tự chuyển sang model miễn phí dự phòng `gemini-3-flash-preview` nếu dùng endpoint Gemini Developer API mặc định.
- Nếu thất bại, thông báo rõ AI Credit **không** bị trừ và các chức năng chuyến đi, bản đồ, chia tiền vẫn hoạt động bình thường.

### 3. Dữ liệu địa điểm và tọa độ có bị AI “bịa” không?
Không. Tọa độ và thông tin địa điểm đến từ bảng `destinations` (35 địa danh Việt Nam đã xác minh kèm 35 ảnh `.webp` Wikimedia Commons riêng biệt trong `frontend/src/data/destination-images-manifest.json`). Khi tìm ngoài danh mục, [PlaceSearchService.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/destination/service/PlaceSearchService.java) gọi Google Places (nếu cấu hình key) hoặc OpenStreetMap Nominatim (miễn phí, có `User-Agent`, cache 5 phút, ghi nguồn `© OpenStreetMap contributors`), dự phòng cuối là liên kết tìm kiếm trực tiếp trên Google Maps.

### 4. Nhóm kiểm soát chi phí AI như thế nào để không vượt gói miễn phí?
[AiProperties.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/ai/config/AiProperties.java) và [AiCostGuardService.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/ai/service/AiCostGuardService.java) giới hạn toàn hệ thống mặc định `450` request/ngày (đếm cả retry), `12` request/phút, reset theo múi giờ `America/Los_Angeles`, và giới hạn chat/người/ngày (`10` tin mặc định). Các tác vụ đọc dữ liệu nội bộ, mở lại lịch sử, xác nhận/hủy/hoàn tác đề xuất đều **0 lượt gọi Gemini**.

### 5. Làm sao ngăn người dùng này đọc hoặc sửa dữ liệu chuyến đi của người khác?
Phân quyền được thực thi ở Backend qua [SecurityConfig.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/config/SecurityConfig.java) và `TripAuthorizationService` (`requireView` / `requireEdit`). Mọi API Trip, Checklist, Budget, Accommodation, AI Proposal đều đối chiếu `userId` và vai trò (`OWNER` / `EDITOR` / `VIEWER`). Với Google OAuth2, [GoogleOAuthAccountService.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/account/GoogleOAuthAccountService.java) tra cứu chặt chẽ theo `(provider, issuer, subject)` và **không** tự gộp tài khoản trùng email.

### 6. AI Agent có thể tự ý sửa Database hoặc xóa dữ liệu khi người dùng chat không?
Không. [AiActionService.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/ai/action/AiActionService.java) luôn tạo bản xem trước `AiActionProposal` ở trạng thái `PENDING` (hạn 15 phút, gắn `sourceVersion`, khóa `conversation_id`). Các thao tác nhạy cảm (thanh toán, chuyển tiền, đặt phòng, xóa chuyến đi/tài khoản, đổi quyền) bị từ chối hoặc tách ra cảnh báo. Khi người dùng bấm `Xác nhận`, server kiểm tra lại quyền, khóa hoạt động, hết hạn và `idempotencyKey` để tránh ghi trùng khi nhấp đôi.

### 7. Số dư AI Credits được bảo toàn ra sao khi có lỗi hoặc bấm lặp?
Hệ thống dùng sổ cái giao dịch duy nhất [AiCreditTransaction.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/ai/entity/AiCreditTransaction.java). Các thao tác miễn phí (khảo sát, xem lịch sử, mở chat xác định dữ liệu, xác nhận/hủy/hoàn tác hành động) tốn `0 Credit`. Mọi request ghi dữ liệu đi qua CSRF token (`frontend/src/lib/csrf.js`, [api-client.js](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/lib/api-client.js)) và không tự động retry request mutating.

### 8. Thuật toán chia tiền nhóm xử lý số tiền lẻ (ví dụ 100.000 ₫ / 3 người) như thế nào?
[ExpenseSplitEngine.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/finance/service/ExpenseSplitEngine.java) dùng số nguyên `long` VND (không dùng `double`/floating-point) và phân bổ phần dư để `100.000 ₫` chia đều 3 người ra `[33.334, 33.333, 33.333]`. Sau đó [SettlementCalculator.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/settlement/SettlementCalculator.java) tối giản số giao dịch chuyển khoản và đảm bảo tổng ròng toàn nhóm luôn bằng `0 ₫`.

### 9. Dự án được kiểm thử như thế nào? Có tách biệt Mock và dữ liệu thật không?
Có. Các test tự động Backend chạy bằng JUnit/Spring Boot trên H2 `MODE=PostgreSQL` (nhiều bài AI dùng Mock `LlmClient` để không đốt quota Gemini), kiểm chứng logic nghiệp vụ, CSRF, OAuth, phân quyền, chi phí, chia tiền và câu ghép Phase 15. Cơ sở dữ liệu PostgreSQL 17 thật được kiểm chứng riêng về Flyway V1–V19 và backup/restore sang DB tạm. Frontend kiểm tra bằng ESLint, `scripts/check-routes.mjs` (321 file JSX, 830 liên kết nội bộ) và `next build`.

### 10. Hạn chế hiện tại và hướng phát triển sau buổi bảo vệ?
- **Hạn chế hiện tại (trung thực):** Chưa cấu hình máy chủ SMTP để gửi email quên mật khẩu thật; chưa mua VPS/domain nên Backend đang chạy local (Vercel mới là preview Frontend); slot-filling tự do khi lượt 1 thiếu buổi/giờ và batch xác nhận nhiều hành động cùng 1 transaction có thể nâng cấp thêm.
- **Hướng phát triển:** Bật SMTP sản xuất, triển khai Backend HTTPS + Redis/shared rate-limit nếu mở rộng nhiều instance, hoàn thiện batch multi-proposal trong `AiActionService`, bổ sung kiểm thử tải và tích hợp đặt phòng đối tác chính thức khi có hợp đồng API.
