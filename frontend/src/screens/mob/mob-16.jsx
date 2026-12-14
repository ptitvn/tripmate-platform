import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"mob-16"}>

<header className={"sticky top-0 z-20 h-14 bg-surface border-b border-border px-4 flex items-center justify-between"}>
  <Link href={"/screens/mob-15"} aria-label={"Quay lại"} className={"w-9 h-9 rounded-md border border-border flex items-center justify-center"}>
    <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
      {"arrow_back"}
    </span>
  </Link>
  <div className={"text-center"}>
    <h1 className={"font-title text-title-md"}>
      {"3 Phương án cho bạn"}
    </h1>
    <p className={"font-label text-label-sm text-on-surface-muted"}>
      {"Chi phí ước tính · Tùy chỉnh 0 credit"}
    </p>
  </div>
  <Link href={"/screens/mob-15"} className={"font-label text-label-sm text-primary"}>
    {"Đổi gu"}
  </Link>
</header>

<main className={"flex-1 p-4 flex flex-col gap-4 pb-24"}>
  <section className={"flex gap-2.5 overflow-x-auto pb-1"}>
    <button type={"button"} className={"w-60 shrink-0 p-3.5 rounded-xl bg-primary-container border-2 border-primary text-left flex flex-col gap-1"} data-choice={"single"} aria-pressed={"true"}>
      <div className={"flex items-center justify-between"}>
        <span className={"px-2 py-0.5 rounded-full bg-surface text-primary font-label text-label-sm"}>
          {"Phương án A · 94%"}
        </span>
        <span className={"material-symbols-outlined text-primary text-[18px]"} aria-hidden={"true"}>
          {"check_circle"}
        </span>
      </div>
      <h2 className={"font-title text-title-md text-on-primary-container mt-1"}>
        {"Chữa lành & Săn mây"}
      </h2>
      <p className={"font-mono text-label-md text-on-primary-container tabular-nums"}>
        {"~3.200.000₫ / người"}
      </p>
    </button>
    <button type={"button"} className={"w-60 shrink-0 p-3.5 rounded-xl bg-surface border border-border text-left flex flex-col gap-1"} data-choice={"single"} aria-pressed={"false"}>
      <span className={"px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm self-start"}>
        {"Phương án B · 88%"}
      </span>
      <h2 className={"font-title text-title-md text-on-surface mt-1"}>
        {"Khám phá & Thiên nhiên"}
      </h2>
      <p className={"font-mono text-label-md text-on-surface-muted tabular-nums"}>
        {"~3.475.000₫ / người"}
      </p>
    </button>
    <button type={"button"} className={"w-60 shrink-0 p-3.5 rounded-xl bg-surface border border-border text-left flex flex-col gap-1"} data-choice={"single"} aria-pressed={"false"}>
      <span className={"px-2 py-0.5 rounded-full bg-accent-container text-on-accent-container font-label text-label-sm self-start"}>
        {"Phương án C · 85%"}
      </span>
      <h2 className={"font-title text-title-md text-on-surface mt-1"}>
        {"Ẩm thực & Check-in"}
      </h2>
      <p className={"font-mono text-label-md text-on-surface-muted tabular-nums"}>
        {"~3.350.000₫ / người"}
      </p>
    </button>
  </section>
  <section className={"bg-surface border border-border rounded-xl p-3.5 flex flex-col gap-2"}>
    <div className={"flex items-center justify-between"}>
      <h2 className={"font-title text-title-md"}>
        {"So sánh nhanh A / B / C"}
      </h2>
      <span className={"font-label text-label-sm text-primary"}>
        {"Nhóm 4 người · 4N3Đ"}
      </span>
    </div>
    <div className={"grid grid-cols-3 gap-2 text-center font-mono text-label-sm pt-1"}>
      <div className={"p-2 rounded-lg bg-primary-container"}>
        <p className={"font-semibold text-on-primary-container"}>
          {"A: 12.8tr"}
        </p>
        <p className={"text-on-primary-container"}>
          {"Nhịp chậm"}
        </p>
      </div>
      <div className={"p-2 rounded-lg bg-background"}>
        <p className={"font-semibold"}>
          {"B: 13.9tr"}
        </p>
        <p className={"text-on-surface-muted"}>
          {"Nhịp vừa"}
        </p>
      </div>
      <div className={"p-2 rounded-lg bg-background"}>
        <p className={"font-semibold"}>
          {"C: 13.4tr"}
        </p>
        <p className={"text-on-surface-muted"}>
          {"Nhiều quán"}
        </p>
      </div>
    </div>
  </section>
  <div className={"flex gap-2 overflow-x-auto pb-1"}>
    <span className={"px-3.5 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-sm shrink-0"}>
      {"Ngày 1 · Săn mây"}
    </span>
    <span className={"px-3.5 py-1.5 rounded-full bg-surface border border-border font-label text-label-sm shrink-0"}>
      {"Ngày 2 · Thác & Đồi"}
    </span>
    <span className={"px-3.5 py-1.5 rounded-full bg-surface border border-border font-label text-label-sm shrink-0"}>
      {"Ngày 3 · Hồ Tuyền Lâm"}
    </span>
    <span className={"px-3.5 py-1.5 rounded-full bg-surface border border-border font-label text-label-sm shrink-0"}>
      {"Ngày 4 · Chợ Đà Lạt"}
    </span>
  </div>
  <div className={"flex flex-col gap-3"}>
    <article className={"bg-surface border border-border rounded-xl p-3.5 flex flex-col gap-2"}>
      <div className={"flex items-center justify-between"}>
        <span className={"font-mono text-label-sm text-primary tabular-nums"}>
          {"06:00 – 08:30"}
        </span>
        <button type={"button"} className={"px-2 py-0.5 rounded-md border border-border font-label text-label-sm"} data-choice={"single"} aria-pressed={"false"}>
          {"Đổi từ Phương án B"}
        </button>
      </div>
      <h3 className={"font-title text-title-md"}>
        {"Đồi chè Cầu Đất Farm"}
      </h3>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Điểm bạn đã ghim · Ước tính ~120.000₫/người."}
      </p>
    </article>
    <article className={"bg-surface border border-border rounded-xl p-3.5 flex flex-col gap-2"}>
      <div className={"flex items-center justify-between"}>
        <span className={"font-mono text-label-sm text-primary tabular-nums"}>
          {"11:30 – 13:00"}
        </span>
        <button type={"button"} className={"px-2 py-0.5 rounded-md border border-border font-label text-label-sm"} data-choice={"single"} aria-pressed={"false"}>
          {"Đổi quán"}
        </button>
      </div>
      <h3 className={"font-title text-title-md"}>
        {"Bánh ướt lòng gà Trang"}
      </h3>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Phù hợp không cay · Ước tính ~65.000₫/người."}
      </p>
    </article>
    <button type={"button"} className={"w-full py-2.5 rounded-xl border border-dashed border-primary text-primary font-label text-label-md"} data-choice={"single"} aria-pressed={"true"}>
      {"+ Thêm hoạt động thủ công (0 credit)"}
    </button>
  </div>
</main>

<div className={"sticky bottom-0 bg-surface border-t border-border p-3 flex gap-2.5"}>
  <Link href={"/screens/mob-15"} className={"px-4 py-3 rounded-md border border-border bg-surface font-label text-label-md text-on-surface"}>
    {"Chỉnh sở thích"}
  </Link>
  <Link href={"/screens/mob-14"} className={"flex-1 py-3 rounded-md bg-primary text-on-primary font-label text-label-md text-center"}>
    {"Áp dụng vào chuyến đi (0 cr)"}
  </Link>
</div>

    </div>
  );
}
