import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"trip-14"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[960px] w-full mx-auto"}>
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
      <Link href={"/screens/trip-13"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Tài liệu"}
      </Link>
      <Link href={"/screens/trip-14"} aria-current={"page"} className={"px-3.5 py-2 rounded-md bg-secondary text-on-secondary font-label text-label-lg shrink-0"}>
        {"Cài đặt"}
      </Link>
    </nav>
    <section className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
      <h1 className={"font-title text-title-lg text-on-surface"}>
        {"Thông tin cơ bản"}
      </h1>
      <div className={"grid grid-cols-1 sm:grid-cols-2 gap-gutter-md"}>
        <label className={"flex flex-col gap-1.5 sm:col-span-2"}>
          <span className={"font-label text-label-md text-on-surface"}>
            {"Tên chuyến đi"}
          </span>
          <input type={"text"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Đà Lạt 4N3Đ cùng hội bạn"} />
        </label>
        <label className={"flex flex-col gap-1.5"}>
          <span className={"font-label text-label-md text-on-surface"}>
            {"Đơn vị tiền tệ mặc định"}
          </span>
          <select className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"VNĐ (₫)"}>
            <option>
              {"VNĐ (₫)"}
            </option>
            <option>
              {"USD ($)"}
            </option>
          </select>
        </label>
        <label className={"flex flex-col gap-1.5"}>
          <span className={"font-label text-label-md text-on-surface"}>
            {"Quyền riêng tư"}
          </span>
          <select className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Chỉ thành viên được mời"}>
            <option>
              {"Chỉ thành viên được mời"}
            </option>
            <option>
              {"Công khai trên Cộng đồng TripMate"}
            </option>
          </select>
        </label>
      </div>
      <div className={"flex justify-end pt-2"}>
        <button type={"button"} className={"px-gutter-lg py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"} data-demo-action={"placeholder"}>
          {"Lưu thay đổi"}
        </button>
      </div>
    </section>
    <section className={"bg-surface border border-error rounded-xl p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4"}>
      <div>
        <h2 className={"font-title text-title-md text-error"}>
          {"Vùng nguy hiểm"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Lưu trữ hoặc xóa vĩnh viễn chuyến đi này khỏi tài khoản của bạn."}
        </p>
      </div>
      <button type={"button"} className={"px-gutter-md py-2.5 rounded-md bg-error text-on-error font-label text-label-lg shrink-0"} data-demo-action={"placeholder"}>
        {"Xóa chuyến đi"}
      </button>
    </section>
  </main>
</div>

    </div>
  );
}
