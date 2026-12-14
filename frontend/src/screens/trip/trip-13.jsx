import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"trip-13"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1200px] w-full mx-auto"}>
    <nav aria-label={"Điều hướng trong chuyến đi"} className={"flex items-center gap-2 overflow-x-auto pb-1 border-b border-border"}>
      <Link href={"/trips/overview"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Tổng quan"}
      </Link>
      <Link href={"/itinerary"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Lịch trình"}
      </Link>
      <Link href={"/screens/trip-10"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Địa điểm đã lưu"}
      </Link>
      <Link href={"/screens/stay-07"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Chỗ ở"}
      </Link>
      <Link href={"/budget"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Ngân sách"}
      </Link>
      <Link href={"/checklist"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Chuẩn bị"}
      </Link>
      <Link href={"/screens/trip-13"} aria-current={"page"} className={"px-3.5 py-2 rounded-md bg-secondary text-on-secondary font-label text-label-lg shrink-0"}>
        {"Tài liệu"}
      </Link>
      <Link href={"/screens/trip-14"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Cài đặt"}
      </Link>
    </nav>
    <section className={"bg-surface border border-border rounded-xl overflow-hidden"}>
      <div className={"p-gutter-md border-b border-border flex items-center justify-between"}>
        <h1 className={"font-title text-title-lg text-on-surface"}>
          {"Kho lưu trữ tài liệu chuyến đi (4 tệp)"}
        </h1>
        <span className={"font-label text-label-md text-on-surface-muted"}>
          {"Chỉ thành viên trong nhóm xem được"}
        </span>
      </div>
      <div className={"divide-y divide-border"}>
        <div className={"p-gutter-md flex items-center justify-between gap-4"}>
          <div className={"flex items-center gap-3 min-w-0"}>
            <span className={"w-10 h-10 rounded-lg bg-secondary text-primary flex items-center justify-center shrink-0"}>
              <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
                {"directions_bus"}
              </span>
            </span>
            <div className={"min-w-0"}>
              <h2 className={"font-title text-title-md text-on-surface truncate"}>
                {"Ve_Xe_Phuong_Trang_18_12.pdf"}
              </h2>
              <p className={"font-body text-body-md text-on-surface-muted tabular-nums"}>
                {"Vé di chuyển • Mã đặt chỗ: FUTA-88241 • Tải lên bởi Minh Anh"}
              </p>
            </div>
          </div>
          <button type={"button"} className={"px-3 py-1.5 rounded-md border border-border text-on-surface hover:border-primary font-label text-label-md shrink-0"} data-demo-action={"placeholder"}>
            {"Xem chi tiết"}
          </button>
        </div>
        <div className={"p-gutter-md flex items-center justify-between gap-4"}>
          <div className={"flex items-center gap-3 min-w-0"}>
            <span className={"w-10 h-10 rounded-lg bg-secondary text-primary flex items-center justify-center shrink-0"}>
              <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
                {"hotel"}
              </span>
            </span>
            <div className={"min-w-0"}>
              <h2 className={"font-title text-title-md text-on-surface truncate"}>
                {"Xac_Nhan_Booking_LengKeng_Homestay.pdf"}
              </h2>
              <p className={"font-body text-body-md text-on-surface-muted tabular-nums"}>
                {"Lưu trú (Booking.com) • Mã xác nhận: BK-449012 • 420 KB"}
              </p>
            </div>
          </div>
          <button type={"button"} className={"px-3 py-1.5 rounded-md border border-border text-on-surface hover:border-primary font-label text-label-md shrink-0"} data-demo-action={"placeholder"}>
            {"Xem chi tiết"}
          </button>
        </div>
        <div className={"p-gutter-md flex items-center justify-between gap-4"}>
          <div className={"flex items-center gap-3 min-w-0"}>
            <span className={"w-10 h-10 rounded-lg bg-accent-container text-on-accent-container flex items-center justify-center shrink-0"}>
              <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
                {"two_wheeler"}
              </span>
            </span>
            <div className={"min-w-0"}>
              <h2 className={"font-title text-title-md text-on-surface truncate"}>
                {"Hop_Dong_Thue_Xe_May_Da_Lat.jpg"}
              </h2>
              <p className={"font-body text-body-md text-on-surface-muted tabular-nums"}>
                {"Thuê xe • 2 xe tay ga • Tải lên bởi Tuấn Hùng"}
              </p>
            </div>
          </div>
          <button type={"button"} className={"px-3 py-1.5 rounded-md border border-border text-on-surface hover:border-primary font-label text-label-md shrink-0"} data-demo-action={"placeholder"}>
            {"Xem chi tiết"}
          </button>
        </div>
      </div>
    </section>
  </main>
</div>

    </div>
  );
}
