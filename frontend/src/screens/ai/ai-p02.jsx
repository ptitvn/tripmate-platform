import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"ai-p02"}>



<main className={"flex-1 max-w-[1200px] w-full mx-auto p-6 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"}>
  <section className={"lg:col-span-7 bg-surface border border-border rounded-xl p-6 lg:p-8 flex flex-col gap-6"}>
    <div>
      <h1 className={"font-headline text-headline-md text-on-surface"}>
        {"Thông tin cơ bản cho chuyến đi"}
      </h1>
      <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
        {"Cho TripMate biết điểm khởi hành, thời gian và ngân sách dự kiến của bạn."}
      </p>
      <p id={"ai-p02-draft-saved-msg"} className={"hidden font-label text-label-sm text-primary mt-2"}>
        {"Đã lưu bản nháp vào hồ sơ của bạn."}
      </p>
    </div>
    <div className={"grid grid-cols-1 sm:grid-cols-2 gap-4"}>
      <label className={"flex flex-col gap-1.5"}>
        <span className={"font-label text-label-md"}>
          {"Điểm khởi hành"}
        </span>
        <input type={"text"} className={"rounded-lg border border-border bg-background px-3.5 py-2.5 font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} defaultValue={"TP. Hồ Chí Minh"} />
      </label>
      <label className={"flex flex-col gap-1.5"}>
        <span className={"font-label text-label-md"}>
          {"Điểm đến mong muốn"}
        </span>
        <input type={"text"} placeholder={"Nhập thành phố hoặc tỉnh..."} className={"rounded-lg border border-border bg-background px-3.5 py-2.5 font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} defaultValue={"Đà Lạt, Lâm Đồng"} />
      </label>
    </div>
    <div className={"p-4 rounded-xl bg-primary-container/50 border border-primary/20 flex flex-wrap items-center justify-between gap-3"}>
      <div className={"flex items-center gap-3"}>
        <input id={"ai-p02-unknown-dest"} type={"checkbox"} className={"rounded border-border text-primary focus:ring-primary"} />
        <label htmlFor={"ai-p02-unknown-dest"} className={"font-label text-label-md text-on-surface cursor-pointer"}>
          {"Chưa biết đi đâu — Hãy để AI gợi ý điểm đến phù hợp với gu của tôi"}
        </label>
      </div>
      <span className={"px-2.5 py-0.5 rounded-full bg-surface text-primary font-label text-label-sm"}>
        {"Linh hoạt"}
      </span>
    </div>
    <div className={"grid grid-cols-1 sm:grid-cols-3 gap-4"}>
      <label className={"flex flex-col gap-1.5"}>
        <span className={"font-label text-label-md"}>
          {"Ngày đi"}
        </span>
        <input type={"date"} className={"rounded-lg border border-border bg-background px-3.5 py-2.5 font-mono text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} defaultValue={"2026-12-20"} />
      </label>
      <label className={"flex flex-col gap-1.5"}>
        <span className={"font-label text-label-md"}>
          {"Ngày về"}
        </span>
        <input type={"date"} className={"rounded-lg border border-border bg-background px-3.5 py-2.5 font-mono text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} defaultValue={"2026-12-23"} />
      </label>
      <label className={"flex flex-col gap-1.5"}>
        <span className={"font-label text-label-md"}>
          {"Số ngày / Số người"}
        </span>
        <div className={"grid grid-cols-2 gap-2"}>
          <input type={"text"} aria-label={"Số ngày"} className={"rounded-lg border border-border bg-background px-3 py-2.5 font-mono text-body-md text-center focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} defaultValue={"4 ngày"} />
          <input type={"number"} min={"1"} aria-label={"Số người"} className={"rounded-lg border border-border bg-background px-3 py-2.5 font-mono text-body-md text-center focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} defaultValue={"4"} />
        </div>
      </label>
    </div>
    <div className={"grid grid-cols-1 sm:grid-cols-2 gap-4"}>
      <label className={"flex flex-col gap-1.5"}>
        <span className={"font-label text-label-md"}>
          {"Tổng ngân sách nhóm (VNĐ)"}
        </span>
        <input type={"text"} className={"rounded-lg border border-border bg-background px-3.5 py-2.5 font-mono text-body-md tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} defaultValue={"14.000.000₫"} />
      </label>
      <label className={"flex flex-col gap-1.5"}>
        <span className={"font-label text-label-md"}>
          {"Ngân sách mỗi người (tự tính)"}
        </span>
        <input type={"text"} readOnly={true} className={"rounded-lg border border-border bg-surface px-3.5 py-2.5 font-mono text-body-md text-primary tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"} defaultValue={"3.500.000₫ / người"} />
      </label>
    </div>
    <div className={"flex items-center justify-between pt-4 border-t border-border"}>
      <Link href={"/ai-planner"} className={"px-5 py-2.5 rounded-md border border-border bg-surface font-label text-label-lg"}>
        {"Quay lại"}
      </Link>
      <Link href={"/screens/ai-p03"} className={"px-6 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
        {"Tiếp tục: Bạn đồng hành →"}
      </Link>
    </div>
  </section>
  <aside className={"lg:col-span-5 bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
    <div className={"p-4 border-b border-border flex items-center justify-between"}>
      <h2 className={"font-title text-title-md"}>
        {"Xem trước bản đồ Google Maps"}
      </h2>
      <span className={"font-mono text-label-sm text-primary"}>
        {"Đà Lạt · 308 km"}
      </span>
    </div>
    <div className={"h-72 bg-surface-subtle relative flex flex-col items-center justify-center p-6 text-center gap-3"}>
      <div className={"absolute inset-0 opacity-20"} style={{"backgroundImage": "radial-gradient(#087F73 1px, transparent 1px)", "backgroundSize": "20px 20px"}}></div>
      <div className={"relative z-10 px-4 py-2 rounded-full bg-primary text-on-primary font-label text-label-md shadow-sm flex items-center gap-2"}>
        <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
          {"location_on"}
        </span>
        <span>
          {"TP. Đà Lạt, Lâm Đồng"}
        </span>
      </div>
      <p className={"relative z-10 font-body text-body-md text-on-surface-muted"}>
        {"Di chuyển từ TP.HCM ~6.5 giờ xe khách hoặc 50 phút bay"}
      </p>
    </div>
    <div className={"p-4 bg-background border-t border-border flex items-center justify-between font-body text-body-md"}>
      <span className={"text-on-surface-muted"}>
        {"Thời tiết tháng 12"}
      </span>
      <span className={"font-mono text-on-surface tabular-nums"}>
        {"13°C – 22°C · Se lạnh, ít mưa"}
      </span>
    </div>
  </aside>
</main>

    </div>
  );
}
