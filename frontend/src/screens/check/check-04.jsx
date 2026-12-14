import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"check-04"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1040px] w-full mx-auto"}>
    <nav aria-label={"Phân hệ Chuẩn bị"} className={"flex items-center gap-2 overflow-x-auto pb-1"}>
      <Link href={"/checklist"} className={"px-3.5 py-2 rounded-full bg-surface border border-border text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Tổng quan"}
      </Link>
      <Link href={"/screens/check-02"} className={"px-3.5 py-2 rounded-full bg-surface border border-border text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Theo danh mục (10)"}
      </Link>
      <Link href={"/screens/check-03"} className={"px-3.5 py-2 rounded-full bg-surface border border-border text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Mẫu hành lý"}
      </Link>
      <Link href={"/screens/check-04"} aria-current={"page"} className={"px-3.5 py-2 rounded-full bg-secondary text-on-secondary border border-primary/20 font-label text-label-md shrink-0"}>
        {"Tạo tuỳ chỉnh"}
      </Link>
      <Link href={"/screens/check-05"} className={"px-3.5 py-2 rounded-full bg-surface border border-border text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Phân công nhóm"}
      </Link>
      <Link href={"/screens/check-06"} className={"px-3.5 py-2 rounded-full bg-surface border border-border text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Lộ trình trước đi"}
      </Link>
    </nav>
    <div>
      <h1 className={"font-headline text-headline-lg-mobile sm:text-headline-md text-on-surface"}>
        {"Tạo danh sách chuẩn bị tuỳ chỉnh"}
      </h1>
      <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
        {"Thiết lập danh sách riêng cho chuyến đi, chọn danh mục cần dùng và thêm vật dụng kèm hạn chót."}
      </p>
    </div>
    <section className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
      <h2 className={"font-title text-title-lg text-on-surface"}>
        {"1. Thông tin danh sách"}
      </h2>
      <div className={"grid grid-cols-1 md:grid-cols-3 gap-gutter-md"}>
        <label className={"flex flex-col gap-1.5"}>
          <span className={"font-label text-label-md text-on-surface"}>
            {"Tên danh sách"}
          </span>
          <input type={"text"} className={"px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Hành lý Đà Lạt Mùa Đông (Nhóm 4 người)"} />
        </label>
        <label className={"flex flex-col gap-1.5"}>
          <span className={"font-label text-label-md text-on-surface"}>
            {"Chuyến đi áp dụng"}
          </span>
          <select className={"px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
            <option>
              {"Đà Lạt 4N3Đ (18/12 - 21/12/2026)"}
            </option>
            <option>
              {"Phú Quốc 3N2Đ (09/01 - 11/01/2027)"}
            </option>
            <option>
              {"Không gắn chuyến đi (Lưu làm mẫu riêng)"}
            </option>
          </select>
        </label>
        <label className={"flex flex-col gap-1.5"}>
          <span className={"font-label text-label-md text-on-surface"}>
            {"Loại hình chuyến đi"}
          </span>
          <select className={"px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
            <option>
              {"Du lịch nhóm bạn"}
            </option>
            <option>
              {"Du lịch biển"}
            </option>
            <option>
              {"Leo núi & Trekking"}
            </option>
            <option>
              {"Du lịch nước ngoài"}
            </option>
            <option>
              {"Du lịch gia đình"}
            </option>
          </select>
        </label>
      </div>
      <div className={"flex flex-col gap-2 pt-2"}>
        <span className={"font-label text-label-md text-on-surface"}>
          {"Chọn danh mục áp dụng"}
        </span>
        <div className={"flex flex-wrap gap-2"}>
          <span className={"px-3 py-1.5 rounded-full bg-secondary text-on-secondary font-label text-label-md"}>
            {"Giấy tờ cá nhân ✓"}
          </span>
          <span className={"px-3 py-1.5 rounded-full bg-secondary text-on-secondary font-label text-label-md"}>
            {"Quần áo ✓"}
          </span>
          <span className={"px-3 py-1.5 rounded-full bg-secondary text-on-secondary font-label text-label-md"}>
            {"Thiết bị điện tử ✓"}
          </span>
          <span className={"px-3 py-1.5 rounded-full bg-secondary text-on-secondary font-label text-label-md"}>
            {"Đồ dùng cá nhân ✓"}
          </span>
          <span className={"px-3 py-1.5 rounded-full bg-secondary text-on-secondary font-label text-label-md"}>
            {"Thuốc và vật dụng y tế ✓"}
          </span>
          <span className={"px-3 py-1.5 rounded-full bg-background border border-border text-on-surface-muted font-label text-label-md"}>
            {"Đồ dùng đi biển"}
          </span>
          <span className={"px-3 py-1.5 rounded-full bg-secondary text-on-secondary font-label text-label-md"}>
            {"Đồ dùng leo núi ✓"}
          </span>
          <span className={"px-3 py-1.5 rounded-full bg-secondary text-on-secondary font-label text-label-md"}>
            {"Chuẩn bị phương tiện ✓"}
          </span>
          <span className={"px-3 py-1.5 rounded-full bg-secondary text-on-secondary font-label text-label-md"}>
            {"Đặt phòng và vé ✓"}
          </span>
          <span className={"px-3 py-1.5 rounded-full bg-secondary text-on-secondary font-label text-label-md"}>
            {"Công việc trước khi khởi hành ✓"}
          </span>
        </div>
      </div>
    </section>
    <section className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
      <h2 className={"font-title text-title-lg text-on-surface"}>
        {"2. Thêm vật dụng vào danh sách"}
      </h2>
      <div className={"grid grid-cols-1 md:grid-cols-12 gap-gutter-sm items-end"}>
        <label className={"md:col-span-4 flex flex-col gap-1"}>
          <span className={"font-label text-label-md text-on-surface"}>
            {"Tên vật dụng"}
          </span>
          <input type={"text"} placeholder={"Ví dụ: Miếng dán giữ nhiệt (10 miếng)"} className={"px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} />
        </label>
        <label className={"md:col-span-3 flex flex-col gap-1"}>
          <span className={"font-label text-label-md text-on-surface"}>
            {"Danh mục"}
          </span>
          <select className={"px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
            <option>
              {"Thuốc và vật dụng y tế"}
            </option>
            <option>
              {"Giấy tờ cá nhân"}
            </option>
            <option>
              {"Quần áo"}
            </option>
            <option>
              {"Thiết bị điện tử"}
            </option>
          </select>
        </label>
        <label className={"md:col-span-3 flex flex-col gap-1"}>
          <span className={"font-label text-label-md text-on-surface"}>
            {"Phụ trách"}
          </span>
          <select className={"px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
            <option>
              {"Thảo Vy"}
            </option>
            <option>
              {"Minh Anh"}
            </option>
            <option>
              {"Tuấn Kiệt"}
            </option>
            <option>
              {"Cả nhóm"}
            </option>
          </select>
        </label>
        <button type={"button"} className={"md:col-span-2 px-4 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"} data-demo-action={"placeholder"}>
          {"+ Thêm"}
        </button>
      </div>
      <div className={"p-gutter-lg rounded-lg bg-background border border-dashed border-border text-center flex flex-col items-center gap-2"}>
        <span className={"w-10 h-10 rounded-full bg-secondary text-primary flex items-center justify-center"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"checklist"}
          </span>
        </span>
        <h3 className={"font-title text-title-md text-on-surface"}>
          {"Chưa có vật dụng tuỳ chỉnh nào được thêm"}
        </h3>
        <p className={"font-body text-body-md text-on-surface-muted max-w-md"}>
          {"Nhập vật dụng ở biểu mẫu phía trên hoặc nhập nhanh từ các mẫu hành lý có sẵn để bắt đầu."}
        </p>
      </div>
    </section>
  </main>
</div>

    </div>
  );
}
