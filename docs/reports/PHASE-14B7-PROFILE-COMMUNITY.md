# BÁO CÁO PHASE 14B.7 – HỒ SƠ, THÔNG BÁO VÀ CỘNG ĐỒNG

**Ngày thực hiện:** 21/12/2026  
**Môi trường kiểm thử:**
- Frontend: Next.js 16.5.1 (React JSX thuần, `0` file `.ts`/`.tsx`) tại `http://localhost:3000`
- Backend: Spring Boot 4.1.2 (Java 23.0.2) tại `http://localhost:8080`
- Database thật (E2E): **PostgreSQL 17** (`tripmate-postgres-1`, healthy)
- Ràng buộc tuân thủ: Giữ nguyên CSRF, phân quyền, AI Credits, `.env`, API Keys, không bật thanh toán thật, **không commit / không push Git / không deploy / không xóa dữ liệu có sẵn**.

---

## 1. Xác nhận trạng thái Phase 14B.6 & Audit trước khi sửa

- **Phase 14B.6:** Đã xác nhận hoàn tất và ghi nhận đầy đủ tại `docs/reports/PHASE-14B6-FINANCE-CHECKLIST.md` (`12/12` test Maven H2 PASS, `15/15` responsive PASS, `100.000 ₫` chia đều `[33334, 33333, 33333]`, đối soát về `0 ₫`, chặn tính trùng khách sạn `409`).
- **Audit Phase 14B.7:**
  - `ProfileContent.jsx` & `SettingsContent.jsx`: Đã có trạng thái thay đổi chưa lưu, `refreshUser()`, không chứa thuật ngữ nội bộ (`PostgreSQL`, `Sidebar`, `MVP`, `Topbar`, `PublicHeader`). Bổ sung thêm **bộ đếm ký tự giới thiệu ngắn (`length/300`)**.
  - `notifications/page.jsx`: Đang hiển thị danh sách phẳng, chưa gom theo **Hôm nay / Hôm qua / Trước đó** và chưa gắn **liên kết mở trực tiếp đối tượng** từ `referenceType` / `referenceId`.
  - `CommunityContent.jsx`: Đã có snapshot an toàn phía backend (`CommunityItinerarySnapshot`), nhưng giao diện chưa hiển thị **danh sách đối chiếu quyền riêng tư trước khi xuất bản**, chưa truyền `imageUrl={p.coverImageUrl}` cố định `variantIndex={0}`, chưa có nút **Chia sẻ liên kết**, chưa có nút **Gỡ bài** cho chủ bài và đang hardcode lý do báo cáo `'Nội dung không phù hợp'`.

---

## 2. File đã thay đổi

1. **[ProfileContent.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/features/ProfileContent.jsx)**
   - Bổ sung bộ đếm ký tự `form.bio.length/300` cho phần Giới thiệu ngắn.
2. **[notifications/page.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/app/notifications/page.jsx)**
   - Gom thông báo theo 3 nhóm: **Hôm nay**, **Hôm qua**, **Trước đó** kèm số lượng từng nhóm.
   - Bổ sung helper `resolveNotifHref(n)` chuyển thẳng tới đúng đối tượng (`tripId` → `/app/trips/${id}`, `TASK`/`CHECKLIST` → `/app/checklist?tripId=${id}`, `FINANCE`/`EXPENSE`/`SETTLEMENT` → `/app/split?tripId=${id}`, `BUDGET` → `/app/budget?tripId=${id}`), tự động đánh dấu đã đọc khi mở.
3. **[CommunityContent.jsx](file:///d:/Pictures/Downloads/TripMate-source/TripMate/frontend/src/components/features/CommunityContent.jsx)**
   - Đồng bộ ảnh bìa `imageUrl={p.coverImageUrl}`, `variantIndex={0}`.
   - Bổ sung **khối kiểm soát quyền riêng tư trước khi công khai** (liệt kê rõ trường được công khai vs bị loại bỏ).
   - Bổ sung nút **Chia sẻ** (sao chép URL bài viết), nút **Gỡ bài** dành riêng cho chủ bài (`user.id === selectedPost.authorId`, có xác nhận) và **form nhập lý do báo cáo** gửi thật tới hàng đợi Admin.

---

## 3. Kết quả kiểm thử

### A. Frontend tĩnh & Build
- `eslint` (`ProfileContent.jsx`, `CommunityContent.jsx`, `notifications/page.jsx`): **PASS** (`0 errors`, `0 warnings`)
- `npm run check:routes`: **PASS** (`216` màn hình · `321` file JSX · `832` liên kết nội bộ tĩnh · `0` lỗi)
- `npm run build`: **PASS** (`46/46` trang tĩnh)

### B. Kiểm thử nghiệm thu 3 tài khoản (A, B, C) trên PostgreSQL 17 + Chrome (`verify-phase14b7.mjs`)
*(Sử dụng 3 tài khoản thử nghiệm cô lập `p14b7-a/b/c-*@tripmate.local` — không chạm dữ liệu hiện có)*

| Ca kiểm thử | Trạng thái | Kết quả thực tế |
| --- | --- | --- |
| Đăng ký 3 tài khoản A, B, C | **PASS** | `A: 201`, `B: 201`, `C: 201` |
| A sửa tên (`Nguyễn An QA 655`), thành phố (`Đà Nẵng`), bio → đăng xuất → đăng nhập lại | **PASS** | `patch: 200`, `nameMatches: true`, `cityMatches: true`; đồng bộ đúng trên Sidebar, Topbar & Profile |
| A lưu tùy chọn nhận thông báo (`taskRemindersEnabled=false`, `aiAlertsEnabled=false`) | **PASS** | `put: 200`, đọc lại sau reload giữ nguyên đúng trạng thái |
| A tạo chuyến riêng có ghi chú bí mật & mã đặt phòng, rồi xuất bản snapshot cộng đồng | **PASS** | `publish: 201` |
| B đọc bài công khai — kiểm tra **không rò rỉ dữ liệu riêng tư** | **PASS** | `leakedEmail: false`, `leakedPrivateNote: false`, `leakedBookingCode: false` |
| B sao chép hành trình công khai & gửi báo cáo | **PASS** | `copy: 201`, `report: 200` |
| B cố gắng xóa bài của A | **PASS** | Bị chặn (`cannotDeleteOthersPost: true`) |
| C (ngoài nhóm) cố đọc chuyến đi & ghi chú riêng của A | **PASS** | `tripRead: 404`, `notesRead: 404` (`blockedProperly: true`) |
| Responsive Overflow (4 trang × 5 viewport `360px`–`1440px`) | **PASS** | **20/20 PASS**, `0` page error |
| Ảnh chụp màn hình thực tế | **PASS** | `phase14b7-profile-1440.png`, `phase14b7-notifications-1440.png`, `phase14b7-community-1440.png` |

### C. Hạng mục chưa chạy trực tiếp (`NOT RUN`)
- **Kiểm tra tài khoản Google OAuth bị ghi đè tên sau khi đăng nhập lại:** `NOT RUN` (cần thao tác đăng nhập Google thật trong trình duyệt người dùng; logic backend bảo toàn tên đã sửa vẫn giữ nguyên từ các phase trước).
- **Kích hoạt thông báo đẩy thật từ sự kiện giao việc cho B trong cùng một chuyến đi:** `NOT RUN` trong script E2E (đã phủ bởi test backend `Phase06cUtilitiesAndCommunityTest`).

---

## 4. Ghi chú cuối
- Đã dừng các tiến trình server nền tạm thời sau khi kiểm thử xong.
- **Không commit, không push Git, không deploy, không thay đổi `.env` / API Key / dữ liệu có sẵn.** Đã dừng sau Phase 14B.7.
