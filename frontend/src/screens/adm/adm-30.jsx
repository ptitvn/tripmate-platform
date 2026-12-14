import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"adm-30"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1240px] w-full mx-auto"}>
    <div className={"flex flex-wrap gap-2 border-b border-border pb-3"}>
      <Link href={"/screens/adm-28"} className={"px-3.5 py-2 rounded-md bg-surface border border-border text-on-surface font-label text-label-md"}>
        {"Cấu hình chung"}
      </Link>
      <Link href={"/screens/adm-29"} className={"px-3.5 py-2 rounded-md bg-surface border border-border text-on-surface font-label text-label-md"}>
        {"Feature Flags"}
      </Link>
      <Link href={"/screens/adm-30"} className={"px-3.5 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"}>
        {"Chế độ bảo trì"}
      </Link>
    </div>
    <section className={"grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg"}>
      <article className={"lg:col-span-7 bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-4"}>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Cấu hình thông báo & Lịch bảo trì"}
        </h2>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"adm-30-maint-scope"} className={"font-label text-label-md text-on-surface"}>
            {"Phạm vi bảo trì"}
          </label>
          <select id={"adm-30-maint-scope"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
            <option>
              {"Tắt (Hệ thống hoạt động bình thường)"}
            </option>
            <option>
              {"Bảo trì cục bộ: Chỉ tạm dừng AI Planner & Thanh toán"}
            </option>
            <option>
              {"Bảo trì toàn hệ thống (Hiển thị trang bảo trì cho người dùng)"}
            </option>
          </select>
        </div>
        <div className={"grid grid-cols-1 sm:grid-cols-2 gap-gutter-md"}>
          <div className={"flex flex-col gap-1.5"}>
            <label htmlFor={"adm-30-maint-start"} className={"font-label text-label-md text-on-surface"}>
              {"Thời gian bắt đầu dự kiến"}
            </label>
            <input id={"adm-30-maint-start"} type={"text"} className={"rounded-md border border-border bg-background px-3 py-2 font-mono text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"02:00 • 12/12/2026"} />
          </div>
          <div className={"flex flex-col gap-1.5"}>
            <label htmlFor={"adm-30-maint-end"} className={"font-label text-label-md text-on-surface"}>
              {"Thời gian hoàn tất dự kiến"}
            </label>
            <input id={"adm-30-maint-end"} type={"text"} className={"rounded-md border border-border bg-background px-3 py-2 font-mono text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"03:30 • 12/12/2026"} />
          </div>
        </div>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"adm-30-maint-msg"} className={"font-label text-label-md text-on-surface"}>
            {"Thông báo hiển thị tới người dùng"}
          </label>
          <textarea id={"adm-30-maint-msg"} rows={"3"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"TripMate AI đang nâng cấp cơ sở dữ liệu để cải thiện tốc độ tạo lịch trình. Hệ thống sẽ hoạt động trở lại vào lúc 03:30."} />
        </div>
      </article>
      <article className={"lg:col-span-5 bg-surface border border-border rounded-xl p-gutter-lg flex flex-col justify-between gap-4"}>
        <div className={"flex flex-col gap-3"}>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            {"Quyền truy cập ngoại lệ (Admin Bypass)"}
          </h2>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Các địa chỉ IP nội bộ vẫn có thể truy cập để kiểm tra sau nâng cấp."}
          </p>
          <div className={"p-3 rounded-lg bg-background border border-border font-mono text-label-sm text-on-surface"}>
            {"\n              118.70.**.14 (Văn phòng Hà Nội)"}
            <br />
            {"\n              14.232.**.89 (VPN Kỹ thuật)\n            "}
          </div>
          <div className={"p-3 rounded-lg bg-error-container/70 text-on-error-container font-body text-body-md"}>
            {"\n              Cảnh báo: Bật chế độ bảo trì toàn hệ thống sẽ ngắt kết nối ngay lập tức toàn bộ phiên người dùng hiện tại.\n            "}
          </div>
        </div>
        <div className={"flex flex-col gap-2"}>
          <button type={"button"} className={"w-full px-4 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
            {"Lưu lịch bảo trì định kỳ"}
          </button>
          <button type={"button"} className={"w-full px-4 py-2.5 rounded-md bg-error text-on-error font-label text-label-md"} data-demo-action={"placeholder"}>
            {"Kích hoạt bảo trì khẩn cấp ngay"}
          </button>
        </div>
      </article>
    </section>
  </main>
</div>

    </div>
  );
}
