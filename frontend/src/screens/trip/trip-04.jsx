import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"trip-04"}>



<main className={"flex-1 max-w-[720px] w-full mx-auto px-gutter-md py-gutter-xl"}>
  <section className={"bg-surface border border-border rounded-xl p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg"}>
    <div className={"flex flex-col gap-1"}>
      <h1 className={"font-headline text-headline-sm text-on-surface text-balance"}>
        {"Ngân sách dự kiến & phong cách chuyến đi"}
      </h1>
      <p className={"font-body text-body-md text-on-surface-muted text-pretty"}>
        {"Mức chi tiêu giúp TripMate AI đề xuất quán ăn, điểm tham quan và nhịp độ di chuyển phù hợp."}
      </p>
    </div>
    <form className={"flex flex-col gap-gutter-lg"} data-next-route={"/screens/trip-05"}>
      <div className={"flex flex-col gap-2"}>
        <span className={"font-label text-label-md text-on-surface"}>
          {"Phân khúc chi tiêu"}
        </span>
        <div className={"grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm"}>
          <button type={"button"} className={"p-gutter-md rounded-lg bg-background border border-border text-left flex flex-col gap-1 hover:border-primary"} data-demo-action={"placeholder"}>
            <span className={"font-title text-title-md text-on-surface"}>
              {"Tiết kiệm"}
            </span>
            <span className={"font-mono text-mono-md text-on-surface-muted tabular-nums"}>
              {"~2 – 3.5tr / người"}
            </span>
            <span className={"font-body text-body-md text-on-surface-muted"}>
              {"Ưu tiên quán địa phương, xe máy, homestay."}
            </span>
          </button>
          <button type={"button"} className={"p-gutter-md rounded-lg bg-secondary border-2 border-primary text-left flex flex-col gap-1"} data-demo-action={"placeholder"}>
            <span className={"font-title text-title-md text-on-secondary"}>
              {"Cân bằng"}
            </span>
            <span className={"font-mono text-mono-md text-on-secondary tabular-nums"}>
              {"~4 – 6.5tr / người"}
            </span>
            <span className={"font-body text-body-md text-on-secondary"}>
              {"Kết hợp trải nghiệm đặc sắc và nghỉ dưỡng vừa phải."}
            </span>
          </button>
          <button type={"button"} className={"p-gutter-md rounded-lg bg-background border border-border text-left flex flex-col gap-1 hover:border-primary"} data-demo-action={"placeholder"}>
            <span className={"font-title text-title-md text-on-surface"}>
              {"Thoải mái"}
            </span>
            <span className={"font-mono text-mono-md text-on-surface-muted tabular-nums"}>
              {"8tr+ / người"}
            </span>
            <span className={"font-body text-body-md text-on-surface-muted"}>
              {"Resort, xe riêng, nhà hàng chọn lọc."}
            </span>
          </button>
        </div>
      </div>
      <label className={"flex flex-col gap-1.5"}>
        <div className={"flex items-center justify-between gap-2"}>
          <span className={"font-label text-label-md text-on-surface"}>
            {"Tổng ngân sách cả nhóm (4 người)"}
          </span>
          <span className={"font-mono text-mono-md text-primary tabular-nums"}>
            {"18.000.000₫"}
          </span>
        </div>
        <input type={"text"} inputMode={"numeric"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface font-mono text-mono-md tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"18.000.000"} />
        <span className={"font-body text-body-md text-on-surface-muted"}>
          {"Tương đương "}
          <strong className={"font-mono text-on-surface tabular-nums"}>
            {"4.500.000₫"}
          </strong>
          {" / người cho 4 ngày 3 đêm."}
        </span>
      </label>
      <div className={"flex flex-col gap-2"}>
        <span className={"font-label text-label-md text-on-surface"}>
          {"Nhịp độ lịch trình"}
        </span>
        <div className={"grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm"}>
          <button type={"button"} className={"px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface font-label text-label-lg hover:border-primary"} data-demo-action={"placeholder"}>
            {"Thong thả (2–3 điểm/ngày)"}
          </button>
          <button type={"button"} className={"px-3.5 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-lg"} data-demo-action={"placeholder"}>
            {"Vừa phải (4–5 điểm/ngày)"}
          </button>
          <button type={"button"} className={"px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface font-label text-label-lg hover:border-primary"} data-demo-action={"placeholder"}>
            {"Khám phá dày (6+ điểm)"}
          </button>
        </div>
      </div>
      <div className={"pt-gutter-md border-t border-border flex items-center justify-between gap-3"}>
        <Link href={"/screens/trip-03"} className={"px-gutter-md py-2.5 rounded-md bg-surface border border-border text-on-surface font-label text-label-lg"}>
          {"Quay lại"}
        </Link>
        <button type={"submit"} className={"inline-flex items-center gap-2 px-gutter-lg py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
          <span>
            {"Tiếp tục: Nhu cầu chỗ ở"}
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
