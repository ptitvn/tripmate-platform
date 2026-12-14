import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"ui-04"}>

<header className={"h-16 bg-surface border-b border-border px-gutter-lg flex items-center justify-between"}>
  <div className={"flex items-center gap-2.5"}>
    <span className={"w-8 h-8 rounded-md bg-primary text-on-primary flex items-center justify-center"}>
      <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
        {"layers"}
      </span>
    </span>
    <span className={"font-headline text-title-md text-on-surface"}>
      {"TripMate AI • Thư viện Component: Chi tiêu & Chia tiền (7)"}
    </span>
  </div>
  <span className={"px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-mono text-label-sm"}>
    {"Figma Handoff"}
  </span>
</header>

<main className={"max-w-[1280px] w-full mx-auto p-gutter-lg grid grid-cols-1 lg:grid-cols-2 gap-gutter-xl"}>
  <section className={"flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-primary uppercase"}>
      {"19. Add Expense Modal • Thêm khoản chi (kèm Validation)"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-04-cmp-add-exp"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <h2 id={"ui-04-cmp-add-exp"} className={"font-title text-title-lg text-on-surface"}>
          {"Thêm khoản chi mới"}
        </h2>
        <button type={"button"} aria-label={"Đóng hộp thoại"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg flex flex-col gap-3"}>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"ui-04-ae-amt"} className={"font-label text-label-md"}>
            {"Số tiền (VND) "}
            <span className={"text-error"}>
              {"*"}
            </span>
          </label>
          <input id={"ui-04-ae-amt"} type={"text"} className={"rounded-md border border-border bg-background px-3 py-2 font-mono text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"850.000"} />
        </div>
        <div className={"grid grid-cols-2 gap-3"}>
          <div className={"flex flex-col gap-1.5"}>
            <label htmlFor={"ui-04-ae-cat"} className={"font-label text-label-md"}>
              {"Danh mục"}
            </label>
            <select id={"ui-04-ae-cat"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
              <option>
                {"Ăn uống"}
              </option>
              <option>
                {"Di chuyển"}
              </option>
              <option>
                {"Chỗ ở"}
              </option>
            </select>
          </div>
          <div className={"flex flex-col gap-1.5"}>
            <label htmlFor={"ui-04-ae-payer"} className={"font-label text-label-md"}>
              {"Người trả"}
            </label>
            <select id={"ui-04-ae-payer"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
              <option>
                {"Minh Anh (Bạn)"}
              </option>
              <option>
                {"Quốc Bảo"}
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
          {"Lưu khoản chi"}
        </button>
      </div>
    </div>
  </section>
  <section className={"flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-primary uppercase"}>
      {"20. Edit Expense Modal • Sửa khoản chi"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-04-cmp-edit-exp"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <h2 id={"ui-04-cmp-edit-exp"} className={"font-title text-title-lg text-on-surface"}>
          {"Chỉnh sửa khoản chi"}
        </h2>
        <button type={"button"} aria-label={"Đóng hộp thoại"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg flex flex-col gap-3"}>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"ui-04-ee-desc"} className={"font-label text-label-md"}>
            {"Nội dung chi"}
          </label>
          <input id={"ui-04-ee-desc"} type={"text"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Thuê xe 7 chỗ đi Đồi chè"} />
        </div>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"ui-04-ee-amt"} className={"font-label text-label-md"}>
            {"Số tiền (VND)"}
          </label>
          <input id={"ui-04-ee-amt"} type={"text"} className={"rounded-md border border-border bg-background px-3 py-2 font-mono text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"1.200.000"} />
        </div>
      </div>
      <div className={"px-gutter-lg py-3.5 bg-background border-t border-border flex items-center justify-between"}>
        <button type={"button"} className={"font-label text-label-md text-error"} data-demo-action={"placeholder"}>
          {"Xóa khoản chi"}
        </button>
        <div className={"flex gap-2"}>
          <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface font-label text-label-md"} data-demo-action={"placeholder"}>
            {"Hủy"}
          </button>
          <button type={"button"} className={"px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
            {"Cập nhật"}
          </button>
        </div>
      </div>
    </div>
  </section>
  <section className={"flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-error uppercase"}>
      {"21. Delete Expense Dialog • Xóa khoản chi"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-04-cmp-del-exp"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <h2 id={"ui-04-cmp-del-exp"} className={"font-title text-title-lg text-error"}>
          {"Xóa khoản chi này?"}
        </h2>
        <button type={"button"} aria-label={"Đóng hộp thoại"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg"}>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Khoản chi "}
          <strong>
            {"\"Thuê xe 7 chỗ (1.200.000₫)\""}
          </strong>
          {" sẽ bị xóa và số dư công nợ của các thành viên sẽ tự động tính lại."}
        </p>
      </div>
      <div className={"px-gutter-lg py-3.5 bg-background border-t border-border flex items-center justify-end gap-3"}>
        <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Hủy"}
        </button>
        <button type={"button"} className={"px-4 py-2 rounded-md bg-error text-on-error font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Xóa khoản chi"}
        </button>
      </div>
    </div>
  </section>
  <section className={"flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-primary uppercase"}>
      {"22. Select Payer Modal • Chọn người trả tiền"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-04-cmp-sel-payer"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <h2 id={"ui-04-cmp-sel-payer"} className={"font-title text-title-lg text-on-surface"}>
          {"Ai là người thanh toán?"}
        </h2>
        <button type={"button"} aria-label={"Đóng hộp thoại"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg flex flex-col gap-2"}>
        <label className={"p-2.5 rounded-lg border-2 border-primary bg-primary-container/20 flex items-center justify-between"}>
          <span className={"font-label text-label-md"}>
            {"Minh Anh (Bạn)"}
          </span>
          <input type={"radio"} name={"payer"} className={"text-primary focus:ring-primary"} defaultChecked={true} />
        </label>
        <label className={"p-2.5 rounded-lg border border-border flex items-center justify-between"}>
          <span className={"font-label text-label-md"}>
            {"Quốc Bảo"}
          </span>
          <input type={"radio"} name={"payer"} className={"text-primary focus:ring-primary"} />
        </label>
        <label className={"p-2.5 rounded-lg border border-border flex items-center justify-between"}>
          <span className={"font-label text-label-md"}>
            {"Lan Anh Nguyễn"}
          </span>
          <input type={"radio"} name={"payer"} className={"text-primary focus:ring-primary"} />
        </label>
      </div>
      <div className={"px-gutter-lg py-3.5 bg-background border-t border-border flex items-center justify-end"}>
        <button type={"button"} className={"px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Xác nhận"}
        </button>
      </div>
    </div>
  </section>
  <section className={"flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-primary uppercase"}>
      {"23. Select Participants Modal • Chọn thành viên chia tiền"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-04-cmp-sel-part"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <h2 id={"ui-04-cmp-sel-part"} className={"font-title text-title-lg text-on-surface"}>
          {"Chọn thành viên tham gia (3/4)"}
        </h2>
        <button type={"button"} aria-label={"Đóng hộp thoại"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg flex flex-col gap-2"}>
        <label className={"flex items-center justify-between p-2 rounded hover:bg-background"}>
          <span className={"font-body text-body-md"}>
            {"Minh Anh"}
          </span>
          <input type={"checkbox"} className={"rounded border-border text-primary focus:ring-primary"} defaultChecked={true} />
        </label>
        <label className={"flex items-center justify-between p-2 rounded hover:bg-background"}>
          <span className={"font-body text-body-md"}>
            {"Quốc Bảo"}
          </span>
          <input type={"checkbox"} className={"rounded border-border text-primary focus:ring-primary"} defaultChecked={true} />
        </label>
        <label className={"flex items-center justify-between p-2 rounded hover:bg-background"}>
          <span className={"font-body text-body-md"}>
            {"Lan Anh Nguyễn"}
          </span>
          <input type={"checkbox"} className={"rounded border-border text-primary focus:ring-primary"} defaultChecked={true} />
        </label>
        <label className={"flex items-center justify-between p-2 rounded hover:bg-background"}>
          <span className={"font-body text-body-md text-on-surface-muted"}>
            {"Hoàng Bách (Không tham gia)"}
          </span>
          <input type={"checkbox"} className={"rounded border-border text-primary focus:ring-primary"} />
        </label>
      </div>
      <div className={"px-gutter-lg py-3.5 bg-background border-t border-border flex items-center justify-end gap-3"}>
        <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Hủy"}
        </button>
        <button type={"button"} className={"px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Áp dụng (3 người)"}
        </button>
      </div>
    </div>
  </section>
  <section className={"flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-primary uppercase"}>
      {"24. Custom Splitting Modal • Chia tiền tùy chỉnh"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-04-cmp-cust-split"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <h2 id={"ui-04-cmp-cust-split"} className={"font-title text-title-lg text-on-surface"}>
          {"Chia theo số tiền cụ thể"}
        </h2>
        <button type={"button"} aria-label={"Đóng hộp thoại"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg flex flex-col gap-2.5"}>
        <div className={"flex items-center justify-between gap-3"}>
          <span className={"font-label text-label-md"}>
            {"Minh Anh"}
          </span>
          <input type={"text"} aria-label={"Số tiền Minh Anh"} className={"w-32 rounded-md border border-border bg-background px-2.5 py-1.5 text-right font-mono text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"400.000"} />
        </div>
        <div className={"flex items-center justify-between gap-3"}>
          <span className={"font-label text-label-md"}>
            {"Quốc Bảo"}
          </span>
          <input type={"text"} aria-label={"Số tiền Quốc Bảo"} className={"w-32 rounded-md border border-border bg-background px-2.5 py-1.5 text-right font-mono text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"350.000"} />
        </div>
        <div className={"p-2.5 rounded-lg bg-warning-container text-on-warning-container font-mono text-label-sm flex justify-between"}>
          <span>
            {"Còn thiếu chưa phân bổ:"}
          </span>
          <span className={"tabular-nums"}>
            {"100.000₫ / 850.000₫"}
          </span>
        </div>
      </div>
      <div className={"px-gutter-lg py-3.5 bg-background border-t border-border flex items-center justify-end gap-3"}>
        <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Hủy"}
        </button>
        <button type={"button"} disabled={true} className={"px-4 py-2 rounded-md bg-background border border-border text-on-surface-muted font-label text-label-md cursor-not-allowed"} data-demo-action={"placeholder"}>
          {"Lưu chia tiền"}
        </button>
      </div>
    </div>
  </section>
  <section className={"lg:col-span-2 flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-primary uppercase"}>
      {"25. Confirm Debt Settlement Dialog • Xác nhận tất toán công nợ"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-04-cmp-settle"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden max-w-xl"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <h2 id={"ui-04-cmp-settle"} className={"font-title text-title-lg text-on-surface"}>
          {"Xác nhận đã nhận tiền tất toán?"}
        </h2>
        <button type={"button"} aria-label={"Đóng hộp thoại"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg flex flex-col gap-2"}>
        <p className={"font-body text-body-md text-on-surface"}>
          {"\n            Xác nhận "}
          <strong>
            {"Quốc Bảo"}
          </strong>
          {" đã chuyển "}
          <strong className={"font-mono text-primary"}>
            {"625.000₫"}
          </strong>
          {" cho "}
          <strong>
            {"Minh Anh"}
          </strong>
          {" qua chuyển khoản ngân hàng.\n          "}
        </p>
      </div>
      <div className={"px-gutter-lg py-3.5 bg-background border-t border-border flex items-center justify-end gap-3"}>
        <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Chưa nhận"}
        </button>
        <button type={"button"} className={"px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Xác nhận đã tất toán"}
        </button>
      </div>
    </div>
  </section>
</main>

    </div>
  );
}
