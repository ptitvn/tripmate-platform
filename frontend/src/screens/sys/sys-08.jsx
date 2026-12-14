import Link from "next/link";
import { Shared422a525f2d39 } from "../../components/shared-shells";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"sys-08"}>

<Shared422a525f2d39 />

<main className={"flex-1 flex items-center justify-center p-gutter-lg"}>
  <section className={"max-w-lg w-full bg-surface border border-border rounded-xl p-gutter-xl text-center flex flex-col items-center gap-5"}>
    <div className={"w-16 h-16 rounded-2xl bg-primary-container text-primary flex items-center justify-center"}>
      <span className={"material-symbols-outlined text-[34px]"} aria-hidden={"true"}>
        {"schedule"}
      </span>
    </div>
    <div className={"flex flex-col gap-2"}>
      <h1 className={"font-headline text-headline-md text-on-surface"}>
        {"Phiên đăng nhập đã hết hạn"}
      </h1>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"\n          Để bảo vệ thông tin chuyến đi và tài chính nhóm của bạn, hệ thống tự động đăng xuất sau một thời gian không hoạt động. Vui lòng đăng nhập lại để tiếp tục.\n        "}
      </p>
    </div>
    <div className={"w-full flex flex-col sm:flex-row items-center justify-center gap-3 pt-2"}>
      <Link href={"/login"} className={"w-full sm:w-auto px-6 py-2.5 rounded-md bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md"}>
        {"Đăng nhập lại"}
      </Link>
      <Link href={"/"} className={"w-full sm:w-auto px-5 py-2.5 rounded-md border border-border bg-surface hover:bg-background text-on-surface font-label text-label-md"}>
        {"Về trang chủ"}
      </Link>
    </div>
  </section>
</main>

    </div>
  );
}
