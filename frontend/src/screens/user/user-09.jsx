import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"user-09"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl max-w-[960px] w-full mx-auto flex flex-col gap-gutter-lg"}>
    <nav aria-label={"Danh mục cài đặt"} className={"flex items-center gap-2 overflow-x-auto pb-1 border-b border-border"}>
      <Link href={"/settings"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Tài khoản"}
      </Link>
      <Link href={"/screens/user-09"} aria-current={"page"} className={"px-3.5 py-2 rounded-md bg-secondary text-on-secondary font-label text-label-lg shrink-0"}>
        {"Bảo mật"}
      </Link>
      <Link href={"/screens/user-10"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Thông báo & Quyền riêng tư"}
      </Link>
    </nav>
    <section className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
      <h1 className={"font-title text-title-lg text-on-surface"}>
        {"Đổi mật khẩu"}
      </h1>
      <div className={"grid grid-cols-1 sm:grid-cols-2 gap-gutter-md"}>
        <label className={"flex flex-col gap-1.5 sm:col-span-2"}>
          <span className={"font-label text-label-md text-on-surface"}>
            {"Mật khẩu hiện tại"}
          </span>
          <input type={"password"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} data-auth-password={"true"} defaultValue={"••••••••••"} />
        </label>
        <label className={"flex flex-col gap-1.5"}>
          <span className={"font-label text-label-md text-on-surface"}>
            {"Mật khẩu mới"}
          </span>
          <input type={"password"} placeholder={"Ít nhất 8 ký tự"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} data-auth-password={"true"} />
        </label>
        <label className={"flex flex-col gap-1.5"}>
          <span className={"font-label text-label-md text-on-surface"}>
            {"Nhập lại mật khẩu mới"}
          </span>
          <input type={"password"} placeholder={"Nhập lại mật khẩu mới"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} data-auth-password={"true"} />
        </label>
      </div>
      <div className={"flex items-center justify-between gap-4 pt-2"}>
        <span id={"user-09-pw-saved-msg"} className={"hidden font-label text-label-md text-primary"}>
          {"Mật khẩu đã được cập nhật thành công."}
        </span>
        <button type={"button"} className={"ml-auto px-gutter-lg py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"} data-ui-action={"remove"} data-ui-target={"user-09-pw-saved-msg"}>
          {"Cập nhật mật khẩu"}
        </button>
      </div>
    </section>
    <section className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
      <h2 className={"font-title text-title-lg text-on-surface"}>
        {"Phiên đăng nhập đang hoạt động (2)"}
      </h2>
      <div className={"divide-y divide-border"}>
        <div className={"py-3 flex items-center justify-between gap-4"}>
          <div>
            <p className={"font-label text-label-lg text-on-surface"}>
              {"Chrome trên macOS • TP. Hồ Chí Minh"}
            </p>
            <p className={"font-body text-body-md text-on-surface-muted"}>
              {"Thiết bị hiện tại • Hoạt động ngay bây giờ"}
            </p>
          </div>
          <Link href={"/"} className={"px-3 py-1.5 rounded-md border border-border text-on-surface hover:border-error hover:text-error font-label text-label-md"}>
            {"Đăng xuất"}
          </Link>
        </div>
        <div className={"py-3 flex items-center justify-between gap-4"}>
          <div>
            <p className={"font-label text-label-lg text-on-surface"}>
              {"Safari trên iPhone • TP. Hồ Chí Minh"}
            </p>
            <p className={"font-body text-body-md text-on-surface-muted"}>
              {"Hoạt động 2 giờ trước"}
            </p>
          </div>
          <Link href={"/"} className={"px-3 py-1.5 rounded-md border border-border text-on-surface hover:border-error hover:text-error font-label text-label-md"}>
            {"Đăng xuất"}
          </Link>
        </div>
      </div>
    </section>
  </main>
</div>

    </div>
  );
}
