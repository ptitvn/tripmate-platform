import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"trip-16"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1200px] w-full mx-auto"}>
    <nav aria-label={"Điều hướng trong chuyến đi"} className={"flex items-center gap-2 overflow-x-auto pb-1 border-b border-border"}>
      <Link href={"/trips/overview"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Tổng quan"}
      </Link>
      <Link href={"/itinerary"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Lịch trình"}
      </Link>
      <Link href={"/screens/trip-16"} aria-current={"page"} className={"px-3.5 py-2 rounded-md bg-secondary text-on-secondary font-label text-label-lg shrink-0"}>
        {"Lịch tháng"}
      </Link>
      <Link href={"/screens/trip-17"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Bản đồ tuyến"}
      </Link>
      <Link href={"/screens/col-01"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Thành viên"}
      </Link>
      <Link href={"/screens/col-04"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Bình chọn"}
      </Link>
      <Link href={"/screens/trip-18"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Ghi chú & Khẩn cấp"}
      </Link>
    </nav>
    <section className={"grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg"}>
      <div className={"xl:col-span-8 bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
        <div className={"flex items-center justify-between"}>
          <h1 className={"font-headline text-headline-sm text-on-surface"}>
            {"Tháng 12, 2026"}
          </h1>
          <div className={"flex items-center gap-2"}>
            <span className={"px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-md tabular-nums"}>
              {"18/12 – 21/12"}
            </span>
          </div>
        </div>
        <div className={"grid grid-cols-7 gap-1 text-center font-label text-label-md text-on-surface-muted pb-1 border-b border-border"}>
          <span>
            {"T2"}
          </span>
          <span>
            {"T3"}
          </span>
          <span>
            {"T4"}
          </span>
          <span>
            {"T5"}
          </span>
          <span>
            {"T6"}
          </span>
          <span>
            {"T7"}
          </span>
          <span>
            {"CN"}
          </span>
        </div>
        <div className={"grid grid-cols-7 gap-1.5 font-body text-body-md"}>
          <div className={"p-2 min-h-[72px] rounded-lg bg-background text-on-surface-muted tabular-nums"}>
            {"14"}
          </div>
          <div className={"p-2 min-h-[72px] rounded-lg bg-background text-on-surface-muted tabular-nums"}>
            {"15"}
          </div>
          <div className={"p-2 min-h-[72px] rounded-lg bg-background text-on-surface-muted tabular-nums"}>
            {"16"}
          </div>
          <div className={"p-2 min-h-[72px] rounded-lg bg-background text-on-surface-muted tabular-nums"}>
            {"17"}
          </div>
          <div className={"p-2 min-h-[72px] rounded-lg bg-secondary border-2 border-primary text-on-secondary flex flex-col gap-1"}>
            <span className={"font-mono text-mono-md tabular-nums"}>
              {"18"}
            </span>
            <span className={"sm:hidden w-2 h-2 rounded-full bg-primary"} aria-label={"Ngày 1: 3 điểm"}></span>
            <span className={"hidden sm:inline-block px-1.5 py-0.5 rounded bg-surface text-on-surface font-label text-label-sm truncate"}>
              {"N1 • 3 điểm"}
            </span>
          </div>
          <div className={"p-2 min-h-[72px] rounded-lg bg-secondary/60 border border-primary/40 text-on-secondary flex flex-col gap-1"}>
            <span className={"font-mono text-mono-md tabular-nums"}>
              {"19"}
            </span>
            <span className={"sm:hidden w-2 h-2 rounded-full bg-primary/50"} aria-label={"Ngày 2: 4 điểm"}></span>
            <span className={"hidden sm:inline-block px-1.5 py-0.5 rounded bg-surface text-on-surface font-label text-label-sm truncate"}>
              {"Ngày 2 • 4 điểm"}
            </span>
          </div>
          <div className={"p-2 min-h-[72px] rounded-lg bg-secondary/60 border border-primary/40 text-on-secondary flex flex-col gap-1"}>
            <span className={"font-mono text-mono-md tabular-nums"}>
              {"20"}
            </span>
            <span className={"sm:hidden w-2 h-2 rounded-full bg-primary/50"} aria-label={"Ngày 3: 4 điểm"}></span>
            <span className={"hidden sm:inline-block px-1.5 py-0.5 rounded bg-surface text-on-surface font-label text-label-sm truncate"}>
              {"Ngày 3 • 4 điểm"}
            </span>
          </div>
          <div className={"p-2 min-h-[72px] rounded-lg bg-secondary/60 border border-primary/40 text-on-secondary flex flex-col gap-1"}>
            <span className={"font-mono text-mono-md tabular-nums"}>
              {"21"}
            </span>
            <span className={"sm:hidden w-2 h-2 rounded-full bg-primary/50"} aria-label={"Ngày 4: Về SG"}></span>
            <span className={"hidden sm:inline-block px-1.5 py-0.5 rounded bg-surface text-on-surface font-label text-label-sm truncate"}>
              {"Ngày 4 • Về SG"}
            </span>
          </div>
          <div className={"p-2 min-h-[72px] rounded-lg bg-background text-on-surface-muted tabular-nums"}>
            {"22"}
          </div>
          <div className={"p-2 min-h-[72px] rounded-lg bg-background text-on-surface-muted tabular-nums"}>
            {"23"}
          </div>
          <div className={"p-2 min-h-[72px] rounded-lg bg-background text-on-surface-muted tabular-nums"}>
            {"24"}
          </div>
          <div className={"p-2 min-h-[72px] rounded-lg bg-background text-on-surface-muted tabular-nums"}>
            {"25"}
          </div>
          <div className={"p-2 min-h-[72px] rounded-lg bg-background text-on-surface-muted tabular-nums"}>
            {"26"}
          </div>
          <div className={"p-2 min-h-[72px] rounded-lg bg-background text-on-surface-muted tabular-nums"}>
            {"27"}
          </div>
        </div>
      </div>
      <div className={"xl:col-span-4 bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
        <div className={"flex items-center justify-between"}>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            {"Thứ 6, 18/12 (Ngày 1)"}
          </h2>
          <Link href={"/itinerary"} className={"font-label text-label-md text-primary hover:text-primary-hover"}>
            {"Chỉnh sửa"}
          </Link>
        </div>
        <div className={"flex flex-col gap-gutter-sm"}>
          <div className={"p-3 rounded-lg bg-background border border-border"}>
            <span className={"font-mono text-label-md text-primary tabular-nums"}>
              {"05:45 – 08:00"}
            </span>
            <p className={"font-title text-title-md text-on-surface"}>
              {"Săn mây Đồi chè Cầu Đất"}
            </p>
          </div>
          <div className={"p-3 rounded-lg bg-background border border-border"}>
            <span className={"font-mono text-label-md text-primary tabular-nums"}>
              {"14:30 – 16:30"}
            </span>
            <p className={"font-title text-title-md text-on-surface"}>
              {"Tiệm Cà Phê Túi Mơ To"}
            </p>
          </div>
          <div className={"p-3 rounded-lg bg-background border border-border"}>
            <span className={"font-mono text-label-md text-primary tabular-nums"}>
              {"19:00 – 21:00"}
            </span>
            <p className={"font-title text-title-md text-on-surface"}>
              {"Lẩu gà lá é Tao Ngộ & Chợ đêm"}
            </p>
          </div>
        </div>
      </div>
    </section>
  </main>
</div>

    </div>
  );
}
