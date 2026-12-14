import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex items-center justify-center p-gutter-md"} data-screen={"trip-07"}>

<main className={"w-full max-w-[560px]"}>
  <section className={"bg-surface border border-border rounded-xl p-gutter-xl flex flex-col items-center text-center gap-gutter-lg"}>
    <div className={"w-16 h-16 rounded-full bg-success-container text-on-success-container flex items-center justify-center"}>
      <span className={"material-symbols-outlined text-[32px]"} aria-hidden={"true"}>
        {"celebration"}
      </span>
    </div>
    <div className={"flex flex-col gap-1.5"}>
      <h1 className={"font-headline text-headline-sm text-on-surface text-balance"}>
        {"Chuyến đi \"Đà Lạt 4N3Đ cùng hội bạn\" đã sẵn sàng!"}
      </h1>
      <p className={"font-body text-body-md text-on-surface-muted text-pretty"}>
        {"Không gian lập kế hoạch đã được khởi tạo cho 4 thành viên từ 18/12 đến 21/12/2026."}
      </p>
    </div>
    <div className={"w-full p-gutter-md rounded-lg bg-background border border-border grid grid-cols-3 gap-gutter-sm text-center"}>
      <div className={"flex flex-col"}>
        <span className={"font-label text-label-md text-on-surface-muted"}>
          {"Thời lượng"}
        </span>
        <span className={"font-mono text-mono-md text-on-surface tabular-nums"}>
          {"4N3Đ"}
        </span>
      </div>
      <div className={"flex flex-col"}>
        <span className={"font-label text-label-md text-on-surface-muted"}>
          {"Ngân sách"}
        </span>
        <span className={"font-mono text-mono-md text-on-surface tabular-nums"}>
          {"18.000.000₫"}
        </span>
      </div>
      <div className={"flex flex-col"}>
        <span className={"font-label text-label-md text-on-surface-muted"}>
          {"Lịch trình AI"}
        </span>
        <span className={"font-label text-label-lg text-primary"}>
          {"Đã sẵn sàng"}
        </span>
      </div>
    </div>
    <div className={"w-full flex flex-col sm:flex-row gap-gutter-sm"}>
      <Link href={"/trips/overview"} className={"flex-1 inline-flex items-center justify-center gap-2 px-gutter-md py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
        <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
          {"luggage"}
        </span>
        <span>
          {"Vào không gian chuyến đi"}
        </span>
      </Link>
      <Link href={"/ai-planner"} className={"flex-1 inline-flex items-center justify-center gap-2 px-gutter-md py-3 rounded-md bg-secondary text-on-secondary hover:bg-primary-container font-label text-label-lg"}>
        <span className={"material-symbols-outlined text-[18px] text-primary"} aria-hidden={"true"}>
          {"auto_awesome"}
        </span>
        <span>
          {"Xem gợi ý AI"}
        </span>
      </Link>
    </div>
    <Link href={"/dashboard"} className={"font-label text-label-md text-on-surface-muted hover:text-on-surface"}>
      {"Về bảng điều khiển tổng quan"}
    </Link>
  </section>
</main>

    </div>
  );
}
