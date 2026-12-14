import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"mob-07"}>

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
  <Link href={"/register"} className={"font-label text-label-md text-primary"}>
    {"Đăng ký"}
  </Link>
</header>

<main className={"flex-1 p-4 flex flex-col justify-center"}>
  <section className={"bg-surface border border-border rounded-xl p-5 flex flex-col gap-4"}>
    <div>
      <h1 className={"font-headline text-headline-md text-on-surface"}>
        {"Đăng nhập"}
      </h1>
      <p className={"font-body text-body-md text-on-surface-muted pt-1"}>
        {"Tiếp tục quản lý chuyến đi và chi tiêu nhóm."}
      </p>
    </div>
    <div className={"flex flex-col gap-1.5"}>
      <label htmlFor={"mob-07-ml-email"} className={"font-label text-label-md"}>
        {"Email"}
      </label>
      <input id={"mob-07-ml-email"} type={"email"} className={"rounded-md border border-border bg-background px-3 py-2.5 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} defaultValue={"minhanh.tran@gmail.com"} />
    </div>
    <div className={"flex flex-col gap-1.5"}>
      <div className={"flex justify-between items-center"}>
        <label htmlFor={"mob-07-ml-pw"} className={"font-label text-label-md"}>
          {"Mật khẩu"}
        </label>
        <Link href={"/screens/mob-09"} className={"font-label text-label-sm text-primary"}>
          {"Quên mật khẩu?"}
        </Link>
      </div>
      <input id={"mob-07-ml-pw"} type={"password"} className={"rounded-md border border-border bg-background px-3 py-2.5 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} data-auth-password={"true"} defaultValue={"••••••••"} />
    </div>
    <Link href={"/dashboard"} className={"w-full py-3 rounded-md bg-primary text-on-primary text-center font-label text-label-lg"} data-mobile-auth={"login"}>
      {"Đăng nhập"}
    </Link>
    <button type={"button"} className={"w-full py-2.5 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
      {"Tiếp tục với Google"}
    </button>
  </section>
</main>

    </div>
  );
}
