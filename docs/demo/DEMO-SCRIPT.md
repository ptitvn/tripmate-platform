# TripMate AI — Kịch bản trình diễn 7 phút (`DEMO-SCRIPT.md`)

> **Mục tiêu:** Trình bày rõ luồng khép kín từ ý tưởng → AI 3 phương án → hội thoại điều chỉnh → quản lý chuyến đi (bản đồ, lưu trú, checklist, chia tiền) → quản trị & quyền riêng tư.  
> **Lưu ý trung thực:** Nếu Internet hoặc Gemini chậm/chạm hạn mức, chuyển sang **Lịch trình đã lưu sẵn** và nêu rõ với giám khảo: *"Đây là kết quả đã được tạo trước bằng Gemini và lưu trong PostgreSQL để đảm bảo mạch trình diễn."* Tuyệt đối không giả lập gọi AI live thành công.

---

## 0:00 – 0:30 · Đặt vấn đề (30 giây)
- **Màn hình:** `/` (Homepage)
- **Thao tác:** Chỉ thanh tìm kiếm / Hero trên trang chủ.
- **Lời nói:**  
  *"Khi lập kế hoạch du lịch nhóm ở Việt Nam, người dùng thường phải mở nhiều ứng dụng rời rạc: hỏi gợi ý trên chat, dò bản đồ, tìm chỗ ở, ghi Excel chia tiền và nhắc hành lý. TripMate AI gom toàn bộ quy trình đó vào một Workspace duy nhất với dữ liệu thực tế lưu trên PostgreSQL, lấy Gemini làm trợ lý nhưng luôn đặt kiểm soát quyền và chi phí ở Backend."*
- **Kết quả mong đợi:** Trang chủ hiển thị ảnh thật địa danh Việt Nam (Wikimedia Commons WebP cục bộ), nút CTA `Lên kế hoạch cùng AI`.

---

## 0:30 – 2:30 · Tạo & so sánh 3 phương án AI (2 phút)
- **Màn hình:** `/app/ai-planner`
- **Dữ liệu chuẩn bị:** Chuyến đi **Đà Lạt 3N2Đ**, **2 người**, ngân sách **4.000.000 ₫**, ưu tiên yên tĩnh & quán cà phê. *(Dự phòng: mở sẵn một bản tạo đã lưu trong lịch sử `Mở lại miễn phí (0 Credit)`.)*
- **Thao tác:**
  1. Bấm `Bắt đầu khảo sát AI` → cho thấy tóm tắt thông số bên phải (0 Credit ở bước khảo sát).
  2. Chuyển tới **3 phương án** (tạo mới nếu quota ổn, hoặc bấm mở lại bộ đã lưu từ lịch sử — nêu rõ là dữ liệu đã lưu).
  3. Bật so sánh 2–3 phương án (`AiResultsView.jsx`), chỉ rõ chi phí ước tính, nhịp độ, ưu điểm và đánh đổi.
- **Lời nói:**  
  *"Bước khảo sát hoàn toàn 0 Credit. Hệ thống sinh 3 phương án khác nhau về nhịp độ, trải nghiệm và dự toán để người dùng so sánh thay vì áp đặt một lịch trình duy nhất. Các con số chi phí được tính minh bạch và ghi rõ là dự toán tham khảo."*
- **Kết quả mong đợi:** 3 thẻ phương án rõ ràng, thấy rõ số AI Credits hiện tại trong Topbar/Planner.

---

## 2:30 – 3:30 · Chỉnh sửa bằng hội thoại & thao tác an toàn (1 phút)
- **Màn hình:** `/app/ai-planner` (phần phương án) & nút tròn trợ lý **Hỏi TripMate** góc phải
- **Thao tác:**
  1. Nhấn `Hỏi AI nên chọn phương án nào?` hoặc gõ yêu cầu ghép/điều chỉnh ngắn trên phương án.
  2. Mở trợ lý góc phải trong một chuyến đi thử, gõ:  
     `Thêm áo mưa vào Checklist và thêm Hồ Xuân Hương vào chiều ngày 2`
  3. Cho giám khảo thấy AI **tách yêu cầu thành Việc 1 (thẻ xác nhận)** và **Việc 2 (gợi ý xử lý tiếp)** — **chưa tự ghi DB** cho đến khi người dùng bấm `Xác nhận`.
  4. Nhấn **F5** để chứng minh thẻ đề xuất vẫn giữ nguyên trạng thái, sau đó bấm `Xác nhận` (hoặc `Bỏ yêu cầu` / `Hoàn tác`).
- **Lời nói:**  
  *"AI chỉ đề xuất hành động; Backend kiểm tra quyền, khóa hoạt động, xung đột giờ, hết hạn và chống nhấp đôi bằng idempotency key. Mở chat, xác nhận, hủy hoặc hoàn tác đều tốn 0 AI Credit."*
- **Kết quả mong đợi:** Dữ liệu chỉ thay đổi sau khi xác nhận; hoàn tác gỡ đúng mục vừa thêm.

---

## 3:30 – 4:30 · Bản đồ & Chỗ ở (1 phút)
- **Màn hình:** `/app/map` → `/app/stays`
- **Thao tác:**
  1. Trên `/app/map`, tìm `"Hồ Tuyền Lâm"` (hoặc một điểm ngoài danh mục) → chỉ rõ phân tách kết quả **TripMate PostgreSQL** và **OpenStreetMap Nominatim** (ghi nguồn `© OpenStreetMap contributors`).
  2. Nhấn marker/kết quả → mở form `Thêm vào chuyến đi` (chọn ngày 2, giờ bắt đầu/kết thúc, cảnh báo trùng lịch).
  3. Chuyển `/app/stays`, nhập **Đà Lạt · 4 khách · 2 phòng · 3 đêm** → cho thấy 4 nền tảng được phép (`Booking.com`, `Agoda`, `Traveloka`, `Expedia`) và ghi chú minh bạch *"mở liên kết không đồng nghĩa với đã đặt phòng"*.
- **Lời nói:**  
  *"Bản đồ không bịa tọa độ bằng LLM; chỗ ở chỉ mở HTTPS trên tên miền được phép để người dùng tự kiểm tra giá thật và đặt phòng bên ngoài, sau đó lưu lại vào chuyến đi để theo dõi chi phí."*
- **Kết quả mong đợi:** Thấy đúng nguồn dữ liệu bản đồ, ngày/khách/phòng truyền vào URL đặt phòng.

---

## 4:30 – 5:30 · Chia tiền nhóm & Checklist (1 phút)
- **Màn hình:** `/app/split` → `/app/checklist`
- **Dữ liệu chuẩn bị:** Khoản chi **100.000 ₫** chia đều cho 3 thành viên (`[33.334, 33.333, 33.333]`).
- **Thao tác:**
  1. Mở `/app/split?tripId=...` → chỉ tổng chi, số dư từng thành viên và gợi ý chuyển khoản tối giản (tổng ròng luôn bằng `0 ₫`).
  2. Mở `/app/checklist` → cho thấy bộ lọc `Quá hạn`, số lượng món đồ, mục đã thêm từ AI.
- **Lời nói:**  
  *"Hệ thống chia tiền dùng số nguyên VND và phân bổ phần dư để không bị lệch đồng lẻ. Tổng công nợ ròng của nhóm luôn bằng 0."*
- **Kết quả mong đợi:** Số tiền định dạng `tabular-nums`, rõ người cần trả/được nhận.

---

## 5:30 – 6:30 · Admin & Quyền riêng tư (1 phút)
- **Màn hình:** `/preferences` → `/admin` (đăng nhập bằng tài khoản `ADMIN`)
- **Thao tác:**
  1. Trên `/preferences`, chỉ khung kiểm soát ghi nhớ sở thích cá nhân (opt-in, có thể tắt/xóa, tách riêng khỏi chat).
  2. Mở `/admin`: trình bày KPI thật, biểu đồ SVG từ PostgreSQL, quản lý người dùng phân trang, quản lý địa điểm/ảnh (35/35 WebP đã xác minh), bảng theo dõi hạn mức AI (`450 req/ngày`, `12 rpm`) và công tắc tạm dừng AI khẩn cấp.
  3. (Tùy chọn nếu kịp giờ) Nhắc ngắn rằng tài khoản `USER` truy cập `/admin` sẽ bị chặn (`403`), và `VIEWER` trên chuyến đi không được sửa checklist/hoạt động.
- **Lời nói:**  
  *"Mọi API quản trị và dữ liệu cá nhân đều kiểm tra quyền ở Spring Security/Backend, không chỉ ẩn nút trên giao diện. Admin có thể tạm dừng AI ngay lập tức để kiểm soát chi phí."*
- **Kết quả mong đợi:** Số liệu thống nhất với DB thật, không lộ email/token/chat cá nhân trong Analytics.

---

## 6:30 – 7:00 · Kết luận (30 giây)
- **Lời nói:**  
  *"TripMate AI là một Modular Monolith hoàn chỉnh gồm Next.js (React JSX), Spring Boot Java 21, PostgreSQL 17 với 19 migration Flyway và Gemini tích hợp lớp kiểm soát chi phí/xác nhận an toàn. Điểm nhấn của nhóm không chỉ là gọi AI, mà là biến đầu ra AI thành dữ liệu chuyến đi đáng tin cậy, dễ chỉnh sửa, có phân quyền và hoàn tác được. Em xin cảm ơn hội đồng và sẵn sàng trả lời câu hỏi."*

---

## Phương án dự phòng khi mạng yếu / Gemini gặp 429 hoặc 503
1. **Không** gọi lặp lại `Tạo 3 phương án` nếu gặp cảnh báo giới hạn tốc độ.
2. Vào `/app/ai-planner` → mục **Các bộ 3 phương án đã tạo** → mở bản **Đà Lạt 3N2Đ** đã lưu sẵn (`0 Credit`).
3. Nêu rõ: *"Do mạng/hạn mức API miễn phí lúc này, em mở lại bộ phương án đã được Gemini sinh trước đó và lưu trong PostgreSQL."*
4. Các tính năng còn lại (hội thoại thêm checklist/hoạt động từ `AiActionService`, xác nhận/hoàn tác, bản đồ DB nội bộ, chia tiền, checklist, Admin) **chạy hoàn toàn cục bộ 0 gọi Gemini**.
