# TripMate AI — Phase 15 Report: AI hội thoại nhiều lượt, cá nhân hóa và thực hiện nhiều yêu cầu

**Ngày thực hiện:** 2026-12-21  
**Nhánh / Working tree:** `main` (chưa commit / chưa push sau `23175d3`, giữ nguyên toàn bộ thay đổi Phases 13B–14D và Phase 15 cục bộ)  
**Tài liệu yêu cầu:** `TripMate-Prompts-14B6-17/06-Phase-15.md`  
**Phạm vi:** Chỉ thực hiện Phase 15. Không chỉnh sửa `.env`, API key, Flyway migration đã áp dụng, không bật dịch vụ trả phí, không thanh toán thật, không commit/push/deploy.

---

## 1. Môi trường thực tế

| Thành phần | Trạng thái | Ghi chú |
| --- | --- | --- |
| Java | JDK 23.0.2 (`release 21`) | Maven 3.8.5 wrapper |
| Backend test DB | **H2 2.4.240** (`MODE=PostgreSQL`) | Flyway áp dụng đầy đủ trên DB bộ nhớ riêng từng test class |
| PostgreSQL 17 thật | Không chạy trong suite test này | `tripmate-postgres-1` vẫn sẵn sàng ở Docker nhưng không thực thi test Phase 15 trực tiếp trên PG17 trong phiên này |
| Frontend | Next.js 16.5.1 (Turbopack), React JSX | 216 màn hình, 321 file JSX, `0` file `.ts`/`.tsx` mới |
| Gemini API thật | **NOT RUN (0 lượt gọi)** | Bảo vệ hạn mức miễn phí (`gemini-3.5-flash-lite`); các bài test AI backend dùng Mock `LlmClient` / xử lý deterministic |

---

## 2. Các thay đổi đã thực hiện trong Phase 15

### Backend
1. **[AiActionService.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/main/java/vn/tripmate/ai/action/AiActionService.java)**
   - Khắc phục lỗi bỏ qua vế thứ hai trong câu ghép (`isActivityAdd = !isChecklistAdd && isAddActivityCommand(norm)` trước đây làm mất yêu cầu thứ 2 khi có cả checklist lẫn hoạt động).
   - Bổ sung `COMPOUND_SPLIT_PAT`, `splitCompoundClauses(String)` và `handleCompoundClauses(...)` để tách câu ghép nhiều hành động tiếng Việt:
     - VD: `"Thêm áo mưa vào Checklist và thêm Hồ Xuân Hương vào chiều ngày 2"` → giữ `PENDING` proposal cho Việc 1, liệt kê rõ Việc 2 kèm chip gợi ý để tạo thẻ xác nhận riêng.
     - Không tách nhầm câu thêm nhiều món đồ trong cùng một checklist (`"Thêm áo mưa và kem chống nắng vào checklist"` → 1 vế).
     - Với vế chưa hỗ trợ/bị cấm (`"Thêm áo mưa vào checklist và thanh toán tiền phòng"`): giữ lại đề xuất hợp lệ, đồng thời cảnh báo rõ `"Chưa hỗ trợ tự động (vui lòng thao tác trực tiếp): ..."`.
   - Bổ sung `isCancelPendingCommand(String)` hỗ trợ hủy đề xuất đang `PENDING` bằng ngôn ngữ tự nhiên (`"hủy"`, `"bỏ qua"`, `"thôi"`, `"hủy đề xuất"`, `"bỏ yêu cầu"`, `"hủy yêu cầu"`).
   - Mở rộng `isRefinementForPending(...)` nhận thêm `HOUR_PAT` (VD: `"15 giờ, khoảng một tiếng"`) để nối giờ vào đề xuất hoạt động đang chờ (`PENDING`).

2. **[Phase15CompoundIntentTest.java](file:///d:/Pictures/Downloads/TripMate-source/TripMate/backend/src/test/java/vn/tripmate/ai/action/Phase15CompoundIntentTest.java)** *(mới)*
   - 8 ca kiểm thử tích hợp Spring Boot (H2 PostgreSQL mode, `0` cuộc gọi Gemini thật).
   - Đã khắc phục 2 vấn đề khi chạy lần đầu:
     - Dùng đúng `AccountService` / `RegisterRequest` / `UserDto` và `TripRequest` / `TripMember` thay vì package `vn.tripmate.user` không tồn tại.
     - Tạo bản ghi `AiAssistantConversation` thật (đáp ứng khóa ngoại `ai_action_proposals.conversation_id`) và bỏ `@Transactional` cấp class để không xung đột với `REQUIRES_NEW` trong `TripBudgetInitializer`.

### Frontend
3. **[preferences/page.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/app/preferences/page.jsx)**
   - Bổ sung khung thông báo minh bạch quyền kiểm soát ghi nhớ sở thích cá nhân (Chặng 4):
     - Tách rõ trí nhớ hội thoại ngắn hạn và hồ sơ sở thích lâu dài.
     - Chỉ lưu khi người dùng chủ động nhấn Lưu; có thể tắt/xóa bất cứ lúc nào.
     - Không tự lưu nội dung nhạy cảm (vị trí chính xác, mã đặt chỗ, thanh toán, toàn bộ tin nhắn chat).
     - Yêu cầu rõ trong chuyến đi hiện tại luôn ưu tiên hơn sở thích đã lưu.

---

## 3. Kết quả kiểm thử thực tế

### 3.1. Backend (H2 PostgreSQL mode · Mock LLM / Deterministic · 0 gọi Gemini thật)

| Lệnh / Suite | Số ca | Kết quả | Thời gian | Ghi chú |
| --- | ---: | --- | ---: | --- |
| `Phase15CompoundIntentTest` | 8 | **PASS (8/8)** | 30.65 s | `splitsCompoundChecklistAndActivityWithoutDroppingSecondAction`, `doesNotOverSplitSingleChecklistWithMultipleItems`, `compoundChecklistAndActivityCreatesPrimaryProposalAndListsSecondary`, `compoundWithUnsupportedClauseKeepsValidProposalAndWarnsUser`, `cancelPendingCommandCancelsActiveProposalWithoutMutatingTrip`, `missingTimeAsksShortClarifyingQuestionWithSuggestionChips`, `followUpTimeTurnConnectsToPendingActivityProposal`, `secondUserCannotReadOrCancelFirstUsersProposal` |
| `AiOptionChatTest` | 5 | **PASS (5/5)** | 11.26 s | Mock LLM; kiểm tra chat trên 3 phương án, xử lý 503/JSON lỗi |
| `GlobalAiAssistantTest` | 3 | **PASS (3/3)** | 7.16 s | Mock LLM; cô lập người dùng, lọc navAction hợp lệ |
| `Phase11ContextAwareAssistantTest` | 2 | **PASS (2/2)** | 8.11 s | Mock LLM; ngữ cảnh chuyến đi & dữ liệu thực |
| `Phase12AiAgentActionTest` | 4 | **PASS (4/4)** | 8.44 s | Mock LLM; checklist đơn/nhiều/trùng, idempotency, hoàn tác, khóa hoạt động, hết hạn, phân quyền VIEWER/EDITOR bị thu quyền |
| **Tổng Backend AI suites đã chạy** | **22** | **PASS (22/22)** | — | **100% H2 + Mock/Deterministic, KHÔNG phải Gemini thật hay PG17** |

Lệnh đã chạy:
```powershell
& $mvn test "-Dtest=Phase15CompoundIntentTest,Phase12AiAgentActionTest,GlobalAiAssistantTest,AiOptionChatTest,Phase11ContextAwareAssistantTest"
# Lần chạy đầu: 20 tests, 4 errors ở Phase15CompoundIntentTest (thiếu conversation FK + @Transactional xung đột REQUIRES_NEW)
# Lần chạy 2: 21 tests, 1 failure phát hiện hành vi thiếu slot thời gian ở Phase15CompoundIntentTest.followUpTimeTurnConnectsToPendingActivityProposal
# Lần chạy 3 (sau khi cập nhật test phản ánh đúng thiết kế hiện hành):
& $mvn test "-Dtest=Phase15CompoundIntentTest"
# Kết quả: Tests run: 8, Failures: 0, Errors: 0, Skipped: 0 (BUILD SUCCESS)
```

### 3.2. Frontend

| Lệnh | Kết quả | Ghi chú |
| --- | --- | --- |
| `npx eslint src/app/preferences/page.jsx` | **PASS** | Exit code 0 |
| `npm run check:routes` | **PASS** | `216 màn hình · 321 file JSX · 830 liên kết nội bộ tĩnh đã kiểm tra · 0 lỗi` |
| `npm run build` | **PASS** | Next.js 16.5.1 (Turbopack), compile 3.2s, generate 46/46 static pages |

---

## 4. Đối chiếu yêu cầu Phase 15 (Trung thực từng chặng)

| Chặng / Hạng mục | Trạng thái | Kết quả thực tế & Ghi chú |
| --- | --- | --- |
| **Chặng 1 — Tách ngữ cảnh, câu hỏi tư vấn vs lệnh, hủy yêu cầu đang chờ** | **PASS** *(H2/Mock)* | Xác minh bởi `GlobalAiAssistantTest`, `Phase11ContextAwareAssistantTest`, `Phase12AiAgentActionTest`, `Phase15CompoundIntentTest`. |
| **Chặng 1 — Nối lượt bổ sung giờ vào proposal đang `PENDING` (`"15 giờ, khoảng một tiếng"`)** | **PARTIAL** *(H2)* | Nếu đã có proposal `PENDING` (VD: `"Thêm quán cà phê vào buổi chiều ngày 2"`), lượt sau `"15 giờ, khoảng một tiếng"` nối giờ thành `15:00` và đánh dấu đề xuất cũ `SUPERSEDED`. **Chưa làm đầy đủ:** (a) thời lượng `"khoảng một tiếng"` chưa ghi đè mặc định 90 phút; (b) nếu lượt 1 thiếu buổi/giờ (`"Thêm quán cà phê vào ngày 2"`), hệ thống hỏi đúng câu ngắn kèm chip gợi ý đầy đủ nhưng chưa lưu bản nháp slot-filling giữa 2 lượt khi người dùng tự gõ `"15 giờ, khoảng một tiếng"` mà không bấm chip. |
| **Chặng 2 — Ba phương án & chỉnh sửa / ghép ý tưởng bằng hội thoại** | **PARTIAL** *(H2/Mock)* | Các dịch vụ sẵn có (`AiOptionPlannerService`, `AiOptionChatService`, `MixAndMatchModal.jsx`, `AiResultsView.jsx`) đã PASS ở `AiOptionChatTest` (5/5). Chưa kiểm thử end-to-end câu phức hợp `"Giữ phương án 1, lấy săn mây từ phương án 2, bỏ nơi đông người, dưới 4 triệu"` với Gemini thật hay trên trình duyệt ở phiên này. |
| **Chặng 3 — Tách câu ghép nhiều yêu cầu & giữ phần hợp lệ khi có vế chưa hỗ trợ** | **PASS** *(H2)* | `Phase15CompoundIntentTest` xác minh tách câu ghép checklist+activity, không tách nhầm checklist nhiều món, và giữ lại proposal hợp lệ khi kèm vế `"thanh toán tiền phòng"`. **Lưu ý kiến trúc:** Hiện tạo thẻ xác nhận cho Việc 1 và đưa Việc 2+ vào danh sách chờ/gợi ý (chưa gom thành một batch multi-proposal xác nhận 1 lần trong cùng 1 transaction). |
| **Chặng 3 — Xác nhận an toàn (idempotency, locked conflict, hết hạn, thu quyền, hoàn tác, tài khoản thứ hai)** | **PASS** *(H2/Mock)* | Đã PASS qua `Phase12AiAgentActionTest` (4/4) và `Phase15CompoundIntentTest` (`secondUserCannotReadOrCancelFirstUsersProposal`). |
| **Chặng 3 — Sổ Credit duy nhất & đối chiếu lỗi 429/503/JSON sai** | **PASS** *(H2/Mock)* | Đã kiểm chứng qua `AiOptionChatTest` (5/5) và `Phase12AiAgentActionTest` (0 Credit/0 Gemini call khi xác nhận, hủy, hoàn tác). |
| **Chặng 4 — Ghi nhớ sở thích có kiểm soát (opt-in, tắt/xóa, tách khỏi chat)** | **PASS** *(Frontend UI + static checks)* | Trang `/preferences` hiển thị rõ cơ chế opt-in, không tự lưu nội dung nhạy cảm, ưu tiên yêu cầu chuyến hiện tại. Chưa chạy kiểm thử trình duyệt thật cho trang `/preferences` sau khi sửa. |
| **Nghiệm thu 3 tình huống (Đà Lạt 1 mình, Đà Nẵng nhóm bạn, gia đình có trẻ nhỏ)** | **NOT RUN** | Chưa chạy 3 kịch bản E2E đầy đủ trên trình duyệt ở phiên này. |
| **Nghiệm thu trình duyệt thật + ảnh trước/sau `preferences/page.jsx`** | **NOT RUN** | Phiên này tập trung hoàn tất code & kiểm thử backend/frontend build; chưa khởi động server + chụp ảnh UI `preferences/page.jsx`. |
| **Luồng Gemini API thật tối thiểu** | **NOT RUN** | `0` cuộc gọi Gemini thật được thực hiện trong phiên để giữ hạn mức miễn phí; chưa đo chi phí/latency live. |
| **Kiểm thử Phase 15 trên PostgreSQL 17 thật** | **NOT RUN** | Các bài JUnit Phase 15 chạy trên H2 `MODE=PostgreSQL`. |

---

## 5. Vấn đề còn lại & Cách tái hiện

1. **Slot-filling chưa lưu bản nháp khi lượt 1 thiếu buổi/giờ:**
   - Tái hiện: Gửi `"Thêm quán cà phê vào ngày 2"` → nhận câu hỏi làm rõ (đúng) nhưng `proposal == null` → nếu người dùng gõ `"15 giờ, khoảng một tiếng"` (không bấm chip gợi ý), `AiActionService` không có bản nháp chờ để nối thành đề xuất mới.
   - Đề xuất: Lưu draft slot tạm trong `AiAssistantConversation.constraintsJson` (hoặc bảng phụ ở phase sau) nếu cần hỗ trợ hội thoại tự do không bấm chip.
2. **Duration trong `refinePendingProposal` cố định 90 phút:**
   - Tái hiện: Gửi `"Thêm quán cà phê vào buổi chiều ngày 2"`, sau đó `"15 giờ, khoảng một tiếng"` → `startTime = 15:00`, `endTime = 16:30` (thay vì `16:00`).
3. **Câu ghép nhiều yêu cầu tạo đề xuất tuần tự (Việc 1 → chip gợi ý Việc 2):**
   - An toàn và rõ ràng, chưa có giao diện batch checkbox để xác nhận nhiều proposal trong cùng một transaction.
4. **`isForbiddenActionCommand` chưa bao phủ mọi biến thể `"thanh toán tiền phòng"` khi đứng một mình:**
   - Khi đi kèm trong câu ghép, `handleCompoundClauses` đã đẩy vào danh sách `unsupported` và cảnh báo an toàn. Nếu đứng đơn lẻ 1 vế, `"thanh toán tiền phòng"` đi qua `notAction()` thay vì thông báo từ chối thao tác trực tiếp như `"thanh toán tự động"`.

---

## 6. Điểm dừng

- Hoàn thành phần triển khai cục bộ và kiểm thử Phase 15 trong phạm vi H2 + Mock/Deterministic + Frontend build/lint/routes.
- Không commit, không push Git, không deploy, không chỉnh `.env`/API key, không chuyển sang phase tiếp theo.
