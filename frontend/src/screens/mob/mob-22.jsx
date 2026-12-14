import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"mob-22"}>

<header className={"sticky top-0 z-20 h-14 bg-surface border-b border-border px-4 flex items-center justify-between"}>
  <Link href={"/screens/mob-19"} aria-label={"Quay lại"} className={"w-9 h-9 rounded-md border border-border flex items-center justify-center"}>
    <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
      {"arrow_back"}
    </span>
  </Link>
  <h1 className={"font-title text-title-md"}>
    {"Quyết toán công nợ"}
  </h1>
  <span className={"w-9"}></span>
</header>

<main className={"flex-1 p-4 flex flex-col gap-4 pb-24"}>
  <section className={"bg-primary-container border border-primary/20 rounded-xl p-4 flex items-center justify-between"}>
    <div>
      <span className={"font-label text-label-sm text-on-primary-container"}>
        {"Bạn cần nhận lại"}
      </span>
      <p className={"font-headline text-headline-sm font-mono text-on-primary-container tabular-nums mt-0.5"}>
        {"+2.180.000₫"}
      </p>
    </div>
    <span className={"px-2.5 py-1 rounded-full bg-surface text-primary font-label text-label-sm"}>
      {"2 giao dịch chờ"}
    </span>
  </section>
  <section className={"flex flex-col gap-3"}>
    <h2 className={"font-title text-title-md"}>
      {"Đề xuất thanh toán tối ưu"}
    </h2>
    <article className={"bg-surface border border-border rounded-xl p-4 flex flex-col gap-3"}>
      <div className={"flex items-center justify-between"}>
        <div className={"flex items-center gap-2"}>
          <span className={"font-title text-title-md"}>
            {"Hoàng Nam"}
          </span>
          <span className={"material-symbols-outlined text-[16px] text-on-surface-muted"} aria-hidden={"true"}>
            {"arrow_forward"}
          </span>
          <span className={"font-title text-title-md text-primary"}>
            {"Minh Anh"}
          </span>
        </div>
        <span className={"font-mono text-title-md font-semibold tabular-nums"}>
          {"1.450.000₫"}
        </span>
      </div>
      <div className={"flex gap-2"}>
        <button type={"button"} className={"flex-1 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Đánh dấu đã nhận"}
        </button>
        <button type={"button"} className={"px-3.5 py-2.5 rounded-md border border-border font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Nhắc"}
        </button>
      </div>
    </article>
    <article className={"bg-surface border border-border rounded-xl p-4 flex flex-col gap-3"}>
      <div className={"flex items-center justify-between"}>
        <div className={"flex items-center gap-2"}>
          <span className={"font-title text-title-md"}>
            {"Thảo Nhi"}
          </span>
          <span className={"material-symbols-outlined text-[16px] text-on-surface-muted"} aria-hidden={"true"}>
            {"arrow_forward"}
          </span>
          <span className={"font-title text-title-md text-primary"}>
            {"Minh Anh"}
          </span>
        </div>
        <span className={"font-mono text-title-md font-semibold tabular-nums"}>
          {"730.000₫"}
        </span>
      </div>
      <div className={"flex gap-2"}>
        <button type={"button"} className={"flex-1 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Đánh dấu đã nhận"}
        </button>
        <button type={"button"} className={"px-3.5 py-2.5 rounded-md border border-border font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Nhắc"}
        </button>
      </div>
    </article>
    <article className={"bg-surface border border-border rounded-xl p-4 flex items-center justify-between"}>
      <div>
        <span className={"font-title text-title-md"}>
          {"Quốc Bảo → Minh Anh"}
        </span>
        <p className={"font-mono text-label-sm text-on-surface-muted tabular-nums"}>
          {"1.090.000₫ · Đã chuyển khoản 20/12"}
        </p>
      </div>
      <span className={"px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
        {"Đã xong"}
      </span>
    </article>
  </section>
</main>

    </div>
  );
}
