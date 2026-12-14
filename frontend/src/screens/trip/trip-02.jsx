import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"trip-02"}>



<main className={"flex-1 max-w-[720px] w-full mx-auto px-gutter-md py-gutter-xl"}>
  <section className={"bg-surface border border-border rounded-xl p-gutter-xl flex flex-col gap-gutter-lg"}>
    <div className={"flex flex-col gap-1"}>
      <h1 className={"font-headline text-headline-sm text-on-surface"}>
        {"Chọn ngày khởi hành và ngày về"}
      </h1>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Chuyến đi Đà Lạt của bạn kéo dài bao lâu?"}
      </p>
    </div>
    <form className={"flex flex-col gap-gutter-md"} data-next-route={"/screens/trip-03"}>
      <div className={"grid grid-cols-1 sm:grid-cols-2 gap-gutter-md"}>
        <label className={"flex flex-col gap-1.5"}>
          <span className={"font-label text-label-md text-on-surface"}>
            {"Ngày khởi hành"}
          </span>
          <input type={"date"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"2026-12-18"} />
        </label>
        <label className={"flex flex-col gap-1.5"}>
          <span className={"font-label text-label-md text-on-surface"}>
            {"Ngày về"}
          </span>
          <input type={"date"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"2026-12-21"} />
        </label>
      </div>
      <div className={"p-gutter-md rounded-lg bg-secondary border border-border flex items-center justify-between"}>
        <div className={"flex items-center gap-2.5"}>
          <span className={"material-symbols-outlined text-[20px] text-primary"} aria-hidden={"true"}>
            {"schedule"}
          </span>
          <span className={"font-label text-label-lg text-on-secondary"}>
            {"Thời lượng chuyến đi"}
          </span>
        </div>
        <span className={"font-mono text-mono-md text-on-secondary tabular-nums"}>
          {"4 ngày 3 đêm"}
        </span>
      </div>
      <label className={"flex items-center gap-2.5 cursor-pointer"}>
        <input type={"checkbox"} className={"rounded-sm border-border text-primary focus:ring-primary"} />
        <span className={"font-body text-body-md text-on-surface"}>
          {"Ngày đi của tôi có thể linh hoạt (+/- 1 ngày)"}
        </span>
      </label>
      <div className={"pt-gutter-md border-t border-border flex items-center justify-between"}>
        <Link href={"/trips/new"} className={"px-gutter-md py-2.5 rounded-md bg-surface border border-border text-on-surface font-label text-label-lg"}>
          {"Quay lại"}
        </Link>
        <button type={"submit"} className={"inline-flex items-center gap-2 px-gutter-lg py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
          <span>
            {"Tiếp tục: Thành viên"}
          </span>
          <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
            {"arrow_forward"}
          </span>
        </button>
      </div>
    </form>
  </section>
</main>

    </div>
  );
}
