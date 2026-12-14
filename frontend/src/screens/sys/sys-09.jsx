import Link from "next/link";
import { Shared422a525f2d39 } from "../../components/shared-shells";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"sys-09"}>

<Shared422a525f2d39 />

<main className={"flex-1 flex items-center justify-center p-gutter-lg"}>
  <section className={"max-w-lg w-full bg-surface border border-border rounded-xl p-gutter-xl text-center flex flex-col items-center gap-5"}>
    <div className={"w-16 h-16 rounded-2xl bg-error-container text-on-error-container flex items-center justify-center"}>
      <span className={"material-symbols-outlined text-[34px]"} aria-hidden={"true"}>
        {"person_off"}
      </span>
    </div>
    <div className={"flex flex-col gap-2"}>
      <h1 className={"font-headline text-headline-md text-on-surface"}>
        {"Tài khoản của bạn đang bị tạm khóa"}
      </h1>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"\n          Tài khoản này tạm thời bị hạn chế truy cập do phát hiện hoạt động bất thường hoặc vi phạm tiêu chuẩn cộng đồng TripMate AI.\n        "}
      </p>
    </div>
    <div className={"w-full p-4 rounded-lg bg-background border border-border text-left font-body text-body-md flex flex-col gap-1"}>
      <span className={"font-label text-label-sm text-on-surface-muted"}>
        {"Mã hồ sơ kiểm duyệt: "}
        <strong className={"font-mono text-on-surface"}>
          {"#SUS-2026-412"}
        </strong>
      </span>
      <span className={"text-on-surface-muted"}>
        {"Nếu bạn cho rằng đây là nhầm lẫn, vui lòng gửi yêu cầu xem xét lại kèm mã hồ sơ trên."}
      </span>
    </div>
    <div className={"w-full flex flex-col sm:flex-row items-center justify-center gap-3 pt-1"}>
      <a href={"mailto:hotro@tripmate.vn?subject=Khang%20nghi%20SUS-2026-412"} className={"w-full sm:w-auto px-5 py-2.5 rounded-md bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md"}>
        {"Liên hệ hỗ trợ & Khiếu nại"}
      </a>
      <Link href={"/"} className={"w-full sm:w-auto px-5 py-2.5 rounded-md border border-border bg-surface hover:bg-background text-on-surface font-label text-label-md"}>
        {"Về trang chủ"}
      </Link>
    </div>
  </section>
</main>

    </div>
  );
}
