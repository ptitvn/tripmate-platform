import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"ui-03"}>

<header className={"h-16 bg-surface border-b border-border px-gutter-lg flex items-center justify-between"}>
  <div className={"flex items-center gap-2.5"}>
    <span className={"w-8 h-8 rounded-md bg-primary text-on-primary flex items-center justify-center"}>
      <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
        {"layers"}
      </span>
    </span>
    <span className={"font-headline text-title-md text-on-surface"}>
      {"TripMate AI • Thư viện Component: Chỗ ở & Checklist (5)"}
    </span>
  </div>
  <span className={"px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-mono text-label-sm"}>
    {"Figma Handoff"}
  </span>
</header>

<main className={"max-w-[1280px] w-full mx-auto p-gutter-lg grid grid-cols-1 lg:grid-cols-2 gap-gutter-xl"}>
  <section className={"flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-primary uppercase"}>
      {"14. Add Accommodation Modal • Thêm chỗ ở"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-03-cmp-add-stay"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <h2 id={"ui-03-cmp-add-stay"} className={"font-title text-title-lg text-on-surface"}>
          {"Lưu thông tin chỗ ở"}
        </h2>
        <button type={"button"} aria-label={"Đóng hộp thoại"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg flex flex-col gap-3"}>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"ui-03-as-name"} className={"font-label text-label-md"}>
            {"Tên khách sạn / Homestay "}
            <span className={"text-error"}>
              {"*"}
            </span>
          </label>
          <input id={"ui-03-as-name"} type={"text"} placeholder={"Ví dụ: Ana Mandara Villas Dalat"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} />
        </div>
        <div className={"grid grid-cols-2 gap-3"}>
          <div className={"flex flex-col gap-1.5"}>
            <label htmlFor={"ui-03-as-in"} className={"font-label text-label-md"}>
              {"Nhận phòng"}
            </label>
            <input id={"ui-03-as-in"} type={"text"} className={"rounded-md border border-border bg-background px-3 py-2 font-mono text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"20/12 • 14:00"} />
          </div>
          <div className={"flex flex-col gap-1.5"}>
            <label htmlFor={"ui-03-as-out"} className={"font-label text-label-md"}>
              {"Trả phòng"}
            </label>
            <input id={"ui-03-as-out"} type={"text"} className={"rounded-md border border-border bg-background px-3 py-2 font-mono text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"23/12 • 12:00"} />
          </div>
        </div>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"ui-03-as-code"} className={"font-label text-label-md"}>
            {"Mã đặt phòng (nếu có)"}
          </label>
          <input id={"ui-03-as-code"} type={"text"} className={"rounded-md border border-border bg-background px-3 py-2 font-mono text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"BK-8841209"} />
        </div>
      </div>
      <div className={"px-gutter-lg py-3.5 bg-background border-t border-border flex items-center justify-end gap-3"}>
        <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Hủy"}
        </button>
        <button type={"button"} className={"px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Lưu chỗ ở"}
        </button>
      </div>
    </div>
  </section>
  <section className={"flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-primary uppercase"}>
      {"15. Edit Accommodation Modal • Sửa chỗ ở"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-03-cmp-edit-stay"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <h2 id={"ui-03-cmp-edit-stay"} className={"font-title text-title-lg text-on-surface"}>
          {"Cập nhật chỗ ở đã lưu"}
        </h2>
        <button type={"button"} aria-label={"Đóng hộp thoại"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg flex flex-col gap-3"}>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"ui-03-es-name"} className={"font-label text-label-md"}>
            {"Tên chỗ ở"}
          </label>
          <input id={"ui-03-es-name"} type={"text"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"The Kupid Homestay Đà Lạt"} />
        </div>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"ui-03-es-price"} className={"font-label text-label-md"}>
            {"Tổng chi phí phòng (VND)"}
          </label>
          <input id={"ui-03-es-price"} type={"text"} className={"rounded-md border border-border bg-background px-3 py-2 font-mono text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"3.600.000"} />
        </div>
      </div>
      <div className={"px-gutter-lg py-3.5 bg-background border-t border-border flex items-center justify-end gap-3"}>
        <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Hủy"}
        </button>
        <button type={"button"} className={"px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Lưu thay đổi"}
        </button>
      </div>
    </div>
  </section>
  <section className={"flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-primary uppercase"}>
      {"16. External Booking Redirect • Chuyển hướng đặt phòng"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-03-cmp-redir"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <h2 id={"ui-03-cmp-redir"} className={"font-title text-title-lg text-on-surface"}>
          {"Rời TripMate tới Booking.com"}
        </h2>
        <button type={"button"} aria-label={"Đóng hộp thoại"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg flex flex-col gap-3"}>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"\n            Bạn đang chuyển sang "}
          <strong>
            {"Booking.com"}
          </strong>
          {" để kiểm tra phòng trống và thanh toán trực tiếp. TripMate không thu tiền đặt phòng; sau khi đặt xong bạn có thể lưu mã xác nhận tại đây.\n          "}
        </p>
      </div>
      <div className={"px-gutter-lg py-3.5 bg-background border-t border-border flex items-center justify-end gap-3"}>
        <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Ở lại TripMate"}
        </button>
        <button type={"button"} className={"px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md inline-flex items-center gap-1.5"} data-demo-action={"placeholder"}>
          <span>
            {"Tiếp tục sang Booking.com"}
          </span>
          <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
            {"open_in_new"}
          </span>
        </button>
      </div>
    </div>
  </section>
  <section className={"flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-primary uppercase"}>
      {"17. Add Checklist Item • Thêm mục chuẩn bị"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-03-cmp-add-chk"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <h2 id={"ui-03-cmp-add-chk"} className={"font-title text-title-lg text-on-surface"}>
          {"Thêm đồ cần chuẩn bị"}
        </h2>
        <button type={"button"} aria-label={"Đóng hộp thoại"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg flex flex-col gap-3"}>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"ui-03-ac-item"} className={"font-label text-label-md"}>
            {"Tên vật dụng / Công việc"}
          </label>
          <input id={"ui-03-ac-item"} type={"text"} placeholder={"Ví dụ: Sạc dự phòng 20.000mAh"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} />
        </div>
        <div className={"grid grid-cols-2 gap-3"}>
          <div className={"flex flex-col gap-1.5"}>
            <label htmlFor={"ui-03-ac-cat"} className={"font-label text-label-md"}>
              {"Danh mục"}
            </label>
            <select id={"ui-03-ac-cat"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
              <option>
                {"Thiết bị điện tử"}
              </option>
              <option>
                {"Giấy tờ cá nhân"}
              </option>
              <option>
                {"Quần áo"}
              </option>
            </select>
          </div>
          <div className={"flex flex-col gap-1.5"}>
            <label htmlFor={"ui-03-ac-assign"} className={"font-label text-label-md"}>
              {"Phân công"}
            </label>
            <select id={"ui-03-ac-assign"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
              <option>
                {"Minh Anh"}
              </option>
              <option>
                {"Quốc Bảo"}
              </option>
              <option>
                {"Cả nhóm"}
              </option>
            </select>
          </div>
        </div>
      </div>
      <div className={"px-gutter-lg py-3.5 bg-background border-t border-border flex items-center justify-end gap-3"}>
        <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Hủy"}
        </button>
        <button type={"button"} className={"px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Thêm mục"}
        </button>
      </div>
    </div>
  </section>
  <section className={"flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-primary uppercase"}>
      {"18. Edit Checklist Item • Sửa mục chuẩn bị"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-03-cmp-edit-chk"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <h2 id={"ui-03-cmp-edit-chk"} className={"font-title text-title-lg text-on-surface"}>
          {"Chỉnh sửa mục chuẩn bị"}
        </h2>
        <button type={"button"} aria-label={"Đóng hộp thoại"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg flex flex-col gap-3"}>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"ui-03-ec-item"} className={"font-label text-label-md"}>
            {"Tên vật dụng"}
          </label>
          <input id={"ui-03-ec-item"} type={"text"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Áo khoác giữ nhiệt & Găng tay"} />
        </div>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"ui-03-ec-due"} className={"font-label text-label-md"}>
            {"Hạn hoàn thành"}
          </label>
          <input id={"ui-03-ec-due"} type={"text"} className={"rounded-md border border-border bg-background px-3 py-2 font-mono text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"18/12/2026"} />
        </div>
      </div>
      <div className={"px-gutter-lg py-3.5 bg-background border-t border-border flex items-center justify-between"}>
        <button type={"button"} className={"font-label text-label-md text-error"} data-demo-action={"placeholder"}>
          {"Xóa mục"}
        </button>
        <div className={"flex gap-2"}>
          <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface font-label text-label-md"} data-demo-action={"placeholder"}>
            {"Hủy"}
          </button>
          <button type={"button"} className={"px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
            {"Lưu"}
          </button>
        </div>
      </div>
    </div>
  </section>
</main>

    </div>
  );
}
