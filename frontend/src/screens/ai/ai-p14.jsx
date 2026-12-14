
export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"ai-p14"}>



<main className={"flex-1 grid grid-cols-1 lg:grid-cols-12"}>
  <aside className={"lg:col-span-3 bg-surface border-r border-border p-4 flex flex-col gap-3"}>
    <h2 className={"font-title text-title-md"}>
      {"Gợi ý thay thế từ 3 phương án"}
    </h2>
    <p className={"font-body text-body-md text-on-surface-muted"}>
      {"Kéo hoặc bấm \"+ Thay vào Ngày 1\" mà không cần tạo lại cả chuyến."}
    </p>
    <article className={"p-3 rounded-xl border border-border bg-background flex flex-col gap-1.5"}>
      <span className={"font-label text-label-sm text-primary"}>
        {"Từ Phương án B · Khám phá"}
      </span>
      <h3 className={"font-title text-title-md"}>
        {"Chèo SUP Hồ Tuyền Lâm"}
      </h3>
      <p className={"font-mono text-label-sm text-on-surface-muted tabular-nums"}>
        {"06:30 – 08:30 · ~250k/người"}
      </p>
      <button type={"button"} className={"mt-1 py-1.5 rounded-md bg-secondary text-on-secondary font-label text-label-sm"} data-demo-action={"placeholder"}>
        {"+ Thêm vào Ngày 1"}
      </button>
    </article>
    <article className={"p-3 rounded-xl border border-border bg-background flex flex-col gap-1.5"}>
      <span className={"font-label text-label-sm text-primary"}>
        {"Từ Phương án C · Ẩm thực"}
      </span>
      <h3 className={"font-title text-title-md"}>
        {"Bánh ướt lòng gà Trang"}
      </h3>
      <p className={"font-mono text-label-sm text-on-surface-muted tabular-nums"}>
        {"11:30 – 12:45 · ~65k/người"}
      </p>
      <button type={"button"} className={"mt-1 py-1.5 rounded-md bg-secondary text-on-secondary font-label text-label-sm"} data-demo-action={"placeholder"}>
        {"+ Thêm vào Ngày 1"}
      </button>
    </article>
  </aside>
  <section className={"lg:col-span-6 p-6 flex flex-col gap-4"}>
    <div className={"flex items-center justify-between"}>
      <div className={"flex gap-2"}>
        <span className={"px-3.5 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-sm"}>
          {"Ngày 1 (20/12)"}
        </span>
        <span className={"px-3.5 py-1.5 rounded-full bg-surface border border-border font-label text-label-sm"}>
          {"Ngày 2"}
        </span>
        <span className={"px-3.5 py-1.5 rounded-full bg-surface border border-border font-label text-label-sm"}>
          {"Ngày 3"}
        </span>
        <span className={"px-3.5 py-1.5 rounded-full bg-surface border border-border font-label text-label-sm"}>
          {"Ngày 4"}
        </span>
      </div>
    </div>
    <article className={"bg-surface border border-border rounded-xl p-4 flex items-center justify-between gap-3"}>
      <div className={"flex items-center gap-3"}>
        <span className={"material-symbols-outlined text-on-surface-muted"} aria-hidden={"true"}>
          {"drag_indicator"}
        </span>
        <div>
          <span className={"font-mono text-label-sm text-primary tabular-nums"}>
            {"06:00 – 08:30"}
          </span>
          <h3 className={"font-title text-title-md"}>
            {"Đồi chè Cầu Đất Farm"}
          </h3>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Săn mây · ~120.000₫/người"}
          </p>
        </div>
      </div>
      <div className={"flex items-center gap-1.5"}>
        <button type={"button"} className={"px-2.5 py-1.5 rounded-md border border-border font-label text-label-sm"} data-demo-action={"placeholder"}>
          {"Đổi hoạt động"}
        </button>
        <button type={"button"} aria-label={"Xóa"} className={"w-8 h-8 rounded-md border border-border flex items-center justify-center text-error"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
            {"delete"}
          </span>
        </button>
      </div>
    </article>
    <article className={"bg-surface border border-border rounded-xl p-4 flex items-center justify-between gap-3"}>
      <div className={"flex items-center gap-3"}>
        <span className={"material-symbols-outlined text-on-surface-muted"} aria-hidden={"true"}>
          {"drag_indicator"}
        </span>
        <div>
          <span className={"font-mono text-label-sm text-primary tabular-nums"}>
            {"12:00 – 13:30"}
          </span>
          <h3 className={"font-title text-title-md"}>
            {"Lẩu gà lá é Tao Ngộ"}
          </h3>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Ăn trưa nhóm · ~115.000₫/người"}
          </p>
        </div>
      </div>
      <div className={"flex items-center gap-1.5"}>
        <button type={"button"} className={"px-2.5 py-1.5 rounded-md border border-border font-label text-label-sm"} data-demo-action={"placeholder"}>
          {"Đổi giờ"}
        </button>
        <button type={"button"} aria-label={"Xóa"} className={"w-8 h-8 rounded-md border border-border flex items-center justify-center text-error"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
            {"delete"}
          </span>
        </button>
      </div>
    </article>
    <button type={"button"} className={"w-full py-3 rounded-xl border border-dashed border-primary text-primary hover:bg-surface-subtle font-label text-label-md flex items-center justify-center gap-2"} data-demo-action={"placeholder"}>
      <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
        {"add_location_alt"}
      </span>
      <span>
        {"+ Thêm địa điểm tự chọn vào Ngày 1"}
      </span>
    </button>
  </section>
  <aside className={"lg:col-span-3 bg-surface border-l border-border p-4 flex flex-col gap-4"}>
    <div className={"h-44 rounded-xl bg-surface-subtle border border-border flex flex-col items-center justify-center p-4 text-center gap-2"}>
      <span className={"material-symbols-outlined text-primary text-[28px]"} aria-hidden={"true"}>
        {"map"}
      </span>
      <span className={"font-label text-label-md"}>
        {"Lộ trình Ngày 1 · 28 km"}
      </span>
    </div>
    <div className={"p-4 rounded-xl bg-background border border-border flex flex-col gap-1.5"}>
      <span className={"font-label text-label-sm text-on-surface-muted"}>
        {"Ngân sách sau tùy chỉnh"}
      </span>
      <p className={"font-headline text-headline-sm font-mono text-primary tabular-nums"}>
        {"13.150.000₫"}
      </p>
      <span className={"font-label text-label-sm text-on-surface-muted"}>
        {"Trong hạn mức 14.000.000₫"}
      </span>
    </div>
    <div className={"p-3.5 rounded-xl bg-warning-container/60 border border-warning/30 text-on-warning-container flex items-start gap-2"}>
      <span className={"material-symbols-outlined text-[18px] mt-0.5 shrink-0"} aria-hidden={"true"}>
        {"schedule"}
      </span>
      <p className={"font-body text-body-md"}>
        {"Cảnh báo lộ trình: Từ Cầu Đất về trung tâm mất ~40 phút, đã tự động chừa khoảng đệm di chuyển."}
      </p>
    </div>
  </aside>
</main>

    </div>
  );
}
