import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"adm-15"}>



<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg max-w-[1240px] w-full mx-auto"}>
    <section className={"lg:col-span-7 flex flex-col gap-gutter-lg"}>
      <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-4"}>
        <div className={"flex items-center justify-between"}>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            {"Nội dung bị báo cáo"}
          </h2>
          <span className={"font-mono text-label-sm text-on-surface-muted"}>
            {"#POST-9412 • Story"}
          </span>
        </div>
        <div className={"p-4 rounded-lg bg-background border border-border flex flex-col gap-2"}>
          <h3 className={"font-title text-title-md text-on-surface"}>
            {"Review homestay Đà Lạt + Mã giảm giá 50%"}
          </h3>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"\n              \"Mình mới tìm được homestay view thung lũng cực xịn, anh chị nhắn qua link bit.ly/dalat-promo hoặc Telegram @booking_vip để giữ phòng không cọc...\"\n            "}
          </p>
          <div className={"flex flex-wrap gap-2 pt-2"}>
            <span className={"px-2 py-0.5 rounded bg-error-container text-on-error-container font-mono text-label-sm"}>
              {"Phát hiện link rút gọn (bit.ly)"}
            </span>
            <span className={"px-2 py-0.5 rounded bg-warning-container text-on-warning-container font-mono text-label-sm"}>
              {"Kêu gọi giao dịch ngoài nền tảng"}
            </span>
          </div>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-4"}>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Thông tin người báo cáo & Lịch sử tài khoản"}
        </h2>
        <div className={"grid grid-cols-1 sm:grid-cols-2 gap-gutter-md"}>
          <div className={"p-3 rounded-lg bg-background border border-border flex flex-col gap-1"}>
            <span className={"font-label text-label-sm text-on-surface-muted"}>
              {"Người báo cáo (4 lượt)"}
            </span>
            <span className={"font-label text-label-md text-on-surface"}>
              {"thao_vy_98 & 3 thành viên khác"}
            </span>
            <span className={"font-body text-body-md text-on-surface-muted"}>
              {"Lý do: \"Quảng cáo lừa đảo / Spam\""}
            </span>
          </div>
          <div className={"p-3 rounded-lg bg-background border border-border flex flex-col gap-1"}>
            <span className={"font-label text-label-sm text-on-surface-muted"}>
              {"Tác giả bị báo cáo"}
            </span>
            <span className={"font-label text-label-md text-on-surface"}>
              {"minhtuan_travel (#USR-4019)"}
            </span>
            <span className={"font-label text-label-sm text-error"}>
              {"Đã có 1 cảnh cáo trước đó (02/12/2026)"}
            </span>
          </div>
        </div>
      </article>
    </section>
    <aside className={"lg:col-span-5 flex flex-col gap-gutter-lg"}>
      <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-4"}>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Quyết định xử lý"}
        </h2>
        <div className={"flex flex-col gap-2"}>
          <label htmlFor={"adm-15-mod-action"} className={"font-label text-label-md text-on-surface"}>
            {"Hành động áp dụng"}
          </label>
          <select id={"adm-15-mod-action"} className={"w-full rounded-md border border-border bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
            <option>
              {"Ẩn bài viết & Gửi cảnh cáo lần 2"}
            </option>
            <option>
              {"Ẩn bài viết & Tạm khóa đăng bài 7 ngày"}
            </option>
            <option>
              {"Bỏ qua báo cáo (Nội dung hợp lệ)"}
            </option>
            <option disabled={true}>
              {"Khóa tài khoản vĩnh viễn (Chỉ Super Admin)"}
            </option>
          </select>
        </div>
        <div className={"flex flex-col gap-2"}>
          <label htmlFor={"adm-15-mod-note"} className={"font-label text-label-md text-on-surface"}>
            {"Ghi chú nội bộ (Audit Log)"}
          </label>
          <textarea id={"adm-15-mod-note"} rows={"3"} placeholder={"Nhập lý do chi tiết để lưu nhật ký kiểm toán..."} className={"w-full rounded-md border border-border bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Chứa liên kết rút gọn nghi vấn lừa đảo đặt phòng ngoài hệ thống."} />
        </div>
        <div className={"p-3 rounded-lg bg-warning-container/60 border border-warning/30 text-on-warning-container font-body text-body-md"}>
          {"\n            Xác nhận: Hành động này sẽ gửi thông báo email tự động tới tác giả và ghi nhận vào nhật ký kiểm toán quản trị.\n          "}
        </div>
        <div className={"flex items-center gap-3 pt-1"}>
          <button type={"button"} className={"flex-1 px-4 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"} data-ui-action={"remove"} data-ui-target={"adm-15-mod-done-banner"}>
            {"Xác nhận xử lý"}
          </button>
          <Link href={"/screens/adm-12"} className={"px-4 py-2.5 rounded-md border border-border text-on-surface font-label text-label-md"}>
            {"Hủy"}
          </Link>
        </div>
        <div id={"adm-15-mod-done-banner"} className={"hidden p-3 rounded-lg bg-success-container text-on-success-container flex items-center justify-between gap-2"}>
          <span className={"font-label text-label-sm"}>
            {"Đã xử lý & ghi nhận nhật ký."}
          </span>
          <Link href={"/screens/adm-27"} className={"font-label text-label-sm underline shrink-0"}>
            {"Xem nhật ký kiểm toán →"}
          </Link>
        </div>
      </article>
    </aside>
  </main>
</div>

    </div>
  );
}
