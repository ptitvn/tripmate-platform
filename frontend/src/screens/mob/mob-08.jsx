import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"mob-08"}>

<header className={"h-14 bg-surface border-b border-border px-4 flex items-center justify-between"}>
  <Link href={"/screens/mob-01"} className={"flex items-center gap-2"}>
    <span className={"w-8 h-8 rounded-md bg-primary text-on-primary flex items-center justify-center"}>
      <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
        {"explore"}
      </span>
    </span>
    <span className={"font-headline text-title-md text-on-surface"}>
      {"TripMate AI"}
    </span>
  </Link>
  <Link href={"/login"} className={"font-label text-label-md text-primary"}>
    {"Đăng nhập"}
  </Link>
</header>

<main className={"flex-1 p-4 flex flex-col justify-center"}>
  <section className={"bg-surface border border-border rounded-xl p-5 flex flex-col gap-4"}>
    <div>
      <h1 className={"font-headline text-headline-md text-on-surface"}>
        {"Tạo tài khoản miễn phí"}
      </h1>
      <p className={"font-body text-body-md text-on-surface-muted pt-1"}>
        {"Nhận ngay 3 lượt tạo lịch trình AI mỗi tháng."}
      </p>
    </div>
    <div className={"flex flex-col gap-1.5"}>
      <label htmlFor={"mob-08-mr-name"} className={"font-label text-label-md"}>
        {"Họ và tên"}
      </label>
      <input id={"mob-08-mr-name"} type={"text"} placeholder={"Nguyễn Minh Anh"} className={"rounded-md border border-border bg-background px-3 py-2.5 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} />
    </div>
    <div className={"flex flex-col gap-1.5"}>
      <label htmlFor={"mob-08-mr-email"} className={"font-label text-label-md"}>
        {"Email"}
      </label>
      <input id={"mob-08-mr-email"} type={"email"} placeholder={"email@gmail.com"} className={"rounded-md border border-border bg-background px-3 py-2.5 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} />
    </div>
    <div className={"flex flex-col gap-1.5"}>
      <label htmlFor={"mob-08-mr-pw"} className={"font-label text-label-md"}>
        {"Mật khẩu (tối thiểu 8 ký tự)"}
      </label>
      <input id={"mob-08-mr-pw"} type={"password"} placeholder={"••••••••"} className={"rounded-md border border-border bg-background px-3 py-2.5 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} data-auth-password={"true"} />
    </div>
    <Link href={"/screens/auth-03"} className={"w-full py-3 rounded-md bg-primary text-on-primary text-center font-label text-label-lg"} data-mobile-auth={"register"}>
      {"Đăng ký tài khoản"}
    </Link>
  </section>
</main>

    </div>
  );
}
