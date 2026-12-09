# Roadmap 15 tuần – 120 task

Mỗi tuần 8 task, 312 giờ tổng; tuần 4: 22h, tuần 5: 24h, tuần 7–8: 23h/tuần, các tuần khác: 20h. Đánh dấu hoàn thành trong Excel sau khi build/test và nghiệm thu. Các trang placeholder có ghi tuần tương ứng.

## Tuần 1 · F01 – Nền tảng & design system
Nghiệm thu: Frontend Next.js và REST API Spring Boot chạy local; DB lưu dữ liệu; responsive.

- [ ] T001 — Khởi tạo Next.js App Router, TypeScript, Tailwind và lint
- [ ] T002 — Khởi tạo Spring Boot Java 21, Maven, phân module
- [ ] T003 — Cấu hình H2 local và PostgreSQL dev, biến môi trường
- [ ] T004 — Chuẩn hóa REST API, validation, lỗi và health endpoint
- [ ] T005 — Xây dựng design tokens và component dùng chung
- [ ] T006 — Landing page responsive, header, footer và CTA
- [ ] T007 — App shell: sidebar, topbar, điều hướng mobile
- [ ] T008 — Kiểm tra build, Git ignore, README và smoke test

## Tuần 2 · F02 – Xác thực tài khoản
Nghiệm thu: Đăng ký, đăng nhập, logout; API riêng trả 401 khi chưa xác thực.

- [ ] T009 — Thiết kế entity User, email unique và repository
- [ ] T010 — API đăng ký, validation và BCrypt
- [ ] T011 — Cấu hình Spring Security, session và CSRF
- [ ] T012 — API đăng nhập, logout và thông tin người dùng
- [ ] T013 — Form đăng ký React, hiển thị lỗi trường
- [ ] T014 — Form đăng nhập React và redirect đúng luồng
- [ ] T015 — Auth guard dashboard và trạng thái loading
- [ ] T016 — Test email trùng, sai mật khẩu, logout và 401

## Tuần 3 · F03 – Hồ sơ & bảo mật
Nghiệm thu: Đổi thông tin, đổi mật khẩu; khôi phục có token hết hạn; chống lạm dụng.

- [ ] T017 — Tạo trang hồ sơ và API cập nhật tên
- [ ] T018 — Đổi mật khẩu, xác minh mật khẩu cũ
- [ ] T019 — Thiết kế token reset mật khẩu dùng một lần
- [ ] T020 — Gửi email reset ở môi trường thử nghiệm
- [ ] T021 — Form quên mật khẩu và đặt lại mật khẩu
- [ ] T022 — Rate limit đăng nhập, đăng ký và reset
- [ ] T023 — Cấu hình cookie, CSRF và kiểm tra quyền sở hữu
- [ ] T024 — Test token hết hạn, session, validation và lỗi

## Tuần 4 · F04 – Dashboard, chuyến đi & chỗ ở
Nghiệm thu: CRUD chuyến đi, kiểm tra ngày/ngân sách, chỉ chủ sở hữu truy cập.

- [ ] T025 — Thiết kế entity Trip, repository và DTO
- [ ] T026 — API tạo chuyến và kiểm tra dữ liệu
- [ ] T027 — API danh sách, chi tiết, cập nhật và xóa theo chủ sở hữu
- [ ] T028 — Dashboard thống kê từ dữ liệu thật
- [ ] T029 — Trang chuyến đi dạng card, lọc và tìm kiếm
- [ ] T030 — Form tạo/sửa chuyến đi, trạng thái rỗng
- [ ] T031 — Trang chi tiết chuyến đi, tab Chỗ ở; API CRUD Stay theo quyền chủ chuyến
- [ ] T032 — Test CRUD, ngày không hợp lệ và truy cập chéo

## Tuần 5 · F05 – Explore & tìm chỗ ở
Nghiệm thu: Khách chưa login tìm được địa điểm theo tên, tỉnh, loại; có nguồn dữ liệu.

- [ ] T033 — Thiết kế Destination/Place/Category và trường nguồn dữ liệu
- [ ] T034 — Tạo seed địa điểm mẫu với ghi chú xác minh
- [ ] T035 — API danh sách tỉnh/thành và địa điểm phân trang
- [ ] T036 — API tìm theo tên, khu vực và danh mục
- [ ] T037 — Trang Explore công khai và thẻ địa điểm
- [ ] T038 — Thanh tìm kiếm, lọc, loading và empty state
- [ ] T039 — SEO Explore và trang tìm chỗ ở; form ngày, khách, phòng và liên kết Booking.com/Agoda/Traveloka
- [ ] T040 — Test Explore, form tìm chỗ ở, URL mã hóa và truy cập công khai

## Tuần 6 · F06 – Chi tiết địa điểm & yêu thích
Nghiệm thu: Có mô tả, ảnh hợp lệ, nguồn, bản đồ Google Maps nhúng và form chọn điểm đến; giá/giờ chưa rõ được ghi rõ.

- [ ] T041 — API chi tiết địa điểm theo slug
- [ ] T042 — Trang chi tiết, gallery ảnh có nguồn/giấy phép
- [ ] T043 — Hiển thị giá vé, giờ mở cửa và ngày xác minh nếu có
- [ ] T044 — Nhúng Google Maps, tìm điểm đến, xem đường đi và điền form; khóa API theo domain
- [ ] T045 — Entity Favorite và API thêm/xóa yêu thích
- [ ] T046 — Trang yêu thích, nút lưu và trạng thái xác thực
- [ ] T047 — Chọn địa điểm, điền form chuyến đi; gắn hoạt động vào lịch trình ở tuần 7
- [ ] T048 — Test bản đồ/không có key, form điểm đến, nguồn ảnh và quyền yêu thích

## Tuần 7 · F07 – Lịch trình, thành viên & lưu trú
Nghiệm thu: Hoạt động theo ngày; chia sẻ link có thời hạn; quyền owner/editor/viewer.

- [ ] T049 — Entity Activity, API thêm/sửa/xóa/sắp xếp
- [ ] T050 — UI timeline theo ngày, giờ và địa điểm
- [ ] T051 — Gắn địa điểm Explore/bản đồ vào lịch trình; lưu chỗ ở, ngày nhận/trả phòng và trạng thái tự khai
- [ ] T052 — Entity TripMember và quyền owner/editor/viewer
- [ ] T053 — Tạo/thu hồi lời mời dùng token có hạn
- [ ] T054 — Trang chấp nhận lời mời và danh sách thành viên
- [ ] T055 — Kiểm tra quyền cho các thao tác lịch trình
- [ ] T056 — Test hai tài khoản, link hết hạn và xung đột cập nhật

## Tuần 8 · F08 – Ngân sách, khoản chi & lưu trú
Nghiệm thu: Chi phí VND chính xác; tổng chi, ngân sách còn lại và lọc danh mục.

- [ ] T057 — Thiết kế Expense và danh mục chi, ràng buộc số tiền
- [ ] T058 — API tạo/sửa/xóa khoản chi, người trả hợp lệ
- [ ] T059 — API tổng hợp ngân sách, chi thực tế và chi phí lưu trú
- [ ] T060 — Trang ngân sách, chỉ số còn lại và vượt mức
- [ ] T061 — Form khoản chi, danh mục, ngày, người trả
- [ ] T062 — Danh sách chi phí, tìm kiếm và lọc
- [ ] T063 — Biểu đồ chi phí theo nhóm và ngày
- [ ] T064 — Test chi phí, phân quyền, chỗ ở và chống ghi trùng

## Tuần 9 · F09 – Chia tiền & công nợ
Nghiệm thu: Chia đều hoặc tùy chỉnh, tổng phần chia đúng, công nợ cân bằng.

- [ ] T065 — Thiết kế ExpenseShare và Settlement
- [ ] T066 — Thuật toán chia đều VND và phân bổ phần dư
- [ ] T067 — Hỗ trợ chia tùy chỉnh, validation tổng phần chia
- [ ] T068 — Tính số dư thành viên và gợi ý chuyển tiền
- [ ] T069 — UI chọn người tham gia và số tiền chia
- [ ] T070 — Trang công nợ và ghi nhận đã thanh toán
- [ ] T071 — Xử lý transaction khi thay đổi khoản chi
- [ ] T072 — Unit test làm tròn, nhiều người, tổng số dư bằng 0

## Tuần 10 · F10 – Checklist & xuất lịch trình
Nghiệm thu: Checklist lưu được; PDF/in không lộ dữ liệu ngoài quyền.

- [ ] T073 — Entity ChecklistItem và API CRUD
- [ ] T074 — UI checklist theo nhóm hành lý
- [ ] T075 — Tạo bộ checklist mẫu và đánh dấu hoàn thành
- [ ] T076 — Tổng hợp tiến độ chuẩn bị chuyến đi
- [ ] T077 — Thiết kế bố cục in lịch trình A4
- [ ] T078 — Xuất PDF qua in trình duyệt và kiểm tra nội dung
- [ ] T079 — Xuất dữ liệu chuyến đi JSON/CSV theo quyền
- [ ] T080 — Test checklist, PDF, responsive và quyền truy cập

## Tuần 11 · F11 – AI Planner & kiểm soát chi phí
Nghiệm thu: AI trả JSON bản nháp có quota, không tự xác nhận giờ/giá; dùng được khi tắt AI.

- [ ] T081 — Thiết kế DTO yêu cầu AI theo sở thích/ngân sách
- [ ] T082 — Adapter LLM phía server, biến môi trường và timeout
- [ ] T083 — Prompt lịch trình theo dữ liệu địa điểm có nguồn
- [ ] T084 — Validate JSON và kiểm tra ngày/chi phí gợi ý
- [ ] T085 — Form AI Planner và màn hình bản nháp
- [ ] T086 — Cho người dùng duyệt và áp dụng vào chuyến đi
- [ ] T087 — Quota theo tài khoản, audit token và giới hạn chi phí
- [ ] T088 — Test mock AI, JSON lỗi, timeout và hết quota

## Tuần 12 · F12 – Cộng đồng & đánh giá
Nghiệm thu: Chỉ công khai dữ liệu được đồng ý; có báo cáo vi phạm và đánh giá.

- [ ] T089 — Thiết kế PublicItinerary và trạng thái công khai
- [ ] T090 — API xuất bản/ẩn lịch trình, loại dữ liệu riêng tư
- [ ] T091 — Trang cộng đồng, tìm kiếm và bộ lọc
- [ ] T092 — Trang chi tiết lịch trình công khai và sao chép mẫu
- [ ] T093 — Entity Review, API đánh giá địa điểm
- [ ] T094 — Form review và danh sách đánh giá
- [ ] T095 — Báo cáo nội dung, giới hạn spam và phân quyền
- [ ] T096 — Test privacy, unpublish và dữ liệu đầu vào

## Tuần 13 · F13 – Gói dịch vụ & thanh toán sandbox
Nghiệm thu: Gói Free/Trip Pass; webhook kiểm chữ ký/idempotency; không giao dịch thật.

- [ ] T097 — Thiết kế Plan, PaymentOrder và entitlement
- [ ] T098 — Trang Pricing với Free và Trip Pass
- [ ] T099 — API tạo đơn sandbox và trạng thái pending
- [ ] T100 — Adapter thanh toán payOS/SePay sandbox nếu hỗ trợ
- [ ] T101 — Webhook xác minh chữ ký, số tiền và mã đơn
- [ ] T102 — Idempotency và cấp quyền sau xác nhận server
- [ ] T103 — UI kết quả thanh toán, kiểm tra trạng thái
- [ ] T104 — Test webhook giả, lặp, sai tiền và quyền lợi

## Tuần 14 · F14 – Admin & kiểm duyệt
Nghiệm thu: Admin có quyền riêng; quản lý địa điểm, nguồn, báo cáo và nhật ký.

- [ ] T105 — Cấu hình role ADMIN và kiểm tra route/API
- [ ] T106 — Trang Admin dashboard và số liệu cơ bản
- [ ] T107 — CRUD tỉnh/thành, danh mục và địa điểm
- [ ] T108 — Quản lý nguồn ảnh, giá vé, giờ mở cửa, ngày xác minh
- [ ] T109 — Quản lý báo cáo và review vi phạm
- [ ] T110 — Quản lý trạng thái tài khoản, không lộ mật khẩu
- [ ] T111 — Audit log quản trị và trạng thái đơn thanh toán
- [ ] T112 — Test user thường bị chặn và kiểm duyệt nội dung

## Tuần 15 · F15 – Kiểm thử & triển khai
Nghiệm thu: Build thành công, test luồng chính, backup/restore, cấu hình HTTPS.

- [ ] T113 — Kiểm thử tích hợp API và regression các module
- [ ] T114 — Kiểm thử E2E đăng ký → tạo chuyến → chia tiền
- [ ] T115 — Kiểm tra responsive, accessibility và lỗi UI
- [ ] T116 — Rà soát CSRF, XSS, IDOR, secret và quota
- [ ] T117 — Dockerfile, compose và cấu hình production
- [ ] T118 — CI build/test, health check và log
- [ ] T119 — Backup PostgreSQL và thử phục hồi dữ liệu
- [ ] T120 — Tài liệu triển khai, checklist release và nghiệm thu
