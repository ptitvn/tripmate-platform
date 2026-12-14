import Link from "next/link";
import { Shared7b86b947312e } from "../../components/shared-shells";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"sys-02"}>

<Shared7b86b947312e />

<main className={"flex-1 flex items-center justify-center p-gutter-lg"}>
  <section className={"max-w-lg w-full bg-surface border border-border rounded-xl p-gutter-xl text-center flex flex-col items-center gap-5"}>
    <div className={"w-16 h-16 rounded-2xl bg-warning-container text-on-warning-container flex items-center justify-center"}>
      <span className={"material-symbols-outlined text-[34px]"} aria-hidden={"true"}>
        {"lock_person"}
      </span>
    </div>
    <div className={"flex flex-col gap-2"}>
      <span className={"font-mono text-label-md text-accent-text uppercase tracking-wider"}>
        {"Lỗi 403"}
      </span>
      <h1 className={"font-headline text-headline-md text-on-surface"}>
        {"Bạn không có quyền truy cập mục này"}
      </h1>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"\n          Chuyến đi hoặc khu vực quản trị này chỉ dành cho thành viên được cấp quyền. Hãy yêu cầu trưởng nhóm chia sẻ quyền hoặc đăng nhập bằng tài khoản khác.\n        "}
      </p>
    </div>
    <div className={"w-full flex flex-col sm:flex-row items-center justify-center gap-3 pt-2"}>
      <Link href={"/dashboard"} className={"w-full sm:w-auto px-5 py-2.5 rounded-md bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md"}>
        {"Về trang chủ"}
      </Link>
      <Link href={"/login"} className={"w-full sm:w-auto px-5 py-2.5 rounded-md border border-border bg-surface hover:bg-background text-on-surface font-label text-label-md"}>
        {"Đổi tài khoản"}
      </Link>
    </div>
    <span className={"font-label text-label-sm text-on-surface-muted"}>
      {"Cần hỗ trợ? Liên hệ "}
      <strong className={"text-primary"}>
        {"hotro@tripmate.vn"}
      </strong>
    </span>
  </section>
</main>

    </div>
  );
}
