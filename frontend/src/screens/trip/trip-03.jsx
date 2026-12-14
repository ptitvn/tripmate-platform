import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"trip-03"}>



<main className={"flex-1 max-w-[720px] w-full mx-auto px-gutter-md py-gutter-xl"}>
  <section className={"bg-surface border border-border rounded-xl p-gutter-xl flex flex-col gap-gutter-lg"}>
    <div className={"flex flex-col gap-1"}>
      <h1 className={"font-headline text-headline-sm text-on-surface"}>
        {"Ai sẽ tham gia chuyến đi này?"}
      </h1>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Thông tin giúp AI điều chỉnh lịch trình và cách chia chi phí phù hợp."}
      </p>
    </div>
    <form className={"flex flex-col gap-gutter-lg"} data-next-route={"/ai-planner"}>
      <div className={"grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm"}>
        <button type={"button"} className={"p-3 rounded-lg bg-background border border-border text-on-surface font-label text-label-lg"} data-demo-action={"placeholder"}>
          {"Solo"}
        </button>
        <button type={"button"} className={"p-3 rounded-lg bg-background border border-border text-on-surface font-label text-label-lg"} data-demo-action={"placeholder"}>
          {"Cặp đôi"}
        </button>
        <button type={"button"} className={"p-3 rounded-lg bg-background border border-border text-on-surface font-label text-label-lg"} data-demo-action={"placeholder"}>
          {"Gia đình"}
        </button>
        <button type={"button"} className={"p-3 rounded-lg bg-secondary border-2 border-primary text-on-secondary font-label text-label-lg"} data-demo-action={"placeholder"}>
          {"Nhóm bạn"}
        </button>
      </div>
      <label className={"flex items-center justify-between p-gutter-md rounded-lg bg-background border border-border"}>
        <span className={"font-label text-label-lg text-on-surface"}>
          {"Số lượng thành viên"}
        </span>
        <input type={"number"} min={"1"} max={"30"} className={"w-24 px-3 py-1.5 rounded-md bg-surface border border-border text-center font-mono text-mono-md tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"4"} />
      </label>
      <div className={"flex flex-col gap-2"}>
        <span className={"font-label text-label-md text-on-surface"}>
          {"Sở thích ưu tiên"}
        </span>
        <div className={"flex flex-wrap gap-2"}>
          <button type={"button"} className={"px-3.5 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
            {"Săn mây"}
          </button>
          <button type={"button"} className={"px-3.5 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
            {"Cà phê đẹp"}
          </button>
          <button type={"button"} className={"px-3.5 py-1.5 rounded-full bg-background border border-border text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
            {"Ẩm thực đêm"}
          </button>
          <button type={"button"} className={"px-3.5 py-1.5 rounded-full bg-background border border-border text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
            {"Check-in thiên nhiên"}
          </button>
        </div>
      </div>
      <div className={"pt-gutter-md border-t border-border flex items-center justify-between"}>
        <Link href={"/screens/trip-02"} className={"px-gutter-md py-2.5 rounded-md bg-surface border border-border text-on-surface font-label text-label-lg"}>
          {"Quay lại"}
        </Link>
        <button type={"submit"} className={"inline-flex items-center gap-2 px-gutter-lg py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
          <span>
            {"Tiếp tục: Ngân sách & Chỗ ở"}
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
