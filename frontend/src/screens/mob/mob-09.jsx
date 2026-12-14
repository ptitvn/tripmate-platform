import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"mob-09"}>

<header className={"h-14 bg-surface border-b border-border px-4 flex items-center justify-between"}>
  <Link href={"/screens/mob-07"} aria-label={"Quay lại"} className={"w-9 h-9 rounded-md border border-border flex items-center justify-center"}>
    <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
      {"arrow_back"}
    </span>
  </Link>
  <span className={"font-title text-title-md"}>
    {"Khôi phục mật khẩu"}
  </span>
  <span className={"w-9"}></span>
</header>

<main className={"flex-1 p-4 flex flex-col justify-center"}>
  <section className={"bg-surface border border-border rounded-xl p-5 flex flex-col gap-4"}>
    <div>
      <h1 className={"font-headline text-headline-md text-on-surface"}>
        {"Quên mật khẩu?"}
      </h1>
      <p className={"font-body text-body-md text-on-surface-muted pt-1"}>
        {"Nhập email đã đăng ký để nhận liên kết đặt lại mật khẩu."}
      </p>
    </div>
    <div className={"flex flex-col gap-1.5"}>
      <label htmlFor={"mob-09-mfp-email"} className={"font-label text-label-md"}>
        {"Email tài khoản"}
      </label>
      <input id={"mob-09-mfp-email"} type={"email"} placeholder={"minhanh.tran@gmail.com"} className={"rounded-md border border-border bg-background px-3 py-2.5 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} />
    </div>
    <button type={"button"} className={"w-full py-3 rounded-md bg-primary text-on-primary font-label text-label-lg"} data-demo-action={"placeholder"}>
      {"Gửi liên kết đặt lại"}
    </button>
  </section>
</main>

    </div>
  );
}
