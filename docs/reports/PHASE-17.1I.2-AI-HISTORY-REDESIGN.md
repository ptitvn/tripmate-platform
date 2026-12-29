# Phase 17.1I.2 – Báo cáo Redesign Lịch sử Trò chuyện AI (`PHASE-17.1I.2-AI-HISTORY-REDESIGN.md`)

**Ngày hoàn tất:** 2026-12-23  
**Nhánh làm việc:** `hardening/production-readiness`  
**Trạng thái:** **PASS**

---

## 1. Nguyên nhân lỗi CSS & Bố cục trước đó
1. **Hai Header chồng nhau:** `TripMateChat.jsx` vẫn render Header chính phía trên khi chuyển sang `AssistantHistoryPanel`, khiến panel có hai thanh tiêu đề liên tiếp.
2. **Xung đột CSS & Card phẳng:** `TripMateChat.css` cũ dùng class toàn cục, chưa tách vùng mở hội thoại và menu thao tác bằng CSS Grid 3 cột (`38px` icon / `1fr` nội dung 3 dòng / `34px` menu `•••`), và hiển thị 2 nút sửa/xóa nằm sát nhau.
3. **Thiếu nhóm 30 ngày & trạng thái Loading/Empty/No-results/Error đồng bộ:** Chưa có skeleton loading, empty state, modal xác nhận xóa chuẩn Design System, hay lọc Markdown thô ở dòng xem trước.

## 2. Các thành phần đã nâng cấp
- **Single History Header & Controls ([AssistantHistoryPanel.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/ai/AssistantHistoryPanel.jsx), [TripMateChat.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/ai/TripMateChat.jsx)):**
  - Khi mở Lịch sử, chuyển sang Header đơn `72px` nền trắng (`ArrowLeft` quay lại, tiêu đề `Lịch sử trò chuyện` `19px`, nút `X` đóng).
  - Thanh tìm kiếm `46px` (`border-radius: 14px`, nền `#F6F8F8`, icon Search bên trái, nút xóa từ khóa bên phải, debounce `300ms`, không gọi Gemini).
  - Nút `Cuộc trò chuyện mới` (`44px`, nền `#EAF7F4`, bo góc `12px`) đặt ngay dưới thanh tìm kiếm.
- **Nhóm thời gian & Conversation Item ([assistant-context.js](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/lib/assistant-context.js), [GlobalAiAssistant.module.css](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/ai/GlobalAiAssistant.module.css)):**
  - Phân 5 nhóm không trùng lặp: `Hôm nay`, `Hôm qua`, `7 ngày qua`, `30 ngày qua`, `Trước đó` (ẩn nhóm rỗng).
  - Item gồm icon `MessageSquare` `38x38px` nền `#EAF7F4`, tiêu đề 1 dòng (`ellipsis`), nội dung xem trước tối đa 2 dòng (`-webkit-line-clamp: 2`, đã làm sạch ký tự Markdown thô), thời gian tương đối tiếng Việt (`Vừa xong`, `5 phút trước`, `2 giờ trước`, `dd/MM/yyyy`), tách biệt vùng mở hội thoại và nút menu `•••` (không lồng `<button>` trong `<button>`).
- **Menu ba chấm, Đổi tên & Xác nhận Xóa:**
  - Menu `•••` render qua `createPortal(..., document.body)` (không bị cắt bởi overflow, đóng khi click ngoài hoặc `ESC`), gồm `Đổi tên` và `Xóa cuộc trò chuyện` (không tạo nút Ghim/Lưu trữ giả vì backend chưa có cột tương ứng).
  - Đổi tên trực tiếp trên item: tự động focus & `select()`, `Enter` lưu qua `PATCH /api/ai/assistant/conversations/{id}`, `Escape` hủy, kiểm tra rỗng tiếng Việt.
  - Modal xác nhận xóa (`Xóa cuộc trò chuyện?`, hiển thị tên cuộc trò chuyện, `"Hành động này không thể hoàn tác."`, `"Hủy"`, nút đỏ `"Xóa cuộc trò chuyện"`).
- **Đầy đủ 4 trạng thái:** Loading (4 skeleton items), Empty (`Chưa có cuộc trò chuyện nào` + nút `Bắt đầu trò chuyện`), No Results (`Không tìm thấy cuộc trò chuyện phù hợp.` + `Xóa bộ lọc`), và Error (thông báo thân thiện + `Thử lại`).

## 3. Danh sách file đã sửa
- `frontend/src/lib/assistant-context.js`
- `frontend/src/components/ai/GlobalAiAssistant.module.css`
- `frontend/src/components/ai/AssistantHistoryPanel.jsx`
- `frontend/src/components/ai/TripMateChat.jsx`
- `frontend/tests/assistant-ui.test.mjs`

## 4. Kết quả kiểm thử thực tế
- **`npm test`:** `35/35 PASS` (gồm test `groupConversationsByDate` 5 nhóm & `formatRelativeTimeVi`).
- **`npm run check:routes`:** `216 màn hình · 341 file JSX · 844 liên kết nội bộ tĩnh · 0 lỗi`.
- **`npm run lint`:** `0 errors` (`229 warnings` sẵn có ở `src/screens/`).
- **`npm run build`:** `PASS` (`51/51` trang — chạy trước chỉnh sửa nhỏ làm sạch ký tự `*`/`#` trong `previewText` của `AssistantHistoryPanel.jsx`).
- **Playwright Verification (`phase171i2-verify.mjs` trên `:8080` + `:3000`):** `PHASE_171I2_VERIFY_PASSED` (`searchBoxHeight=46px`, `titleEllipsis="ellipsis"`, `previewLineClamp="2"`, `headerCount=1`, kiểm tra `360px`, `390px`, `768px`, `1366px`, `1440px`, `1920px`, 0 overflow, 0 `pageerror`, 0 HTTP 500).
- **Ảnh chụp kiểm chứng:** `phase17-1i-history-1440.png` (trước khi chỉnh sửa) và `phase17-1i2-empty-history-1440.png`, `phase17-1i2-history-1440.png`, `phase17-1i2-search-1440.png`, `phase17-1i2-menu-1440.png`, `phase17-1i2-rename-1440.png`, `phase17-1i2-delete-modal-1440.png`, `phase17-1i2-mobile-history-390.png` (sau khi chỉnh sửa).
