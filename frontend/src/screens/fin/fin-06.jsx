import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"fin-06"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl max-w-[1160px] w-full mx-auto flex flex-col gap-gutter-lg"}>
    <nav aria-label={"Điều hướng tài chính"} className={"flex items-center gap-1 overflow-x-auto border-b border-border pb-1"}>
      <Link href={"/budget"} className={"px-3 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Tổng quan"}
      </Link>
      <Link href={"/screens/fin-02"} className={"px-3 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Phân bổ danh mục"}
      </Link>
      <Link href={"/screens/fin-03"} className={"px-3 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Danh sách chi tiêu"}
      </Link>
      <Link href={"/split"} aria-current={"page"} className={"px-3 py-2 rounded-md bg-secondary text-on-secondary font-label text-label-md shrink-0"}>
        {"Chia tiền nhóm"}
      </Link>
      <Link href={"/screens/fin-07"} className={"px-3 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Số dư thành viên"}
      </Link>
      <Link href={"/screens/fin-08"} className={"px-3 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Gợi ý tất toán"}
      </Link>
      <Link href={"/screens/fin-09"} className={"px-3 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Lịch sử tất toán"}
      </Link>
      <Link href={"/screens/fin-10"} className={"px-3 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Báo cáo"}
      </Link>
    </nav>
    <div>
      <h1 className={"font-headline text-headline-md text-on-surface"}>
        {"Tuỳ chỉnh chia tiền linh hoạt"}
      </h1>
      <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
        {"Chọn 1 trong 3 phương thức chia cho khoản chi: "}
        <strong className={"text-on-surface"}>
          {"Lẩu gà lá é Tao Ngộ (920.000₫)"}
        </strong>
        {"."}
      </p>
    </div>
    <div className={"grid grid-cols-1 md:grid-cols-3 gap-gutter-lg"}>
      <section className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-3"}>
        <div className={"flex items-center justify-between"}>
          <h2 className={"font-title text-title-md text-on-surface"}>
            {"1. Chia đều"}
          </h2>
          <span className={"px-2.5 py-0.5 rounded-full bg-background border border-border font-label text-label-sm text-on-surface-muted"}>
            {"25% / người"}
          </span>
        </div>
        <div className={"divide-y divide-border font-body text-body-md"}>
          <div className={"py-2 flex justify-between"}>
            <span>
              {"Nguyễn Minh Anh"}
            </span>
            <span className={"font-mono tabular-nums"}>
              {"230.000₫"}
            </span>
          </div>
          <div className={"py-2 flex justify-between"}>
            <span>
              {"Trần Thảo Vy"}
            </span>
            <span className={"font-mono tabular-nums"}>
              {"230.000₫"}
            </span>
          </div>
          <div className={"py-2 flex justify-between"}>
            <span>
              {"Lê Hoàng Nam"}
            </span>
            <span className={"font-mono tabular-nums"}>
              {"230.000₫"}
            </span>
          </div>
          <div className={"py-2 flex justify-between"}>
            <span>
              {"Phạm Quốc Bảo"}
            </span>
            <span className={"font-mono tabular-nums"}>
              {"230.000₫"}
            </span>
          </div>
        </div>
        <button type={"button"} className={"mt-auto w-full py-2 rounded-md border border-border bg-surface text-on-surface hover:bg-background font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Áp dụng chia đều"}
        </button>
      </section>
      <section className={"bg-surface border-2 border-primary rounded-xl p-gutter-lg flex flex-col gap-3"}>
        <div className={"flex items-center justify-between"}>
          <h2 className={"font-title text-title-md text-on-surface"}>
            {"2. Số tiền tuỳ chỉnh"}
          </h2>
          <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
            {"Đang chọn"}
          </span>
        </div>
        <div className={"flex flex-col gap-2.5 font-body text-body-md"}>
          <div className={"flex items-center justify-between gap-2"}>
            <label htmlFor={"fin-06-c-ma"} className={"text-on-surface"}>
              {"Minh Anh"}
            </label>
            <input id={"fin-06-c-ma"} type={"text"} className={"w-28 px-2.5 py-1.5 rounded-md bg-background border border-border font-mono text-mono-md text-right tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"250.000"} />
          </div>
          <div className={"flex items-center justify-between gap-2"}>
            <label htmlFor={"fin-06-c-tv"} className={"text-on-surface"}>
              {"Thảo Vy"}
            </label>
            <input id={"fin-06-c-tv"} type={"text"} className={"w-28 px-2.5 py-1.5 rounded-md bg-background border border-border font-mono text-mono-md text-right tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"250.000"} />
          </div>
          <div className={"flex items-center justify-between gap-2"}>
            <label htmlFor={"fin-06-c-hn"} className={"text-on-surface"}>
              {"Hoàng Nam"}
            </label>
            <input id={"fin-06-c-hn"} type={"text"} className={"w-28 px-2.5 py-1.5 rounded-md bg-background border border-border font-mono text-mono-md text-right tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"220.000"} />
          </div>
          <div className={"flex items-center justify-between gap-2"}>
            <label htmlFor={"fin-06-c-qb"} className={"text-on-surface"}>
              {"Quốc Bảo"}
            </label>
            <input id={"fin-06-c-qb"} type={"text"} className={"w-28 px-2.5 py-1.5 rounded-md bg-background border border-border font-mono text-mono-md text-right tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"200.000"} />
          </div>
        </div>
        <p className={"font-label text-label-sm text-primary tabular-nums"}>
          {"Tổng khớp: 920.000₫ / 920.000₫"}
        </p>
        <button type={"button"} className={"mt-auto w-full py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Lưu chia tuỳ chỉnh"}
        </button>
      </section>
      <section className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-3"}>
        <div className={"flex items-center justify-between"}>
          <h2 className={"font-title text-title-md text-on-surface"}>
            {"3. Theo phần trăm"}
          </h2>
          <span className={"px-2.5 py-0.5 rounded-full bg-background border border-border font-label text-label-sm text-on-surface-muted"}>
            {"Tổng 100%"}
          </span>
        </div>
        <div className={"flex flex-col gap-2.5 font-body text-body-md"}>
          <div className={"flex items-center justify-between gap-2"}>
            <label htmlFor={"fin-06-p-ma"} className={"text-on-surface"}>
              {"Minh Anh"}
            </label>
            <input id={"fin-06-p-ma"} type={"text"} className={"w-20 px-2.5 py-1.5 rounded-md bg-background border border-border font-mono text-mono-md text-right tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"30%"} />
          </div>
          <div className={"flex items-center justify-between gap-2"}>
            <label htmlFor={"fin-06-p-tv"} className={"text-on-surface"}>
              {"Thảo Vy"}
            </label>
            <input id={"fin-06-p-tv"} type={"text"} className={"w-20 px-2.5 py-1.5 rounded-md bg-background border border-border font-mono text-mono-md text-right tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"30%"} />
          </div>
          <div className={"flex items-center justify-between gap-2"}>
            <label htmlFor={"fin-06-p-hn"} className={"text-on-surface"}>
              {"Hoàng Nam"}
            </label>
            <input id={"fin-06-p-hn"} type={"text"} className={"w-20 px-2.5 py-1.5 rounded-md bg-background border border-border font-mono text-mono-md text-right tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"20%"} />
          </div>
          <div className={"flex items-center justify-between gap-2"}>
            <label htmlFor={"fin-06-p-qb"} className={"text-on-surface"}>
              {"Quốc Bảo"}
            </label>
            <input id={"fin-06-p-qb"} type={"text"} className={"w-20 px-2.5 py-1.5 rounded-md bg-background border border-border font-mono text-mono-md text-right tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"20%"} />
          </div>
        </div>
        <p className={"font-label text-label-sm text-on-surface-muted tabular-nums"}>
          {"Đã phân bổ: 100%"}
        </p>
        <button type={"button"} className={"mt-auto w-full py-2 rounded-md border border-border bg-surface text-on-surface hover:bg-background font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Áp dụng phần trăm"}
        </button>
      </section>
    </div>
  </main>
</div>

    </div>
  );
}
