import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"check-02"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1200px] w-full mx-auto"}>
    <nav aria-label={"Phân hệ Chuẩn bị"} className={"flex items-center gap-2 overflow-x-auto pb-1"}>
      <Link href={"/checklist"} className={"px-3.5 py-2 rounded-full bg-surface border border-border text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Tổng quan"}
      </Link>
      <Link href={"/screens/check-02"} aria-current={"page"} className={"px-3.5 py-2 rounded-full bg-secondary text-on-secondary border border-primary/20 font-label text-label-md shrink-0"}>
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
      <Link href={"/screens/check-06"} className={"px-3.5 py-2 rounded-full bg-surface border border-border text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Lộ trình trước đi"}
      </Link>
    </nav>
    <div className={"flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"}>
      <div>
        <h1 className={"font-headline text-headline-lg-mobile sm:text-headline-md text-on-surface"}>
          {"Danh sách chuẩn bị theo 10 danh mục"}
        </h1>
        <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
          {"Đánh dấu hoàn tất, chỉnh sửa, xoá hoặc phân công nhanh từng vật dụng cho thành viên."}
        </p>
      </div>
      <button type={"button"} className={"inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg shrink-0"} data-ui-action={"openModal"} data-ui-target={"check-02-modal-add-item"}>
        <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
          {"add"}
        </span>
        <span>
          {"Thêm vật dụng"}
        </span>
      </button>
    </div>
    <section className={"bg-surface border border-border rounded-xl p-gutter-md grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-sm"}>
      <input type={"search"} placeholder={"Tìm kiếm tên vật dụng..."} className={"px-3.5 py-2 rounded-md bg-background border border-border text-on-surface placeholder:text-on-surface-muted font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} />
      <select aria-label={"Lọc theo danh mục"} className={"px-3.5 py-2 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
        <option value={"all"}>
          {"Tất cả 10 danh mục"}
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
        <option>
          {"Đồ dùng cá nhân"}
        </option>
        <option>
          {"Thuốc và vật dụng y tế"}
        </option>
        <option>
          {"Đồ dùng đi biển"}
        </option>
        <option>
          {"Đồ dùng leo núi"}
        </option>
        <option>
          {"Chuẩn bị phương tiện"}
        </option>
        <option>
          {"Đặt phòng và vé"}
        </option>
        <option>
          {"Công việc trước khi khởi hành"}
        </option>
      </select>
      <select aria-label={"Lọc theo người phụ trách"} className={"px-3.5 py-2 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
        <option>
          {"Tất cả thành viên"}
        </option>
        <option>
          {"Minh Anh"}
        </option>
        <option>
          {"Tuấn Kiệt"}
        </option>
        <option>
          {"Thảo Vy"}
        </option>
        <option>
          {"Hoàng Nam"}
        </option>
        <option>
          {"Cả nhóm"}
        </option>
      </select>
      <select aria-label={"Lọc theo trạng thái"} className={"px-3.5 py-2 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
        <option>
          {"Tất cả trạng thái"}
        </option>
        <option>
          {"Chưa chuẩn bị"}
        </option>
        <option>
          {"Đã hoàn tất"}
        </option>
        <option>
          {"Sắp đến hạn"}
        </option>
      </select>
    </section>
    <section className={"grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg"}>
      <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
        <div className={"flex items-center justify-between gap-2"}>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            {"1. Giấy tờ cá nhân"}
          </h2>
          <span className={"px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-mono text-label-sm tabular-nums"}>
            {"5/5 (100%)"}
          </span>
        </div>
        <div className={"w-full h-1.5 rounded-full bg-secondary overflow-hidden"}>
          <div className={"h-full bg-primary rounded-full"} style={{"width": "100%"}}></div>
        </div>
        <div className={"flex flex-col gap-2"}>
          <div className={"flex items-center justify-between gap-2 p-3 rounded-lg bg-background border border-border"}>
            <label className={"flex items-center gap-3 min-w-0 cursor-pointer"}>
              <input type={"checkbox"} className={"rounded-sm text-primary focus:ring-primary"} defaultChecked={true} />
              <span className={"font-body text-body-md text-on-surface-muted line-through truncate"}>
                {"CCCD gắn chip / Hộ chiếu còn hạn"}
              </span>
            </label>
            <div className={"flex items-center gap-2 shrink-0"}>
              <span className={"px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
                {"Cả nhóm"}
              </span>
              <button type={"button"} aria-label={"Sửa mục"} className={"p-1 text-on-surface-muted hover:text-primary"} data-ui-action={"openModal"} data-ui-target={"check-02-modal-edit-item"}>
                <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
                  {"edit"}
                </span>
              </button>
              <button type={"button"} aria-label={"Xoá mục"} className={"p-1 text-on-surface-muted hover:text-error"} data-ui-action={"openModal"} data-ui-target={"check-02-modal-delete-item"}>
                <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
                  {"delete"}
                </span>
              </button>
            </div>
          </div>
          <div className={"flex items-center justify-between gap-2 p-3 rounded-lg bg-background border border-border"}>
            <label className={"flex items-center gap-3 min-w-0 cursor-pointer"}>
              <input type={"checkbox"} className={"rounded-sm text-primary focus:ring-primary"} defaultChecked={true} />
              <span className={"font-body text-body-md text-on-surface-muted line-through truncate"}>
                {"Bằng lái xe máy A1 bản gốc"}
              </span>
            </label>
            <div className={"flex items-center gap-2 shrink-0"}>
              <span className={"px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
                {"Tuấn Kiệt"}
              </span>
              <button type={"button"} aria-label={"Sửa mục"} className={"p-1 text-on-surface-muted hover:text-primary"} data-ui-action={"openModal"} data-ui-target={"check-02-modal-edit-item"}>
                <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
                  {"edit"}
                </span>
              </button>
              <button type={"button"} aria-label={"Xoá mục"} className={"p-1 text-on-surface-muted hover:text-error"} data-ui-action={"openModal"} data-ui-target={"check-02-modal-delete-item"}>
                <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
                  {"delete"}
                </span>
              </button>
            </div>
          </div>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
        <div className={"flex items-center justify-between gap-2"}>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            {"2. Quần áo"}
          </h2>
          <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-mono text-label-sm tabular-nums"}>
            {"6/8 (75%)"}
          </span>
        </div>
        <div className={"w-full h-1.5 rounded-full bg-secondary overflow-hidden"}>
          <div className={"h-full bg-primary rounded-full"} style={{"width": "75%"}}></div>
        </div>
        <div className={"flex flex-col gap-2"}>
          <div className={"flex items-center justify-between gap-2 p-3 rounded-lg bg-background border border-border"}>
            <label className={"flex items-center gap-3 min-w-0 cursor-pointer"}>
              <input type={"checkbox"} className={"rounded-sm text-primary focus:ring-primary"} />
              <span className={"font-body text-body-md text-on-surface truncate"}>
                {"Áo khoác gió chống sương sớm (x4)"}
              </span>
            </label>
            <div className={"flex items-center gap-2 shrink-0"}>
              <span className={"px-2 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm tabular-nums"}>
                {"16/12"}
              </span>
              <button type={"button"} aria-label={"Sửa mục"} className={"p-1 text-on-surface-muted hover:text-primary"} data-ui-action={"openModal"} data-ui-target={"check-02-modal-edit-item"}>
                <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
                  {"edit"}
                </span>
              </button>
              <button type={"button"} aria-label={"Xoá mục"} className={"p-1 text-on-surface-muted hover:text-error"} data-ui-action={"openModal"} data-ui-target={"check-02-modal-delete-item"}>
                <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
                  {"delete"}
                </span>
              </button>
            </div>
          </div>
          <div className={"flex items-center justify-between gap-2 p-3 rounded-lg bg-background border border-border"}>
            <label className={"flex items-center gap-3 min-w-0 cursor-pointer"}>
              <input type={"checkbox"} className={"rounded-sm text-primary focus:ring-primary"} defaultChecked={true} />
              <span className={"font-body text-body-md text-on-surface-muted line-through truncate"}>
                {"Giày thể thao đế bám tốt"}
              </span>
            </label>
            <div className={"flex items-center gap-2 shrink-0"}>
              <span className={"px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
                {"Cả nhóm"}
              </span>
              <button type={"button"} aria-label={"Sửa mục"} className={"p-1 text-on-surface-muted hover:text-primary"} data-ui-action={"openModal"} data-ui-target={"check-02-modal-edit-item"}>
                <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
                  {"edit"}
                </span>
              </button>
              <button type={"button"} aria-label={"Xoá mục"} className={"p-1 text-on-surface-muted hover:text-error"} data-ui-action={"openModal"} data-ui-target={"check-02-modal-delete-item"}>
                <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
                  {"delete"}
                </span>
              </button>
            </div>
          </div>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
        <div className={"flex items-center justify-between gap-2"}>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            {"3. Thiết bị điện tử"}
          </h2>
          <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-mono text-label-sm tabular-nums"}>
            {"4/6 (67%)"}
          </span>
        </div>
        <div className={"w-full h-1.5 rounded-full bg-secondary overflow-hidden"}>
          <div className={"h-full bg-primary rounded-full"} style={{"width": "67%"}}></div>
        </div>
        <div className={"flex flex-col gap-2"}>
          <div className={"flex items-center justify-between gap-2 p-3 rounded-lg bg-background border border-border"}>
            <label className={"flex items-center gap-3 min-w-0 cursor-pointer"}>
              <input type={"checkbox"} className={"rounded-sm text-primary focus:ring-primary"} />
              <span className={"font-body text-body-md text-on-surface truncate"}>
                {"Sạc dự phòng 20.000mAh + cáp Type-C"}
              </span>
            </label>
            <div className={"flex items-center gap-2 shrink-0"}>
              <span className={"px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
                {"Minh Anh"}
              </span>
              <button type={"button"} aria-label={"Sửa mục"} className={"p-1 text-on-surface-muted hover:text-primary"} data-ui-action={"openModal"} data-ui-target={"check-02-modal-edit-item"}>
                <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
                  {"edit"}
                </span>
              </button>
              <button type={"button"} aria-label={"Xoá mục"} className={"p-1 text-on-surface-muted hover:text-error"} data-ui-action={"openModal"} data-ui-target={"check-02-modal-delete-item"}>
                <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
                  {"delete"}
                </span>
              </button>
            </div>
          </div>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
        <div className={"flex items-center justify-between gap-2"}>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            {"4. Đồ dùng cá nhân"}
          </h2>
          <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-mono text-label-sm tabular-nums"}>
            {"4/5 (80%)"}
          </span>
        </div>
        <div className={"w-full h-1.5 rounded-full bg-secondary overflow-hidden"}>
          <div className={"h-full bg-primary rounded-full"} style={{"width": "80%"}}></div>
        </div>
        <div className={"flex flex-col gap-2"}>
          <div className={"flex items-center justify-between gap-2 p-3 rounded-lg bg-background border border-border"}>
            <label className={"flex items-center gap-3 min-w-0 cursor-pointer"}>
              <input type={"checkbox"} className={"rounded-sm text-primary focus:ring-primary"} defaultChecked={true} />
              <span className={"font-body text-body-md text-on-surface-muted line-through truncate"}>
                {"Kem dưỡng ẩm & son dưỡng môi"}
              </span>
            </label>
            <div className={"flex items-center gap-2 shrink-0"}>
              <span className={"px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
                {"Thảo Vy"}
              </span>
              <button type={"button"} aria-label={"Sửa mục"} className={"p-1 text-on-surface-muted hover:text-primary"} data-ui-action={"openModal"} data-ui-target={"check-02-modal-edit-item"}>
                <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
                  {"edit"}
                </span>
              </button>
              <button type={"button"} aria-label={"Xoá mục"} className={"p-1 text-on-surface-muted hover:text-error"} data-ui-action={"openModal"} data-ui-target={"check-02-modal-delete-item"}>
                <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
                  {"delete"}
                </span>
              </button>
            </div>
          </div>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
        <div className={"flex items-center justify-between gap-2"}>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            {"5. Thuốc và vật dụng y tế"}
          </h2>
          <span className={"px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-mono text-label-sm tabular-nums"}>
            {"2/5 (40%)"}
          </span>
        </div>
        <div className={"w-full h-1.5 rounded-full bg-secondary overflow-hidden"}>
          <div className={"h-full bg-accent rounded-full"} style={{"width": "40%"}}></div>
        </div>
        <div className={"flex flex-col gap-2"}>
          <div className={"flex items-center justify-between gap-2 p-3 rounded-lg bg-background border border-border"}>
            <label className={"flex items-center gap-3 min-w-0 cursor-pointer"}>
              <input type={"checkbox"} className={"rounded-sm text-primary focus:ring-primary"} />
              <span className={"font-body text-body-md text-on-surface truncate"}>
                {"Thuốc say xe, men tiêu hoá, băng cá nhân"}
              </span>
            </label>
            <div className={"flex items-center gap-2 shrink-0"}>
              <span className={"px-2 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm tabular-nums"}>
                {"12/12"}
              </span>
              <button type={"button"} aria-label={"Sửa mục"} className={"p-1 text-on-surface-muted hover:text-primary"} data-ui-action={"openModal"} data-ui-target={"check-02-modal-edit-item"}>
                <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
                  {"edit"}
                </span>
              </button>
              <button type={"button"} aria-label={"Xoá mục"} className={"p-1 text-on-surface-muted hover:text-error"} data-ui-action={"openModal"} data-ui-target={"check-02-modal-delete-item"}>
                <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
                  {"delete"}
                </span>
              </button>
            </div>
          </div>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
        <div className={"flex items-center justify-between gap-2"}>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            {"6. Đồ dùng đi biển"}
          </h2>
          <span className={"px-2.5 py-0.5 rounded-full bg-background border border-border text-on-surface-muted font-mono text-label-sm tabular-nums"}>
            {"0/0 (Trống)"}
          </span>
        </div>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Chưa có vật dụng trong danh mục này cho chuyến Đà Lạt. Bạn có thể thêm mới nếu ghé hồ/thác."}
        </p>
        <button type={"button"} className={"self-start px-3 py-1.5 rounded-md border border-border bg-background text-on-surface font-label text-label-md hover:border-primary"} data-ui-action={"openModal"} data-ui-target={"check-02-modal-add-item"}>
          {"+ Thêm đồ đi biển"}
        </button>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
        <div className={"flex items-center justify-between gap-2"}>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            {"7. Đồ dùng leo núi"}
          </h2>
          <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-mono text-label-sm tabular-nums"}>
            {"2/3 (67%)"}
          </span>
        </div>
        <div className={"w-full h-1.5 rounded-full bg-secondary overflow-hidden"}>
          <div className={"h-full bg-primary rounded-full"} style={{"width": "67%"}}></div>
        </div>
        <div className={"flex flex-col gap-2"}>
          <div className={"flex items-center justify-between gap-2 p-3 rounded-lg bg-background border border-border"}>
            <label className={"flex items-center gap-3 min-w-0 cursor-pointer"}>
              <input type={"checkbox"} className={"rounded-sm text-primary focus:ring-primary"} />
              <span className={"font-body text-body-md text-on-surface truncate"}>
                {"Đèn pin đội đầu săn mây Langbiang"}
              </span>
            </label>
            <div className={"flex items-center gap-2 shrink-0"}>
              <span className={"px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
                {"Hoàng Nam"}
              </span>
              <button type={"button"} aria-label={"Sửa mục"} className={"p-1 text-on-surface-muted hover:text-primary"} data-ui-action={"openModal"} data-ui-target={"check-02-modal-edit-item"}>
                <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
                  {"edit"}
                </span>
              </button>
              <button type={"button"} aria-label={"Xoá mục"} className={"p-1 text-on-surface-muted hover:text-error"} data-ui-action={"openModal"} data-ui-target={"check-02-modal-delete-item"}>
                <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
                  {"delete"}
                </span>
              </button>
            </div>
          </div>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
        <div className={"flex items-center justify-between gap-2"}>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            {"8. Chuẩn bị phương tiện"}
          </h2>
          <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-mono text-label-sm tabular-nums"}>
            {"2/3 (67%)"}
          </span>
        </div>
        <div className={"w-full h-1.5 rounded-full bg-secondary overflow-hidden"}>
          <div className={"h-full bg-primary rounded-full"} style={{"width": "67%"}}></div>
        </div>
        <div className={"flex flex-col gap-2"}>
          <div className={"flex items-center justify-between gap-2 p-3 rounded-lg bg-background border border-border"}>
            <label className={"flex items-center gap-3 min-w-0 cursor-pointer"}>
              <input type={"checkbox"} className={"rounded-sm text-primary focus:ring-primary"} />
              <span className={"font-body text-body-md text-on-surface truncate"}>
                {"Xác nhận nhận 2 xe máy tại bến xe Đà Lạt"}
              </span>
            </label>
            <div className={"flex items-center gap-2 shrink-0"}>
              <span className={"px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
                {"Tuấn Kiệt"}
              </span>
              <button type={"button"} aria-label={"Sửa mục"} className={"p-1 text-on-surface-muted hover:text-primary"} data-ui-action={"openModal"} data-ui-target={"check-02-modal-edit-item"}>
                <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
                  {"edit"}
                </span>
              </button>
              <button type={"button"} aria-label={"Xoá mục"} className={"p-1 text-on-surface-muted hover:text-error"} data-ui-action={"openModal"} data-ui-target={"check-02-modal-delete-item"}>
                <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
                  {"delete"}
                </span>
              </button>
            </div>
          </div>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
        <div className={"flex items-center justify-between gap-2"}>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            {"9. Đặt phòng và vé"}
          </h2>
          <span className={"px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-mono text-label-sm tabular-nums"}>
            {"4/4 (100%)"}
          </span>
        </div>
        <div className={"w-full h-1.5 rounded-full bg-secondary overflow-hidden"}>
          <div className={"h-full bg-primary rounded-full"} style={{"width": "100%"}}></div>
        </div>
        <div className={"flex flex-col gap-2"}>
          <div className={"flex items-center justify-between gap-2 p-3 rounded-lg bg-background border border-border"}>
            <label className={"flex items-center gap-3 min-w-0 cursor-pointer"}>
              <input type={"checkbox"} className={"rounded-sm text-primary focus:ring-primary"} defaultChecked={true} />
              <span className={"font-body text-body-md text-on-surface-muted line-through truncate"}>
                {"Mã đặt phòng LengKeng Homestay (BK-48291042)"}
              </span>
            </label>
            <span className={"px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm shrink-0"}>
              {"Minh Anh"}
            </span>
          </div>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
        <div className={"flex items-center justify-between gap-2"}>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            {"10. Công việc trước khi khởi hành"}
          </h2>
          <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-mono text-label-sm tabular-nums"}>
            {"3/6 (50%)"}
          </span>
        </div>
        <div className={"w-full h-1.5 rounded-full bg-secondary overflow-hidden"}>
          <div className={"h-full bg-primary rounded-full"} style={{"width": "50%"}}></div>
        </div>
        <div className={"flex flex-col gap-2"}>
          <div className={"flex items-center justify-between gap-2 p-3 rounded-lg bg-background border border-border"}>
            <label className={"flex items-center gap-3 min-w-0 cursor-pointer"}>
              <input type={"checkbox"} className={"rounded-sm text-primary focus:ring-primary"} />
              <span className={"font-body text-body-md text-on-surface truncate"}>
                {"Tải bản đồ offline Đà Lạt & gửi lịch trình về nhà"}
              </span>
            </label>
            <div className={"flex items-center gap-2 shrink-0"}>
              <span className={"px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
                {"Cả nhóm"}
              </span>
              <button type={"button"} aria-label={"Sửa mục"} className={"p-1 text-on-surface-muted hover:text-primary"} data-ui-action={"openModal"} data-ui-target={"check-02-modal-edit-item"}>
                <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
                  {"edit"}
                </span>
              </button>
              <button type={"button"} aria-label={"Xoá mục"} className={"p-1 text-on-surface-muted hover:text-error"} data-ui-action={"openModal"} data-ui-target={"check-02-modal-delete-item"}>
                <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
                  {"delete"}
                </span>
              </button>
            </div>
          </div>
        </div>
      </article>
    </section>
  </main>
</div>



<div id={"check-02-modal-add-item"} className={"hidden fixed inset-0 z-50 bg-on-surface/50 flex items-center justify-center p-gutter-md"} role={"dialog"} aria-modal={"true"} aria-labelledby={"check-02-add-modal-title"}>
  <div className={"bg-surface border border-border rounded-xl p-gutter-lg w-full max-w-md flex flex-col gap-gutter-md"}>
    <div className={"flex items-center justify-between"}>
      <h3 id={"check-02-add-modal-title"} className={"font-title text-title-lg text-on-surface"}>
        {"Thêm vật dụng mới"}
      </h3>
      <button type={"button"} aria-label={"Đóng hộp thoại"} className={"p-1 text-on-surface-muted hover:text-on-surface"} data-ui-action={"closeModal"} data-ui-target={"check-02-modal-add-item"}>
        <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
          {"close"}
        </span>
      </button>
    </div>
    <div className={"flex flex-col gap-3"}>
      <label className={"flex flex-col gap-1"}>
        <span className={"font-label text-label-md text-on-surface"}>
          {"Tên vật dụng"}
        </span>
        <input type={"text"} placeholder={"Ví dụ: Ô gấp gọn chống mưa"} className={"px-3.5 py-2 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} />
      </label>
      <label className={"flex flex-col gap-1"}>
        <span className={"font-label text-label-md text-on-surface"}>
          {"Danh mục"}
        </span>
        <select className={"px-3.5 py-2 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
          <option>
            {"Giấy tờ cá nhân"}
          </option>
          <option>
            {"Quần áo"}
          </option>
          <option>
            {"Thiết bị điện tử"}
          </option>
          <option>
            {"Đồ dùng cá nhân"}
          </option>
          <option>
            {"Thuốc và vật dụng y tế"}
          </option>
          <option>
            {"Đồ dùng đi biển"}
          </option>
          <option>
            {"Đồ dùng leo núi"}
          </option>
          <option>
            {"Chuẩn bị phương tiện"}
          </option>
          <option>
            {"Đặt phòng và vé"}
          </option>
          <option>
            {"Công việc trước khi khởi hành"}
          </option>
        </select>
      </label>
      <div className={"grid grid-cols-2 gap-3"}>
        <label className={"flex flex-col gap-1"}>
          <span className={"font-label text-label-md text-on-surface"}>
            {"Người phụ trách"}
          </span>
          <select className={"px-3.5 py-2 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
            <option>
              {"Cả nhóm"}
            </option>
            <option>
              {"Minh Anh"}
            </option>
            <option>
              {"Tuấn Kiệt"}
            </option>
            <option>
              {"Thảo Vy"}
            </option>
            <option>
              {"Hoàng Nam"}
            </option>
          </select>
        </label>
        <label className={"flex flex-col gap-1"}>
          <span className={"font-label text-label-md text-on-surface"}>
            {"Hạn hoàn thành"}
          </span>
          <input type={"date"} className={"px-3.5 py-2 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"2026-12-16"} />
        </label>
      </div>
    </div>
    <div className={"flex items-center justify-end gap-2 pt-2"}>
      <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"} data-ui-action={"closeModal"} data-ui-target={"check-02-modal-add-item"}>
        {"Huỷ"}
      </button>
      <button type={"button"} className={"px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"} data-ui-action={"closeModal"} data-ui-target={"check-02-modal-add-item"}>
        {"Lưu vật dụng"}
      </button>
    </div>
  </div>
</div>



<div id={"check-02-modal-edit-item"} className={"hidden fixed inset-0 z-50 bg-on-surface/50 flex items-center justify-center p-gutter-md"} role={"dialog"} aria-modal={"true"} aria-labelledby={"check-02-edit-modal-title"}>
  <div className={"bg-surface border border-border rounded-xl p-gutter-lg w-full max-w-md flex flex-col gap-gutter-md"}>
    <div className={"flex items-center justify-between"}>
      <h3 id={"check-02-edit-modal-title"} className={"font-title text-title-lg text-on-surface"}>
        {"Chỉnh sửa vật dụng"}
      </h3>
      <button type={"button"} aria-label={"Đóng hộp thoại"} className={"p-1 text-on-surface-muted hover:text-on-surface"} data-ui-action={"closeModal"} data-ui-target={"check-02-modal-edit-item"}>
        <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
          {"close"}
        </span>
      </button>
    </div>
    <div className={"flex flex-col gap-3"}>
      <label className={"flex flex-col gap-1"}>
        <span className={"font-label text-label-md text-on-surface"}>
          {"Tên vật dụng"}
        </span>
        <input type={"text"} className={"px-3.5 py-2 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Áo khoác gió chống sương sớm (x4)"} />
      </label>
      <label className={"flex flex-col gap-1"}>
        <span className={"font-label text-label-md text-on-surface"}>
          {"Ghi chú bổ sung"}
        </span>
        <textarea rows={"2"} className={"px-3.5 py-2 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Ưu tiên loại chống thấm nhẹ khi chạy xe máy buổi sáng."} />
      </label>
    </div>
    <div className={"flex items-center justify-end gap-2 pt-2"}>
      <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"} data-ui-action={"closeModal"} data-ui-target={"check-02-modal-edit-item"}>
        {"Huỷ"}
      </button>
      <button type={"button"} className={"px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"} data-ui-action={"closeModal"} data-ui-target={"check-02-modal-edit-item"}>
        {"Cập nhật"}
      </button>
    </div>
  </div>
</div>



<div id={"check-02-modal-delete-item"} className={"hidden fixed inset-0 z-50 bg-on-surface/50 flex items-center justify-center p-gutter-md"} role={"dialog"} aria-modal={"true"} aria-labelledby={"check-02-delete-modal-title"}>
  <div className={"bg-surface border border-border rounded-xl p-gutter-lg w-full max-w-sm flex flex-col gap-gutter-md"}>
    <div className={"flex items-center gap-3"}>
      <span className={"w-10 h-10 rounded-full bg-error-container text-error flex items-center justify-center shrink-0"}>
        <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
          {"delete_forever"}
        </span>
      </span>
      <div>
        <h3 id={"check-02-delete-modal-title"} className={"font-title text-title-md text-on-surface"}>
          {"Xoá vật dụng này?"}
        </h3>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Hành động này sẽ gỡ mục khỏi danh sách chuẩn bị của cả nhóm."}
        </p>
      </div>
    </div>
    <div className={"flex items-center justify-end gap-2 pt-2"}>
      <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"} data-ui-action={"closeModal"} data-ui-target={"check-02-modal-delete-item"}>
        {"Giữ lại"}
      </button>
      <button type={"button"} className={"px-4 py-2 rounded-md bg-error text-on-error font-label text-label-md"} data-ui-action={"closeModal"} data-ui-target={"check-02-modal-delete-item"}>
        {"Xác nhận xoá"}
      </button>
    </div>
  </div>
</div>



    </div>
  );
}
