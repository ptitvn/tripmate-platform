import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"sys-03"}>

<header className={"h-16 bg-surface border-b border-border px-gutter-lg flex items-center justify-between"}>
  <Link href={"/"} className={"flex items-center gap-2.5"}>
    <span className={"w-8 h-8 rounded-md bg-primary text-on-primary flex items-center justify-center"}>
      <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
        {"explore"}
      </span>
    </span>
    <span className={"font-headline text-title-md text-on-surface"}>
      {"TripMate AI"}
    </span>
  </Link>
  <span className={"font-label text-label-sm text-on-surface-muted"}>
    {"Mã tham chiếu: "}
    <span className={"font-mono"}>
      {"REF-500-82A"}
    </span>
  </span>
</header>

<main className={"flex-1 flex items-center justify-center p-gutter-lg"}>
  <section className={"max-w-lg w-full bg-surface border border-border rounded-xl p-gutter-xl text-center flex flex-col items-center gap-5"}>
    <div className={"w-16 h-16 rounded-2xl bg-error-container text-on-error-container flex items-center justify-center"}>
      <span className={"material-symbols-outlined text-[34px]"} aria-hidden={"true"}>
        {"cloud_alert"}
      </span>
    </div>
    <div className={"flex flex-col gap-2"}>
      <span className={"font-mono text-label-md text-error uppercase tracking-wider"}>
        {"Lỗi 500"}
      </span>
      <h1 className={"font-headline text-headline-md text-on-surface"}>
        {"Hệ thống đang gặp sự cố tạm thời"}
      </h1>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"\n          Rất tiếc, máy chủ vừa gặp trục trặc khi xử lý yêu cầu của bạn. Dữ liệu chuyến đi của bạn vẫn được lưu an toàn. Vui lòng thử tải lại sau ít phút.\n        "}
      </p>
    </div>
    <div className={"w-full flex flex-col sm:flex-row items-center justify-center gap-3 pt-2"}>
      <button type={"button"} className={"w-full sm:w-auto px-5 py-2.5 rounded-md bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
        {"Thử tải lại trang"}
      </button>
      <Link href={"/dashboard"} className={"w-full sm:w-auto px-5 py-2.5 rounded-md border border-border bg-surface hover:bg-background text-on-surface font-label text-label-md"}>
        {"Về trang chủ"}
      </Link>
    </div>
    <span className={"font-label text-label-sm text-on-surface-muted"}>
      {"Nếu sự cố tiếp diễn, hãy gửi mã "}
      <strong className={"font-mono text-on-surface"}>
        {"REF-500-82A"}
      </strong>
      {" tới bộ phận hỗ trợ."}
    </span>
  </section>
</main>

    </div>
  );
}
