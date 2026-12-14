import Link from "next/link";
import { Shared422a525f2d39 } from "../../components/shared-shells";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"sys-10"}>

<Shared422a525f2d39 />

<main className={"flex-1 flex items-center justify-center p-gutter-lg"}>
  <section className={"max-w-lg w-full bg-surface border border-border rounded-xl p-gutter-xl text-center flex flex-col items-center gap-5"}>
    <div className={"w-16 h-16 rounded-2xl bg-warning-container text-on-warning-container flex items-center justify-center"}>
      <span className={"material-symbols-outlined text-[34px]"} aria-hidden={"true"}>
        {"link_off"}
      </span>
    </div>
    <div className={"flex flex-col gap-2"}>
      <h1 className={"font-headline text-headline-md text-on-surface"}>
        {"Liên kết lời mời không hợp lệ hoặc đã hết hạn"}
      </h1>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"\n          Lời mời tham gia chuyến đi này đã quá thời hạn hiệu lực 7 ngày, đã được sử dụng hoặc bị trưởng nhóm thu hồi.\n        "}
      </p>
    </div>
    <div className={"w-full flex flex-col sm:flex-row items-center justify-center gap-3 pt-2"}>
      <Link href={"/dashboard"} className={"w-full sm:w-auto px-5 py-2.5 rounded-md bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md"}>
        {"Về chuyến đi của tôi"}
      </Link>
      <Link href={"/"} className={"w-full sm:w-auto px-5 py-2.5 rounded-md border border-border bg-surface hover:bg-background text-on-surface font-label text-label-md"}>
        {"Về trang chủ"}
      </Link>
    </div>
    <span className={"font-label text-label-sm text-on-surface-muted"}>
      {"Hãy nhắn trưởng nhóm gửi lại một liên kết mời mới nhé!"}
    </span>
  </section>
</main>

    </div>
  );
}
