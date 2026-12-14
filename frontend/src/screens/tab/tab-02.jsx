import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased h-[1024px] flex flex-col overflow-hidden"} data-screen={"tab-02"}>

<header className={"h-16 bg-surface border-b border-border px-5 flex items-center justify-between shrink-0"}>
  <div className={"flex items-center gap-3"}>
    <Link href={"/screens/tab-01"} aria-label={"Quay lại"} className={"w-9 h-9 rounded-md border border-border flex items-center justify-center"}>
      <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
        {"arrow_back"}
      </span>
    </Link>
    <h1 className={"font-title text-title-md"}>
      {"Bản đồ Đà Lạt"}
    </h1>
  </div>
  <div className={"flex items-center gap-2"}>
    <input type={"search"} aria-label={"Tìm địa điểm"} className={"w-64 rounded-lg border border-border bg-background px-3 py-1.5 font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} defaultValue={"Đồi chè Cầu Đất"} />
    <button type={"button"} className={"px-3 py-1.5 rounded-lg bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
      {"Lọc"}
    </button>
  </div>
</header>

<div className={"flex-1 grid grid-cols-12 overflow-hidden"}>
  <aside className={"col-span-5 bg-surface border-r border-border p-4 overflow-y-auto flex flex-col gap-3"}>
    <div className={"flex gap-2 overflow-x-auto pb-1"}>
      <span className={"px-3 py-1 rounded-full bg-primary text-on-primary font-label text-label-sm shrink-0"}>
        {"Tất cả"}
      </span>
      <span className={"px-3 py-1 rounded-full bg-background border border-border font-label text-label-sm shrink-0"}>
        {"Tham quan"}
      </span>
      <span className={"px-3 py-1 rounded-full bg-background border border-border font-label text-label-sm shrink-0"}>
        {"Cà phê"}
      </span>
    </div>
    <article className={"border-2 border-primary bg-primary-container/40 rounded-xl p-3 flex flex-col gap-1.5"}>
      <div className={"flex justify-between items-center"}>
        <span className={"font-label text-label-sm text-primary"}>
          {"Đang chọn"}
        </span>
        <span className={"font-mono text-label-sm tabular-nums"}>
          {"4.8 ★"}
        </span>
      </div>
      <h2 className={"font-title text-title-md"}>
        {"Đồi chè Cầu Đất Farm"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Cách trung tâm 22km · Mở 06:00 – 18:00"}
      </p>
      <Link href={"/screens/tab-03"} className={"mt-1 py-2 rounded-md bg-primary text-on-primary font-label text-label-sm text-center"}>
        {"+ Thêm vào Ngày 1"}
      </Link>
    </article>
    <article className={"border border-border rounded-xl p-3 flex flex-col gap-1"}>
      <div className={"flex justify-between items-center"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Cà phê"}
        </span>
        <span className={"font-mono text-label-sm tabular-nums"}>
          {"4.7 ★"}
        </span>
      </div>
      <h2 className={"font-title text-title-md"}>
        {"Tiệm Cà Phê Túi Mơ To"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Hẻm 31 Sào Nam · Cách 4.2km"}
      </p>
    </article>
    <article className={"border border-border rounded-xl p-3 flex flex-col gap-1"}>
      <div className={"flex justify-between items-center"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Ẩm thực"}
        </span>
        <span className={"font-mono text-label-sm tabular-nums"}>
          {"4.6 ★"}
        </span>
      </div>
      <h2 className={"font-title text-title-md"}>
        {"Lẩu gà lá é Tao Ngộ"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Đường 3/4 · Cách 1.8km"}
      </p>
    </article>
  </aside>
  <section className={"col-span-7 relative bg-surface-subtle flex items-center justify-center"}>
    <div className={"absolute inset-0 opacity-20"} style={{"backgroundImage": "radial-gradient(#087F73 1px, transparent 1px)", "backgroundSize": "24px 24px"}}></div>
    <div className={"relative z-10 flex flex-col items-center gap-3"}>
      <div className={"px-3.5 py-2 rounded-full bg-primary text-on-primary font-label text-label-md shadow-md flex items-center gap-1.5"}>
        <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
          {"location_on"}
        </span>
        <span>
          {"Đồi chè Cầu Đất Farm"}
        </span>
      </div>
      <span className={"px-3 py-1 rounded-full bg-surface border border-border font-mono text-label-sm text-on-surface-muted"}>
        {"Bản đồ Google Maps · Đà Lạt"}
      </span>
    </div>
    <div className={"absolute bottom-4 right-4 flex flex-col gap-1.5"}>
      <button type={"button"} aria-label={"Phóng to"} className={"w-10 h-10 rounded-lg bg-surface border border-border flex items-center justify-center shadow-sm"} data-demo-action={"placeholder"}>
        <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
          {"add"}
        </span>
      </button>
      <button type={"button"} aria-label={"Thu nhỏ"} className={"w-10 h-10 rounded-lg bg-surface border border-border flex items-center justify-center shadow-sm"} data-demo-action={"placeholder"}>
        <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
          {"remove"}
        </span>
      </button>
    </div>
  </section>
</div>

    </div>
  );
}
