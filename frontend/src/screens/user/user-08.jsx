import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"user-08"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl max-w-[960px] w-full mx-auto flex flex-col gap-gutter-lg"}>
    <nav aria-label={"Danh mục cài đặt"} className={"flex items-center gap-2 overflow-x-auto pb-1 border-b border-border"}>
      <Link href={"/settings"} aria-current={"page"} className={"px-3.5 py-2 rounded-md bg-secondary text-on-secondary font-label text-label-lg shrink-0"}>
        {"Tài khoản"}
      </Link>
      <Link href={"/screens/user-09"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Bảo mật"}
      </Link>
      <Link href={"/screens/user-10"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Thông báo & Quyền riêng tư"}
      </Link>
    </nav>
    <section className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
      <h1 className={"font-title text-title-lg text-on-surface"}>
        {"Thông tin cá nhân"}
      </h1>
      <div className={"grid grid-cols-1 sm:grid-cols-2 gap-gutter-md"}>
        <label className={"flex flex-col gap-1.5"}>
          <span className={"font-label text-label-md text-on-surface"}>
            {"Họ và tên"}
          </span>
          <input type={"text"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Nguyễn Minh Anh"} />
        </label>
        <label className={"flex flex-col gap-1.5"}>
          <span className={"font-label text-label-md text-on-surface"}>
            {"Email đăng nhập"}
          </span>
          <input type={"email"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"minhanh.travel@gmail.com"} />
        </label>
        <label className={"flex flex-col gap-1.5"}>
          <span className={"font-label text-label-md text-on-surface"}>
            {"Thành phố hiện tại"}
          </span>
          <input type={"text"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"TP. Hồ Chí Minh"} />
        </label>
        <label className={"flex flex-col gap-1.5"}>
          <span className={"font-label text-label-md text-on-surface"}>
            {"Đơn vị tiền tệ mặc định"}
          </span>
          <select className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"VNĐ (₫)"}>
            <option>
              {"VNĐ (₫)"}
            </option>
            <option>
              {"USD ($)"}
            </option>
          </select>
        </label>
      </div>
      <div className={"flex items-center justify-between gap-4 pt-2"}>
        <span id={"user-08-save-acc-msg"} className={"hidden font-label text-label-md text-primary"}>
          {"Đã lưu thông tin tài khoản thành công."}
        </span>
        <button type={"button"} className={"ml-auto px-gutter-lg py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"} data-ui-action={"remove"} data-ui-target={"user-08-save-acc-msg"}>
          {"Lưu thông tin"}
        </button>
      </div>
    </section>
    <section className={"bg-surface border border-error rounded-xl p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4"}>
      <div>
        <h2 className={"font-title text-title-md text-error"}>
          {"Xóa tài khoản vĩnh viễn"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Toàn bộ lịch trình cá nhân và dữ liệu chi tiêu của bạn sẽ bị xóa sau 14 ngày."}
        </p>
      </div>
      <button type={"button"} className={"px-gutter-md py-2.5 rounded-md bg-error text-on-error font-label text-label-lg shrink-0"} data-demo-action={"placeholder"}>
        {"Yêu cầu xóa tài khoản"}
      </button>
    </section>
  </main>
</div>

    </div>
  );
}
