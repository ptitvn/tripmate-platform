import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"fin-08"}>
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
      <Link href={"/screens/fin-08"} aria-current={"page"} className={"px-3 py-2 rounded-md bg-secondary text-on-secondary font-label text-label-md shrink-0"}>
        {"Gợi ý tất toán"}
      </Link>
      <Link href={"/screens/fin-09"} className={"px-3 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Lịch sử tất toán"}
      </Link>
      <Link href={"/screens/fin-10"} className={"px-3 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Báo cáo"}
      </Link>
    </nav>
    <div className={"p-gutter-md rounded-xl bg-secondary border border-border flex items-start gap-3"}>
      <span className={"material-symbols-outlined text-[20px] text-primary shrink-0 mt-0.5"} aria-hidden={"true"}>
        {"info"}
      </span>
      <p className={"font-body text-body-md text-on-secondary"}>
        {"TripMate AI chỉ tính toán và ghi nhận công nợ giữa các thành viên, không thực hiện chuyển tiền trực tiếp. Vui lòng chuyển khoản ngoài ứng dụng rồi bấm xác nhận đã thanh toán."}
      </p>
    </div>
    <div className={"grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start"}>
      <section className={"lg:col-span-7 flex flex-col gap-3"}>
        <h1 className={"font-headline text-headline-sm text-on-surface"}>
          {"3 giao dịch tối ưu để cân bằng nhóm"}
        </h1>
        <div className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-wrap items-center justify-between gap-4"}>
          <div className={"flex items-center gap-3"}>
            <span className={"w-10 h-10 rounded-full bg-background border border-border font-label text-label-md flex items-center justify-center"}>
              {"QB"}
            </span>
            <div>
              <p className={"font-title text-title-md text-on-surface"}>
                {"Phạm Quốc Bảo → Nguyễn Minh Anh"}
              </p>
              <p className={"font-body text-body-md text-on-surface-muted"}>
                {"Thanh toán phần còn thiếu"}
              </p>
            </div>
          </div>
          <div className={"flex items-center gap-3"}>
            <span className={"font-mono text-title-md text-primary tabular-nums"}>
              {"2.455.000₫"}
            </span>
            <button type={"button"} className={"px-3.5 py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"} data-demo-action={"placeholder"}>
              {"Ghi nhận đã trả"}
            </button>
          </div>
        </div>
        <div className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-wrap items-center justify-between gap-4"}>
          <div className={"flex items-center gap-3"}>
            <span className={"w-10 h-10 rounded-full bg-accent-container text-on-accent-container font-label text-label-md flex items-center justify-center"}>
              {"HN"}
            </span>
            <div>
              <p className={"font-title text-title-md text-on-surface"}>
                {"Lê Hoàng Nam → Trần Thảo Vy"}
              </p>
              <p className={"font-body text-body-md text-on-surface-muted"}>
                {"Thanh toán phần còn thiếu"}
              </p>
            </div>
          </div>
          <div className={"flex items-center gap-3"}>
            <span className={"font-mono text-title-md text-primary tabular-nums"}>
              {"745.000₫"}
            </span>
            <button type={"button"} className={"px-3.5 py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"} data-demo-action={"placeholder"}>
              {"Ghi nhận đã trả"}
            </button>
          </div>
        </div>
        <div className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-wrap items-center justify-between gap-4"}>
          <div className={"flex items-center gap-3"}>
            <span className={"w-10 h-10 rounded-full bg-accent-container text-on-accent-container font-label text-label-md flex items-center justify-center"}>
              {"HN"}
            </span>
            <div>
              <p className={"font-title text-title-md text-on-surface"}>
                {"Lê Hoàng Nam → Nguyễn Minh Anh"}
              </p>
              <p className={"font-body text-body-md text-on-surface-muted"}>
                {"Phần chênh lệch còn lại"}
              </p>
            </div>
          </div>
          <div className={"flex items-center gap-3"}>
            <span className={"font-mono text-title-md text-primary tabular-nums"}>
              {"10.000₫"}
            </span>
            <button type={"button"} className={"px-3.5 py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"} data-demo-action={"placeholder"}>
              {"Ghi nhận đã trả"}
            </button>
          </div>
        </div>
      </section>
      <section aria-label={"Hộp thoại xác nhận tất toán"} className={"lg:col-span-5 bg-surface border-2 border-primary rounded-xl p-gutter-lg flex flex-col gap-3"}>
        <div className={"flex items-center gap-2 text-primary"}>
          <span className={"material-symbols-outlined text-[22px]"} aria-hidden={"true"}>
            {"task_alt"}
          </span>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            {"Xác nhận ghi nhận tất toán"}
          </h2>
        </div>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Đánh dấu "}
          <strong className={"text-on-surface"}>
            {"Phạm Quốc Bảo"}
          </strong>
          {" đã chuyển ngoài ứng dụng số tiền "}
          <strong className={"font-mono text-on-surface tabular-nums"}>
            {"2.455.000₫"}
          </strong>
          {" cho "}
          <strong className={"text-on-surface"}>
            {"Nguyễn Minh Anh"}
          </strong>
          {"."}
        </p>
        <div>
          <label htmlFor={"fin-08-settle-note"} className={"block font-label text-label-md text-on-surface mb-1"}>
            {"Ghi chú đối soát (tuỳ chọn)"}
          </label>
          <input id={"fin-08-settle-note"} type={"text"} className={"w-full px-3 py-2 rounded-md bg-background border border-border font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Đã nhận chuyển khoản Vietcombank"} />
        </div>
        <div className={"flex items-center justify-end gap-2 pt-1"}>
          <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
            {"Huỷ"}
          </button>
          <button type={"button"} className={"px-4 py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"} data-demo-action={"placeholder"}>
            {"Xác nhận đã trả"}
          </button>
        </div>
      </section>
    </div>
  </main>
</div>

    </div>
  );
}
