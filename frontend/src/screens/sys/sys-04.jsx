import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"sys-04"}>

<header className={"h-16 bg-surface border-b border-border px-gutter-lg flex items-center justify-between"}>
  <div className={"flex items-center gap-2.5"}>
    <span className={"w-8 h-8 rounded-md bg-primary text-on-primary flex items-center justify-center"}>
      <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
        {"explore"}
      </span>
    </span>
    <span className={"font-headline text-title-md text-on-surface"}>
      {"TripMate AI"}
    </span>
  </div>
  <span className={"px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm"}>
    {"Bảo trì định kỳ"}
  </span>
</header>

<main className={"flex-1 flex items-center justify-center p-gutter-lg"}>
  <section className={"max-w-lg w-full bg-surface border border-border rounded-xl p-gutter-xl text-center flex flex-col items-center gap-5"}>
    <div className={"w-16 h-16 rounded-2xl bg-secondary text-primary flex items-center justify-center"}>
      <span className={"material-symbols-outlined text-[34px]"} aria-hidden={"true"}>
        {"engineering"}
      </span>
    </div>
    <div className={"flex flex-col gap-2"}>
      <h1 className={"font-headline text-headline-md text-on-surface"}>
        {"TripMate AI đang nâng cấp hệ thống"}
      </h1>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"\n          Chúng tôi đang bảo trì máy chủ để tối ưu tốc độ tạo lịch trình AI và đồng bộ bản đồ. Mọi dữ liệu chuyến đi của bạn đều được bảo toàn.\n        "}
      </p>
    </div>
    <div className={"w-full p-4 rounded-lg bg-background border border-border flex items-center justify-between font-body text-body-md"}>
      <span className={"text-on-surface-muted"}>
        {"Thời gian dự kiến hoàn tất:"}
      </span>
      <span className={"font-mono text-title-md text-primary tabular-nums"}>
        {"03:30 • 12/12/2026"}
      </span>
    </div>
    <div className={"w-full flex flex-col sm:flex-row items-center justify-center gap-3 pt-1"}>
      <button type={"button"} className={"w-full sm:w-auto px-5 py-2.5 rounded-md bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
        {"Kiểm tra lại trạng thái"}
      </button>
      <a href={"mailto:hotro@tripmate.vn"} className={"w-full sm:w-auto px-5 py-2.5 rounded-md border border-border bg-surface hover:bg-background text-on-surface font-label text-label-md"}>
        {"Liên hệ hỗ trợ"}
      </a>
    </div>
  </section>
</main>

    </div>
  );
}
