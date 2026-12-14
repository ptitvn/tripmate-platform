import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen grid grid-cols-1 lg:grid-cols-12"} data-screen={"auth-01"}>



<aside className={"hidden lg:flex lg:col-span-6 relative bg-on-background overflow-hidden flex-col justify-between p-gutter-xl"}>
  <img src={"https://lh3.googleusercontent.com/aida/ALJJyrClXwE8btIa0jFQ5AXMyu12cFhzCB2FUkcJwLTcVUh6o487KCpSfB5h5zg8CIjbpqQc5_cxfbdzO98LDS02U_KtlFGDKBF8SAfvGRJledW0gYkr4qrBbz2T2GfQ5IKe0JxzliH13ZabrctkK_tpnIpJ8WTi0CHfJtMcVjQKfiSTadGLws6tuxYn16IDUQU2NcO4yA-fcjjKeADA4wVzkccUDXgR5C9UYfY6JN8YNU2rHtCPqZ28jRsKB_iK-c35Ew"} alt={"Cảnh đẹp Ninh Bình Việt Nam"} className={"absolute inset-0 w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
  <div className={"absolute inset-0 bg-on-background/60"}></div>
  <div className={"relative z-10 flex items-center gap-2.5"}>
    <Link href={"/"} className={"flex items-center gap-2.5"}>
      <span className={"w-9 h-9 rounded-md bg-primary text-on-primary flex items-center justify-center"}>
        <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
          {"explore"}
        </span>
      </span>
      <span className={"font-headline text-title-lg text-on-primary"}>
        {"TripMate AI"}
      </span>
    </Link>
  </div>
  <div className={"relative z-10 max-w-lg flex flex-col gap-gutter-md"}>
    <h2 className={"font-headline text-headline-lg text-on-primary text-balance"}>
      {"\n        Lên kế hoạch thông minh – Tận hưởng mọi hành trình.\n      "}
    </h2>
    <p className={"font-body text-body-lg text-on-primary/90"}>
      {"\n        Lưu lịch trình cá nhân, mời bạn bè cùng chỉnh sửa và theo dõi chi tiêu nhóm minh bạch trên mọi thiết bị.\n      "}
    </p>
  </div>
</aside>



<main className={"lg:col-span-6 flex flex-col justify-center px-gutter-md sm:px-gutter-xl py-12 bg-surface"}>
  <div className={"max-w-md w-full mx-auto flex flex-col gap-gutter-lg"}>
    <div className={"lg:hidden flex items-center gap-2.5"}>
      <span className={"w-9 h-9 rounded-md bg-primary text-on-primary flex items-center justify-center"}>
        <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
          {"explore"}
        </span>
      </span>
      <span className={"font-headline text-title-lg text-on-surface"}>
        {"TripMate AI"}
      </span>
    </div>
    <div className={"flex flex-col gap-1"}>
      <h1 className={"font-headline text-headline-lg-mobile lg:text-headline-md text-on-surface"}>
        {"Chào mừng bạn quay lại"}
      </h1>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Đăng nhập để tiếp tục quản lý các chuyến đi của bạn."}
      </p>
    </div>
    <div id={"auth-01-login-error"} className={"hidden p-gutter-md rounded-lg bg-error-container border border-error text-on-error-container flex items-start gap-2.5"} role={"alert"}>
      <span className={"material-symbols-outlined text-[20px] shrink-0"} aria-hidden={"true"}>
        {"error"}
      </span>
      <p className={"font-body text-body-md"}>
        {"Email hoặc mật khẩu chưa chính xác. Vui lòng kiểm tra lại."}
      </p>
    </div>
    <form className={"flex flex-col gap-gutter-md"} data-next-route={"/dashboard"} data-auth={"login"}>
      <label className={"flex flex-col gap-1.5"}>
        <span className={"font-label text-label-md text-on-surface"}>
          {"Địa chỉ email"}
        </span>
        <input type={"email"} required={true} placeholder={"minhanh@tripmate.vn"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface placeholder:text-on-surface-muted font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} />
      </label>
      <div className={"flex flex-col gap-1.5"}>
        <div className={"flex items-center justify-between"}>
          <label htmlFor={"auth-01-login-password"} className={"font-label text-label-md text-on-surface"}>
            {"Mật khẩu"}
          </label>
          <Link href={"/forgot-password"} className={"font-label text-label-md text-primary hover:text-primary-hover"}>
            {"Quên mật khẩu?"}
          </Link>
        </div>
        <div className={"relative flex items-center"}>
          <input id={"auth-01-login-password"} type={"password"} required={true} placeholder={"Nhập mật khẩu của bạn"} className={"w-full pl-3.5 pr-11 py-2.5 rounded-md bg-background border border-border text-on-surface placeholder:text-on-surface-muted font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} data-auth-password={"true"} />
          <button type={"button"} aria-label={"Hiện hoặc ẩn mật khẩu"} className={"absolute right-2.5 w-8 h-8 rounded-md flex items-center justify-center text-on-surface-muted hover:text-on-surface"} data-ui-action={"password"} data-ui-target={"auth-01-login-password"}>
            <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
              {"visibility"}
            </span>
          </button>
        </div>
      </div>
      <label className={"flex items-center gap-2 cursor-pointer"}>
        <input type={"checkbox"} className={"rounded-sm border-border text-primary focus:ring-primary"} />
        <span className={"font-body text-body-md text-on-surface"}>
          {"Ghi nhớ đăng nhập trên thiết bị này"}
        </span>
      </label>
      <button type={"submit"} data-component-id={"button-primary"} data-component-type={"button"} data-component-variant={"primary"} className={"w-full py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg transition-colors duration-state-change"}>
        {"\n          Đăng nhập\n        "}
      </button>
    </form>
    <div className={"relative flex items-center justify-center"}>
      <span className={"border-t border-border w-full"}></span>
      <span className={"bg-surface px-3 font-label text-label-md text-on-surface-muted shrink-0"}>
        {"Hoặc"}
      </span>
      <span className={"border-t border-border w-full"}></span>
    </div>
    <button type={"button"} disabled={true} className={"w-full py-2.5 px-gutter-md rounded-md bg-background border border-border text-on-surface-muted font-label text-label-md flex items-center justify-center gap-2 cursor-not-allowed"} data-demo-action={"placeholder"}>
      <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
        {"account_circle"}
      </span>
      <span>
        {"Đăng nhập bằng Google (Đang tích hợp)"}
      </span>
    </button>
    <div className={"flex flex-wrap items-center justify-between gap-2 pt-2 text-center"}>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"\n          Chưa có tài khoản?\n          "}
        <Link href={"/register"} className={"font-label text-label-lg text-primary hover:text-primary-hover"}>
          {"Đăng ký ngay"}
        </Link>
      </p>
      <button type={"button"} className={"font-label text-label-md text-on-surface-muted hover:text-on-surface shrink-0"} data-ui-action={"toggle"} data-ui-target={"auth-01-login-error"}>
        {"\n          Thử trạng thái lỗi\n        "}
      </button>
    </div>
  </div>
</main>

    </div>
  );
}
