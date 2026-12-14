
export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"map-07"}>



<main className={"flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-[calc(1024px-4rem)]"} data-stitch-vh={"min-h-[calc(1024px-4rem)]===min-h-[calc(100vh-4rem)]"}>
  <section className={"lg:col-span-5 bg-surface border-r border-border p-gutter-md flex flex-col gap-4"}>
    <div className={"flex items-center justify-between"}>
      <h1 className={"font-title text-title-lg text-on-surface"}>
        {"Lộ trình đa điểm Ngày 1"}
      </h1>
      <select aria-label={"Chọn ngày"} className={"px-3 py-1.5 rounded-md bg-background border border-border font-label text-label-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Ngày 1 (18/12)"}>
        <option>
          {"Ngày 1 (18/12)"}
        </option>
        <option>
          {"Ngày 2 (19/12)"}
        </option>
        <option>
          {"Ngày 3 (20/12)"}
        </option>
      </select>
    </div>
    <div className={"grid grid-cols-3 gap-2"}>
      <button type={"button"} className={"py-2 rounded-md bg-secondary text-on-secondary border border-primary font-label text-label-md"} data-demo-action={"placeholder"}>
        {"Xe máy"}
      </button>
      <button type={"button"} className={"py-2 rounded-md border border-border bg-surface text-on-surface-muted font-label text-label-md"} data-demo-action={"placeholder"}>
        {"Ô tô"}
      </button>
      <button type={"button"} className={"py-2 rounded-md border border-border bg-surface text-on-surface-muted font-label text-label-md"} data-demo-action={"placeholder"}>
        {"Đi bộ"}
      </button>
    </div>
    <div className={"flex flex-col gap-2.5"}>
      <div className={"p-3 rounded-lg bg-background border border-border flex items-center justify-between"}>
        <span className={"font-label text-label-lg text-on-surface"}>
          {"1. LengKeng Homestay"}
        </span>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Điểm xuất phát"}
        </span>
      </div>
      <div className={"p-3 rounded-lg bg-background border border-border flex items-center justify-between"}>
        <span className={"font-label text-label-lg text-on-surface"}>
          {"2. Hồ Xuân Hương"}
        </span>
        <span className={"font-mono text-mono-md text-primary tabular-nums"}>
          {"3,2 km"}
        </span>
      </div>
      <div className={"p-3 rounded-lg bg-background border border-border flex items-center justify-between"}>
        <span className={"font-label text-label-lg text-on-surface"}>
          {"3. Hồ Tuyền Lâm"}
        </span>
        <span className={"font-mono text-mono-md text-primary tabular-nums"}>
          {"6,8 km"}
        </span>
      </div>
      <div className={"p-3 rounded-lg bg-background border border-border flex items-center justify-between"}>
        <span className={"font-label text-label-lg text-on-surface"}>
          {"4. Lẩu gà Tao Ngộ"}
        </span>
        <span className={"font-mono text-mono-md text-primary tabular-nums"}>
          {"5,4 km"}
        </span>
      </div>
    </div>
    <div className={"p-3.5 rounded-lg bg-surface-subtle border border-border flex items-center justify-between"}>
      <span className={"font-label text-label-md text-on-surface"}>
        {"Tổng quãng đường ước tính"}
      </span>
      <span className={"font-mono text-title-md text-primary tabular-nums"}>
        {"15,4 km"}
      </span>
    </div>
  </section>
  <section aria-label={"Trực quan hoá tuyến đường"} className={"lg:col-span-7 relative bg-background min-h-[420px] p-gutter-md flex flex-col justify-between"} style={{"backgroundImage": "linear-gradient(to right, #E2E8F0 1px, transparent 1px), linear-gradient(to bottom, #E2E8F0 1px, transparent 1px)", "backgroundSize": "48px 48px"}}>
    <span className={"self-start px-3 py-1.5 rounded-full bg-surface border border-border font-label text-label-md text-on-surface"}>
      {"Tuyến đường: 1 → 2 → 3 → 4"}
    </span>
    <div className={"my-auto flex items-center justify-center"}>
      <div className={"bg-surface border border-border rounded-xl p-4 shadow-sm max-w-[360px] text-center"}>
        <p className={"font-title text-title-md text-on-surface"}>
          {"Mô phỏng tuyến đường Ngày 1"}
        </p>
        <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
          {"Hỗ trợ Google Maps Embed; định tuyến đa chặng trực tiếp sẽ kết nối Places & Directions API."}
        </p>
      </div>
    </div>
  </section>
</main>

    </div>
  );
}
