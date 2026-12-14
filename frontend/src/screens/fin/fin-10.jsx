import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"fin-10"}>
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
      <Link href={"/split"} className={"px-3 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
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
      <Link href={"/screens/fin-10"} aria-current={"page"} className={"px-3 py-2 rounded-md bg-secondary text-on-secondary font-label text-label-md shrink-0"}>
        {"Báo cáo"}
      </Link>
    </nav>
    <div className={"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md"}>
      <div className={"bg-surface border border-border rounded-xl p-gutter-md"}>
        <p className={"font-label text-label-md text-on-surface-muted"}>
          {"Tổng ngân sách"}
        </p>
        <p className={"font-mono text-headline-sm text-on-surface tabular-nums mt-1"}>
          {"18.000.000₫"}
        </p>
      </div>
      <div className={"bg-surface border border-border rounded-xl p-gutter-md"}>
        <p className={"font-label text-label-md text-on-surface-muted"}>
          {"Tổng thực chi"}
        </p>
        <p className={"font-mono text-headline-sm text-primary tabular-nums mt-1"}>
          {"13.420.000₫"}
        </p>
      </div>
      <div className={"bg-surface border border-border rounded-xl p-gutter-md"}>
        <p className={"font-label text-label-md text-on-surface-muted"}>
          {"Còn lại"}
        </p>
        <p className={"font-mono text-headline-sm text-success tabular-nums mt-1"}>
          {"4.580.000₫"}
        </p>
      </div>
      <div className={"bg-surface border border-border rounded-xl p-gutter-md"}>
        <p className={"font-label text-label-md text-on-surface-muted"}>
          {"Trung bình / người"}
        </p>
        <p className={"font-mono text-headline-sm text-on-surface tabular-nums mt-1"}>
          {"3.355.000₫"}
        </p>
      </div>
    </div>
    <section className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
      <div className={"flex items-center justify-between"}>
        <h1 className={"font-title text-title-lg text-on-surface"}>
          {"Chi tiêu theo từng ngày"}
        </h1>
        <span className={"font-label text-label-md text-on-surface-muted"}>
          {"18/12 – 21/12/2026"}
        </span>
      </div>
      <div className={"grid grid-cols-4 gap-4 items-end h-52 pt-6 border-b border-border pb-4"}>
        <div className={"flex flex-col items-center gap-2 h-full justify-end"}>
          <span className={"font-mono text-label-sm text-on-surface tabular-nums"}>
            {"6.240.000₫"}
          </span>
          <div className={"w-full max-w-[64px] bg-primary rounded-t-md"} style={{"height": "88%"}}></div>
          <span className={"font-label text-label-md text-on-surface-muted"}>
            {"Ngày 1"}
          </span>
        </div>
        <div className={"flex flex-col items-center gap-2 h-full justify-end"}>
          <span className={"font-mono text-label-sm text-on-surface tabular-nums"}>
            {"3.480.000₫"}
          </span>
          <div className={"w-full max-w-[64px] bg-primary rounded-t-md"} style={{"height": "52%"}}></div>
          <span className={"font-label text-label-md text-on-surface-muted"}>
            {"Ngày 2"}
          </span>
        </div>
        <div className={"flex flex-col items-center gap-2 h-full justify-end"}>
          <span className={"font-mono text-label-sm text-on-surface tabular-nums"}>
            {"2.560.000₫"}
          </span>
          <div className={"w-full max-w-[64px] bg-primary rounded-t-md"} style={{"height": "38%"}}></div>
          <span className={"font-label text-label-md text-on-surface-muted"}>
            {"Ngày 3"}
          </span>
        </div>
        <div className={"flex flex-col items-center gap-2 h-full justify-end"}>
          <span className={"font-mono text-label-sm text-on-surface tabular-nums"}>
            {"1.140.000₫"}
          </span>
          <div className={"w-full max-w-[64px] bg-primary rounded-t-md"} style={{"height": "18%"}}></div>
          <span className={"font-label text-label-md text-on-surface-muted"}>
            {"Ngày 4"}
          </span>
        </div>
      </div>
    </section>
  </main>
</div>

    </div>
  );
}
