import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"fin-09"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl max-w-[1040px] w-full mx-auto flex flex-col gap-gutter-lg"}>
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
      <Link href={"/screens/fin-09"} aria-current={"page"} className={"px-3 py-2 rounded-md bg-secondary text-on-secondary font-label text-label-md shrink-0"}>
        {"Lịch sử tất toán"}
      </Link>
      <Link href={"/screens/fin-10"} className={"px-3 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Báo cáo"}
      </Link>
    </nav>
    <div>
      <h1 className={"font-headline text-headline-md text-on-surface"}>
        {"Lịch sử ghi nhận tất toán"}
      </h1>
      <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
        {"Các khoản công nợ đã được hai bên xác nhận hoàn tất ngoài ứng dụng."}
      </p>
    </div>
    <section className={"bg-surface border border-border rounded-xl overflow-hidden"}>
      <div className={"divide-y divide-border"}>
        <div className={"p-gutter-md flex flex-wrap items-center justify-between gap-4"}>
          <div className={"flex items-center gap-3"}>
            <span className={"w-10 h-10 rounded-full bg-success-container text-on-success-container flex items-center justify-center shrink-0"}>
              <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
                {"check_circle"}
              </span>
            </span>
            <div>
              <p className={"font-title text-title-md text-on-surface"}>
                {"Trần Thảo Vy → Nguyễn Minh Anh"}
              </p>
              <p className={"font-body text-body-md text-on-surface-muted"}>
                {"20/12/2026 • 18:45 • Ghi chú: Chuyển khoản đặt cọc homestay"}
              </p>
            </div>
          </div>
          <div className={"flex items-center gap-3"}>
            <span className={"font-mono text-title-md text-on-surface tabular-nums"}>
              {"900.000₫"}
            </span>
            <span className={"px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
              {"Đã xác nhận"}
            </span>
          </div>
        </div>
        <div className={"p-gutter-md flex flex-wrap items-center justify-between gap-4"}>
          <div className={"flex items-center gap-3"}>
            <span className={"w-10 h-10 rounded-full bg-success-container text-on-success-container flex items-center justify-center shrink-0"}>
              <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
                {"check_circle"}
              </span>
            </span>
            <div>
              <p className={"font-title text-title-md text-on-surface"}>
                {"Lê Hoàng Nam → Nguyễn Minh Anh"}
              </p>
              <p className={"font-body text-body-md text-on-surface-muted"}>
                {"18/12/2026 • 10:15 • Ghi chú: Tiền mặt vé xe"}
              </p>
            </div>
          </div>
          <div className={"flex items-center gap-3"}>
            <span className={"font-mono text-title-md text-on-surface tabular-nums"}>
              {"560.000₫"}
            </span>
            <span className={"px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
              {"Đã xác nhận"}
            </span>
          </div>
        </div>
      </div>
    </section>
  </main>
</div>

    </div>
  );
}
