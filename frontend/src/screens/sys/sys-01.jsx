import Link from "next/link";
import { Shared7b86b947312e } from "../../components/shared-shells";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"sys-01"}>

<Shared7b86b947312e />

<main className={"flex-1 flex items-center justify-center p-gutter-lg"}>
  <section className={"max-w-lg w-full bg-surface border border-border rounded-xl p-gutter-xl text-center flex flex-col items-center gap-5"}>
    <div className={"w-16 h-16 rounded-2xl bg-primary-container text-primary flex items-center justify-center"}>
      <span className={"material-symbols-outlined text-[34px]"} aria-hidden={"true"}>
        {"wrong_location"}
      </span>
    </div>
    <div className={"flex flex-col gap-2"}>
      <span className={"font-mono text-label-md text-primary uppercase tracking-wider"}>
        {"Lỗi 404"}
      </span>
      <h1 className={"font-headline text-headline-md text-on-surface"}>
        {"Có vẻ bạn đã đi lạc khỏi bản đồ"}
      </h1>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"\n          Trang hoặc lịch trình bạn đang tìm kiếm không tồn tại, đã được đổi địa chỉ hoặc chuyển sang chế độ riêng tư.\n        "}
      </p>
    </div>
    <div className={"w-full flex flex-col sm:flex-row items-center justify-center gap-3 pt-2"}>
      <Link href={"/dashboard"} className={"w-full sm:w-auto px-5 py-2.5 rounded-md bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md"}>
        {"Về trang chủ"}
      </Link>
      <Link href={"/explore"} className={"w-full sm:w-auto px-5 py-2.5 rounded-md border border-border bg-surface hover:bg-background text-on-surface font-label text-label-md"}>
        {"Khám phá điểm đến"}
      </Link>
    </div>
    <Link href={"/"} className={"font-label text-label-sm text-on-surface-muted hover:text-primary"}>
      {"← Quay lại trang trước"}
    </Link>
  </section>
</main>

    </div>
  );
}
