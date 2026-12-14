import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"ui-01"}>

<header className={"h-16 bg-surface border-b border-border px-gutter-lg flex items-center justify-between"}>
  <div className={"flex items-center gap-2.5"}>
    <span className={"w-8 h-8 rounded-md bg-primary text-on-primary flex items-center justify-center"}>
      <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
        {"layers"}
      </span>
    </span>
    <span className={"font-headline text-title-md text-on-surface"}>
      {"TripMate AI • Thư viện Component: Quản lý Chuyến đi (6)"}
    </span>
  </div>
  <span className={"px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-mono text-label-sm"}>
    {"Figma Handoff"}
  </span>
</header>

<main className={"max-w-[1280px] w-full mx-auto p-gutter-lg grid grid-cols-1 lg:grid-cols-2 gap-gutter-xl"}>
  <section className={"flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-primary uppercase"}>
      {"01. Create Trip Modal • Tạo chuyến đi"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-01-cmp-create-trip"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <h2 id={"ui-01-cmp-create-trip"} className={"font-title text-title-lg text-on-surface"}>
          {"Tạo chuyến đi mới"}
        </h2>
        <button type={"button"} aria-label={"Đóng hộp thoại"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg flex flex-col gap-4"}>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"ui-01-ct-name"} className={"font-label text-label-md text-on-surface"}>
            {"Tên chuyến đi "}
            <span className={"text-error"}>
              {"*"}
            </span>
          </label>
          <input id={"ui-01-ct-name"} type={"text"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Đà Lạt Săn Mây Cuối Năm"} />
        </div>
        <div className={"grid grid-cols-2 gap-3"}>
          <div className={"flex flex-col gap-1.5"}>
            <label htmlFor={"ui-01-ct-start"} className={"font-label text-label-md text-on-surface"}>
              {"Ngày đi"}
            </label>
            <input id={"ui-01-ct-start"} type={"text"} className={"rounded-md border border-border bg-background px-3 py-2 font-mono text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"20/12/2026"} />
          </div>
          <div className={"flex flex-col gap-1.5"}>
            <label htmlFor={"ui-01-ct-end"} className={"font-label text-label-md text-on-surface"}>
              {"Ngày về"}
            </label>
            <input id={"ui-01-ct-end"} type={"text"} className={"rounded-md border border-border bg-background px-3 py-2 font-mono text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"23/12/2026"} />
          </div>
        </div>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"ui-01-ct-budget"} className={"font-label text-label-md text-on-surface"}>
            {"Ngân sách dự kiến (VND)"}
          </label>
          <input id={"ui-01-ct-budget"} type={"text"} className={"rounded-md border border-border bg-background px-3 py-2 font-mono text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"12.000.000"} />
        </div>
      </div>
      <div className={"px-gutter-lg py-3.5 bg-background border-t border-border flex items-center justify-end gap-3"}>
        <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Hủy"}
        </button>
        <button type={"button"} className={"px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Tạo chuyến đi"}
        </button>
      </div>
    </div>
  </section>
  <section className={"flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-primary uppercase"}>
      {"02. Edit Trip Modal • Chỉnh sửa chuyến đi"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-01-cmp-edit-trip"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <h2 id={"ui-01-cmp-edit-trip"} className={"font-title text-title-lg text-on-surface"}>
          {"Chỉnh sửa thông tin chuyến đi"}
        </h2>
        <button type={"button"} aria-label={"Đóng hộp thoại"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg flex flex-col gap-4"}>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"ui-01-et-name"} className={"font-label text-label-md text-on-surface"}>
            {"Tên chuyến đi"}
          </label>
          <input id={"ui-01-et-name"} type={"text"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Phú Quốc 4N3Đ Nghỉ Dưỡng"} />
        </div>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"ui-01-et-status"} className={"font-label text-label-md text-on-surface"}>
            {"Trạng thái chuyến đi"}
          </label>
          <select id={"ui-01-et-status"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
            <option>
              {"Đang lên kế hoạch"}
            </option>
            <option>
              {"Sắp khởi hành"}
            </option>
            <option>
              {"Đang diễn ra"}
            </option>
            <option>
              {"Đã hoàn thành"}
            </option>
          </select>
        </div>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"ui-01-et-note"} className={"font-label text-label-md text-on-surface"}>
            {"Mô tả ngắn"}
          </label>
          <textarea id={"ui-01-et-note"} rows={"2"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Nhóm 5 người, ưu tiên resort gần biển Bãi Trường."} />
        </div>
      </div>
      <div className={"px-gutter-lg py-3.5 bg-background border-t border-border flex items-center justify-end gap-3"}>
        <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Hủy"}
        </button>
        <button type={"button"} className={"px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Lưu thay đổi"}
        </button>
      </div>
    </div>
  </section>
  <section className={"flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-error uppercase"}>
      {"03. Delete Trip Dialog • Xóa chuyến đi (Destructive)"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-01-cmp-del-trip"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <div className={"flex items-center gap-2 text-error"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"delete_forever"}
          </span>
          <h2 id={"ui-01-cmp-del-trip"} className={"font-title text-title-lg"}>
            {"Xóa chuyến đi này?"}
          </h2>
        </div>
        <button type={"button"} aria-label={"Đóng hộp thoại"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg flex flex-col gap-3"}>
        <p className={"font-body text-body-md text-on-surface"}>
          {"\n            Bạn sắp xóa vĩnh viễn chuyến đi "}
          <strong>
            {"\"Đà Lạt Săn Mây Cuối Năm\""}
          </strong>
          {". Toàn bộ lịch trình, chi tiêu nhóm và tài liệu đính kèm sẽ bị xóa và không thể khôi phục.\n          "}
        </p>
        <div className={"p-3 rounded-lg bg-error-container text-on-error-container font-label text-label-sm"}>
          {"\n            4 thành viên khác trong nhóm cũng sẽ mất quyền truy cập chuyến đi này.\n          "}
        </div>
      </div>
      <div className={"px-gutter-lg py-3.5 bg-background border-t border-border flex items-center justify-end gap-3"}>
        <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Giữ lại"}
        </button>
        <button type={"button"} className={"px-4 py-2 rounded-md bg-error text-on-error font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Xóa vĩnh viễn"}
        </button>
      </div>
    </div>
  </section>
  <section className={"flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-primary uppercase"}>
      {"04. Archive Trip Dialog • Lưu trữ chuyến đi"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-01-cmp-arch-trip"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <h2 id={"ui-01-cmp-arch-trip"} className={"font-title text-title-lg text-on-surface"}>
          {"Lưu trữ chuyến đi"}
        </h2>
        <button type={"button"} aria-label={"Đóng hộp thoại"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg flex flex-col gap-3"}>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"\n            Chuyến đi "}
          <strong>
            {"\"Hội An - Đà Nẵng 3N2Đ\""}
          </strong>
          {" sẽ được chuyển vào mục "}
          <strong>
            {"Đã lưu trữ"}
          </strong>
          {" để bảng điều khiển của bạn gọn gàng hơn. Bạn có thể mở lại bất cứ lúc nào.\n          "}
        </p>
      </div>
      <div className={"px-gutter-lg py-3.5 bg-background border-t border-border flex items-center justify-end gap-3"}>
        <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Hủy"}
        </button>
        <button type={"button"} className={"px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Chuyển vào lưu trữ"}
        </button>
      </div>
    </div>
  </section>
  <section className={"flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-primary uppercase"}>
      {"05. Duplicate Trip Modal • Nhân bản chuyến đi"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-01-cmp-dup-trip"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <h2 id={"ui-01-cmp-dup-trip"} className={"font-title text-title-lg text-on-surface"}>
          {"Nhân bản chuyến đi"}
        </h2>
        <button type={"button"} aria-label={"Đóng hộp thoại"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg flex flex-col gap-3"}>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"ui-01-dup-name"} className={"font-label text-label-md text-on-surface"}>
            {"Tên bản sao mới"}
          </label>
          <input id={"ui-01-dup-name"} type={"text"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Bản sao: Hà Giang 3N2Đ"} />
        </div>
        <label className={"flex items-center gap-2 font-body text-body-md text-on-surface"}>
          <input type={"checkbox"} className={"rounded border-border text-primary focus:ring-primary"} defaultChecked={true} />
          <span>
            {"Sao chép lịch trình & danh sách địa điểm đã lưu"}
          </span>
        </label>
        <label className={"flex items-center gap-2 font-body text-body-md text-on-surface"}>
          <input type={"checkbox"} className={"rounded border-border text-primary focus:ring-primary"} />
          <span>
            {"Sao chép danh sách chuẩn bị (Checklist)"}
          </span>
        </label>
      </div>
      <div className={"px-gutter-lg py-3.5 bg-background border-t border-border flex items-center justify-end gap-3"}>
        <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Hủy"}
        </button>
        <button type={"button"} className={"px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Tạo bản sao"}
        </button>
      </div>
    </div>
  </section>
  <section className={"flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-primary uppercase"}>
      {"06. Share Trip Modal • Chia sẻ chuyến đi"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-01-cmp-share-trip"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <h2 id={"ui-01-cmp-share-trip"} className={"font-title text-title-lg text-on-surface"}>
          {"Chia sẻ chuyến đi"}
        </h2>
        <button type={"button"} aria-label={"Đóng hộp thoại"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg flex flex-col gap-4"}>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"ui-01-share-perm"} className={"font-label text-label-md text-on-surface"}>
            {"Quyền truy cập qua liên kết"}
          </label>
          <select id={"ui-01-share-perm"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
            <option>
              {"Chỉ người có liên kết mới xem được"}
            </option>
            <option>
              {"Chỉ thành viên trong nhóm"}
            </option>
            <option>
              {"Công khai trên cộng đồng TripMate"}
            </option>
          </select>
        </div>
        <div className={"flex gap-2"}>
          <input type={"text"} aria-label={"Liên kết chia sẻ"} readOnly={true} className={"flex-1 rounded-md border border-border bg-background px-3 py-2 font-mono text-label-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"https://tripmate.vn/t/dalat-9412"} />
          <button type={"button"} className={"px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md shrink-0"} data-demo-action={"placeholder"}>
            {"Sao chép"}
          </button>
        </div>
      </div>
      <div className={"px-gutter-lg py-3.5 bg-background border-t border-border flex items-center justify-end"}>
        <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Đóng"}
        </button>
      </div>
    </div>
  </section>
</main>

    </div>
  );
}
