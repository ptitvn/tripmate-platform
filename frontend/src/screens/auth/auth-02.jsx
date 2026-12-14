import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen grid grid-cols-1 lg:grid-cols-12"} data-screen={"auth-02"}>

<aside className={"hidden lg:flex lg:col-span-6 relative bg-on-background overflow-hidden flex-col justify-between p-gutter-xl"}>
  <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đà Lạt Việt Nam"} className={"absolute inset-0 w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
  <div className={"absolute inset-0 bg-on-background/60"}></div>
  <div className={"relative z-10"}>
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
      {"\n        Bắt đầu hành trình mới cùng TripMate AI\n      "}
    </h2>
    <p className={"font-body text-body-lg text-on-primary/90"}>
      {"\n        Tạo tài khoản miễn phí để nhận 3 lượt lập lịch trình bằng AI, lưu địa điểm yêu thích và quản lý chi tiêu cùng bạn bè.\n      "}
    </p>
  </div>
</aside>

<main className={"lg:col-span-6 flex flex-col justify-center px-gutter-md sm:px-gutter-xl py-12 bg-surface"}>
  <div className={"max-w-md w-full mx-auto flex flex-col gap-gutter-lg"}>
    <div className={"flex flex-col gap-1"}>
      <h1 className={"font-headline text-headline-lg-mobile lg:text-headline-md text-on-surface"}>
        {"Tạo tài khoản mới"}
      </h1>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Chỉ mất 30 giây để bắt đầu lên kế hoạch chuyến đi đầu tiên."}
      </p>
    </div>
    <form className={"flex flex-col gap-gutter-md"} data-next-route={"/screens/auth-03"} data-auth={"register"}>
      <label className={"flex flex-col gap-1.5"}>
        <span className={"font-label text-label-md text-on-surface"}>
          {"Họ và tên"}
        </span>
        <input type={"text"} required={true} placeholder={"Nguyễn Minh Anh"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface placeholder:text-on-surface-muted font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} />
      </label>
      <label className={"flex flex-col gap-1.5"}>
        <span className={"font-label text-label-md text-on-surface"}>
          {"Email"}
        </span>
        <input type={"email"} required={true} placeholder={"minhanh@example.com"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface placeholder:text-on-surface-muted font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} />
      </label>
      <div className={"flex flex-col gap-1.5"}>
        <label htmlFor={"auth-02-reg-pw"} className={"font-label text-label-md text-on-surface"}>
          {"Mật khẩu"}
        </label>
        <input id={"auth-02-reg-pw"} type={"password"} required={true} placeholder={"Tối thiểu 8 ký tự"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface placeholder:text-on-surface-muted font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} data-auth-password={"true"} />
        <div className={"flex items-center gap-1.5 pt-1"}>
          <span className={"h-1.5 flex-1 rounded-full bg-primary"}></span>
          <span className={"h-1.5 flex-1 rounded-full bg-primary"}></span>
          <span className={"h-1.5 flex-1 rounded-full bg-primary"}></span>
          <span className={"h-1.5 flex-1 rounded-full bg-border"}></span>
          <span className={"font-label text-label-md text-primary pl-1"}>
            {"Mạnh"}
          </span>
        </div>
      </div>
      <label className={"flex flex-col gap-1.5"}>
        <span className={"font-label text-label-md text-on-surface"}>
          {"Xác nhận mật khẩu"}
        </span>
        <input type={"password"} required={true} placeholder={"Nhập lại mật khẩu"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface placeholder:text-on-surface-muted font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} data-auth-password={"true"} />
      </label>
      <label className={"flex items-start gap-2 cursor-pointer"}>
        <input type={"checkbox"} required={true} className={"mt-0.5 rounded-sm border-border text-primary focus:ring-primary"} />
        <span className={"font-body text-body-md text-on-surface-muted"}>
          {"\n            Tôi đồng ý với "}
          <Link href={"/terms"} className={"text-primary hover:underline"}>
            {"Điều khoản sử dụng"}
          </Link>
          {" và "}
          <Link href={"/privacy"} className={"text-primary hover:underline"}>
            {"Chính sách bảo mật"}
          </Link>
          {" của TripMate AI.\n          "}
        </span>
      </label>
      <button type={"submit"} className={"w-full py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg transition-colors duration-state-change"}>
        {"\n          Đăng ký tài khoản\n        "}
      </button>
    </form>
    <p className={"font-body text-body-md text-on-surface-muted text-center"}>
      {"\n        Đã có tài khoản?\n        "}
      <Link href={"/login"} className={"font-label text-label-lg text-primary hover:text-primary-hover"}>
        {"Đăng nhập"}
      </Link>
    </p>
  </div>
</main>

    </div>
  );
}
