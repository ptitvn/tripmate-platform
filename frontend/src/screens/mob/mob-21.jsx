import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"mob-21"}>

<header className={"sticky top-0 z-20 h-14 bg-surface border-b border-border px-4 flex items-center justify-between"}>
  <Link href={"/screens/mob-20"} aria-label={"Quay lại"} className={"w-9 h-9 rounded-md border border-border flex items-center justify-center"}>
    <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
      {"arrow_back"}
    </span>
  </Link>
  <h1 className={"font-title text-title-md"}>
    {"Tùy chỉnh chia tiền"}
  </h1>
  <span className={"font-mono text-label-sm text-primary tabular-nums"}>
    {"450.000₫"}
  </span>
</header>

<main className={"flex-1 p-4 flex flex-col gap-4 pb-24"}>
  <div className={"grid grid-cols-3 gap-2"}>
    <button type={"button"} className={"py-2 rounded-lg border border-border bg-surface font-label text-label-md"} data-demo-action={"placeholder"}>
      {"Chia đều"}
    </button>
    <button type={"button"} className={"py-2 rounded-lg border-2 border-primary bg-primary-container text-on-primary-container font-label text-label-md"} data-demo-action={"placeholder"}>
      {"Theo số tiền"}
    </button>
    <button type={"button"} className={"py-2 rounded-lg border border-border bg-surface font-label text-label-md"} data-demo-action={"placeholder"}>
      {"Theo %"}
    </button>
  </div>
  <div className={"flex flex-col gap-2.5"}>
    <div className={"bg-surface border border-border rounded-xl p-3.5 flex items-center justify-between gap-3"}>
      <div className={"flex items-center gap-2.5"}>
        <input type={"checkbox"} aria-label={"Minh Anh"} className={"rounded border-border text-primary focus:ring-primary"} defaultChecked={true} />
        <span className={"font-title text-title-md"}>
          {"Minh Anh"}
        </span>
      </div>
      <input type={"text"} aria-label={"Số tiền Minh Anh"} className={"w-28 text-right rounded-md border border-border px-2.5 py-1.5 font-mono text-body-md tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} defaultValue={"150.000"} />
    </div>
    <div className={"bg-surface border border-border rounded-xl p-3.5 flex items-center justify-between gap-3"}>
      <div className={"flex items-center gap-2.5"}>
        <input type={"checkbox"} aria-label={"Quốc Bảo"} className={"rounded border-border text-primary focus:ring-primary"} defaultChecked={true} />
        <span className={"font-title text-title-md"}>
          {"Quốc Bảo"}
        </span>
      </div>
      <input type={"text"} aria-label={"Số tiền Quốc Bảo"} className={"w-28 text-right rounded-md border border-border px-2.5 py-1.5 font-mono text-body-md tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} defaultValue={"100.000"} />
    </div>
    <div className={"bg-surface border border-border rounded-xl p-3.5 flex items-center justify-between gap-3"}>
      <div className={"flex items-center gap-2.5"}>
        <input type={"checkbox"} aria-label={"Thảo Nhi"} className={"rounded border-border text-primary focus:ring-primary"} defaultChecked={true} />
        <span className={"font-title text-title-md"}>
          {"Thảo Nhi"}
        </span>
      </div>
      <input type={"text"} aria-label={"Số tiền Thảo Nhi"} className={"w-28 text-right rounded-md border border-border px-2.5 py-1.5 font-mono text-body-md tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} defaultValue={"100.000"} />
    </div>
    <div className={"bg-surface border border-border rounded-xl p-3.5 flex items-center justify-between gap-3"}>
      <div className={"flex items-center gap-2.5"}>
        <input type={"checkbox"} aria-label={"Hoàng Nam"} className={"rounded border-border text-primary focus:ring-primary"} defaultChecked={true} />
        <span className={"font-title text-title-md"}>
          {"Hoàng Nam"}
        </span>
      </div>
      <input type={"text"} aria-label={"Số tiền Hoàng Nam"} className={"w-28 text-right rounded-md border border-border px-2.5 py-1.5 font-mono text-body-md tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} defaultValue={"100.000"} />
    </div>
  </div>
  <div className={"bg-success-container text-on-success-container rounded-xl p-3 flex items-center justify-between font-label text-label-md"}>
    <span>
      {"Tổng khớp chính xác"}
    </span>
    <span className={"font-mono tabular-nums"}>
      {"450.000₫ / 450.000₫"}
    </span>
  </div>
</main>

<div className={"sticky bottom-0 bg-surface border-t border-border p-3"}>
  <Link href={"/screens/mob-19"} className={"block w-full py-3 rounded-md bg-primary text-on-primary font-label text-label-lg text-center"}>
    {"Xác nhận cách chia"}
  </Link>
</div>

    </div>
  );
}
