import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"check-06"}>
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
      <Link href={"/screens/check-04"} className={"px-3.5 py-2 rounded-full bg-surface border border-border text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Tạo tuỳ chỉnh"}
      </Link>
      <Link href={"/screens/check-05"} className={"px-3.5 py-2 rounded-full bg-surface border border-border text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Phân công nhóm"}
      </Link>
      <Link href={"/screens/check-06"} aria-current={"page"} className={"px-3.5 py-2 rounded-full bg-secondary text-on-secondary border border-primary/20 font-label text-label-md shrink-0"}>
        {"Lộ trình trước đi"}
      </Link>
    </nav>
    <div>
      <h1 className={"font-headline text-headline-lg-mobile sm:text-headline-md text-on-surface"}>
        {"Lộ trình chuẩn bị trước chuyến đi"}
      </h1>
      <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
        {"Các mốc thời gian quan trọng giúp nhóm không bỏ sót giấy tờ, đặt chỗ hay đồ dùng trước ngày 18/12/2026."}
      </p>
    </div>
    <section className={"flex flex-col gap-gutter-md"}>
      <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-3"}>
        <div className={"flex flex-wrap items-center justify-between gap-2"}>
          <div className={"flex items-center gap-2.5"}>
            <span className={"px-3 py-1 rounded-full bg-success-container text-on-success-container font-mono text-label-md tabular-nums"}>
              {"Trước 2 tuần • 04/12"}
            </span>
            <h2 className={"font-title text-title-lg text-on-surface"}>
              {"Đặt phòng, vé & Giấy tờ tuỳ thân"}
            </h2>
          </div>
          <span className={"font-mono text-label-md text-primary tabular-nums"}>
            {"100% hoàn tất"}
          </span>
        </div>
        <div className={"flex flex-col gap-2"}>
          <label className={"flex items-center justify-between gap-2 p-3 rounded-lg bg-background border border-border cursor-pointer"}>
            <span className={"flex items-center gap-3"}>
              <input type={"checkbox"} className={"rounded-sm text-primary focus:ring-primary"} defaultChecked={true} />
              <span className={"font-body text-body-md text-on-surface-muted line-through"}>
                {"Chốt phòng LengKeng Homestay & vé xe Phương Trang"}
              </span>
            </span>
            <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
              {"Minh Anh"}
            </span>
          </label>
          <label className={"flex items-center justify-between gap-2 p-3 rounded-lg bg-background border border-border cursor-pointer"}>
            <span className={"flex items-center gap-3"}>
              <input type={"checkbox"} className={"rounded-sm text-primary focus:ring-primary"} defaultChecked={true} />
              <span className={"font-body text-body-md text-on-surface-muted line-through"}>
                {"Kiểm tra hạn CCCD & bằng lái xe máy A1"}
              </span>
            </span>
            <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
              {"Cả nhóm"}
            </span>
          </label>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-3"}>
        <div className={"flex flex-wrap items-center justify-between gap-2"}>
          <div className={"flex items-center gap-2.5"}>
            <span className={"px-3 py-1 rounded-full bg-warning-container text-on-warning-container font-mono text-label-md tabular-nums"}>
              {"Trước 1 tuần • 11/12"}
            </span>
            <h2 className={"font-title text-title-lg text-on-surface"}>
              {"Phương tiện & Y tế"}
            </h2>
          </div>
          <span className={"font-mono text-label-md text-accent-text tabular-nums"}>
            {"50% hoàn tất"}
          </span>
        </div>
        <div className={"flex flex-col gap-2"}>
          <label className={"flex items-center justify-between gap-2 p-3 rounded-lg bg-background border border-border cursor-pointer"}>
            <span className={"flex items-center gap-3"}>
              <input type={"checkbox"} className={"rounded-sm text-primary focus:ring-primary"} />
              <span className={"font-body text-body-md text-on-surface"}>
                {"Mua thuốc say xe, thuốc cảm lạnh, miếng dán giữ nhiệt"}
              </span>
            </span>
            <span className={"px-2.5 py-0.5 rounded-full bg-accent-container text-on-accent-container font-label text-label-sm"}>
              {"Thảo Vy"}
            </span>
          </label>
          <label className={"flex items-center justify-between gap-2 p-3 rounded-lg bg-background border border-border cursor-pointer"}>
            <span className={"flex items-center gap-3"}>
              <input type={"checkbox"} className={"rounded-sm text-primary focus:ring-primary"} defaultChecked={true} />
              <span className={"font-body text-body-md text-on-surface-muted line-through"}>
                {"Đặt cọc thuê 2 xe máy tại bến xe Đà Lạt"}
              </span>
            </span>
            <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
              {"Tuấn Kiệt"}
            </span>
          </label>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-3"}>
        <div className={"flex flex-wrap items-center justify-between gap-2"}>
          <div className={"flex items-center gap-2.5"}>
            <span className={"px-3 py-1 rounded-full bg-secondary text-on-secondary font-mono text-label-md tabular-nums"}>
              {"Trước 1 ngày • 17/12"}
            </span>
            <h2 className={"font-title text-title-lg text-on-surface"}>
              {"Công việc trước khi khởi hành"}
            </h2>
          </div>
          <span className={"font-mono text-label-md text-on-surface-muted tabular-nums"}>
            {"0% hoàn tất"}
          </span>
        </div>
        <div className={"flex flex-col gap-2"}>
          <label className={"flex items-center justify-between gap-2 p-3 rounded-lg bg-background border border-border cursor-pointer"}>
            <span className={"flex items-center gap-3"}>
              <input type={"checkbox"} className={"rounded-sm text-primary focus:ring-primary"} />
              <span className={"font-body text-body-md text-on-surface"}>
                {"Sạc đầy 100% pin dự phòng, máy ảnh & tải bản đồ offline"}
              </span>
            </span>
            <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
              {"Hoàng Nam"}
            </span>
          </label>
          <label className={"flex items-center justify-between gap-2 p-3 rounded-lg bg-background border border-border cursor-pointer"}>
            <span className={"flex items-center gap-3"}>
              <input type={"checkbox"} className={"rounded-sm text-primary focus:ring-primary"} />
              <span className={"font-body text-body-md text-on-surface"}>
                {"Khoá van nước, rút thiết bị điện ở nhà & gửi lịch trình cho người thân"}
              </span>
            </span>
            <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
              {"Cả nhóm"}
            </span>
          </label>
        </div>
      </article>
    </section>
  </main>
</div>

    </div>
  );
}
