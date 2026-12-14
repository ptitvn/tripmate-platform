import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"fin-04"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl max-w-[920px] w-full mx-auto flex flex-col gap-gutter-lg"}>
    <div>
      <h1 className={"font-headline text-headline-md text-on-surface"}>
        {"Thêm khoản chi mới"}
      </h1>
      <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
        {"Ghi nhận chi phí và tự động chia công nợ cho các thành viên tham gia."}
      </p>
    </div>
    <section className={"bg-surface border border-border rounded-xl p-gutter-lg"}>
      <form className={"grid grid-cols-1 md:grid-cols-2 gap-gutter-md"} data-demo-action={"form"}>
        <div>
          <label htmlFor={"fin-04-exp-amount"} className={"block font-label text-label-md text-on-surface mb-1.5"}>
            {"Số tiền "}
            <span className={"text-error"}>
              {"*"}
            </span>
          </label>
          <input id={"fin-04-exp-amount"} type={"text"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border font-mono text-title-md text-on-surface tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"840.000"} />
        </div>
        <div>
          <label htmlFor={"fin-04-exp-currency"} className={"block font-label text-label-md text-on-surface mb-1.5"}>
            {"Đơn vị tiền tệ"}
          </label>
          <select id={"fin-04-exp-currency"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"VNĐ (₫)"}>
            <option>
              {"VNĐ (₫)"}
            </option>
            <option>
              {"USD ($)"}
            </option>
          </select>
        </div>
        <div className={"md:col-span-2"}>
          <label htmlFor={"fin-04-exp-desc"} className={"block font-label text-label-md text-on-surface mb-1.5"}>
            {"Mô tả khoản chi "}
            <span className={"text-error"}>
              {"*"}
            </span>
          </label>
          <input id={"fin-04-exp-desc"} type={"text"} placeholder={"Ví dụ: Vé tham quan, ăn trưa..."} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Bữa tối nướng ngói Cu Đức"} />
        </div>
        <div>
          <label htmlFor={"fin-04-exp-cat"} className={"block font-label text-label-md text-on-surface mb-1.5"}>
            {"Danh mục"}
          </label>
          <select id={"fin-04-exp-cat"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Ăn uống"}>
            <option>
              {"Chỗ ở"}
            </option>
            <option>
              {"Di chuyển"}
            </option>
            <option>
              {"Ăn uống"}
            </option>
            <option>
              {"Tham quan"}
            </option>
            <option>
              {"Mua sắm"}
            </option>
            <option>
              {"Giải trí"}
            </option>
            <option>
              {"Chi phí khác"}
            </option>
            <option>
              {"Dự phòng"}
            </option>
          </select>
        </div>
        <div>
          <label htmlFor={"fin-04-exp-date"} className={"block font-label text-label-md text-on-surface mb-1.5"}>
            {"Ngày thanh toán"}
          </label>
          <input id={"fin-04-exp-date"} type={"date"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border font-mono text-mono-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"2026-12-19"} />
        </div>
        <div>
          <label htmlFor={"fin-04-exp-payer"} className={"block font-label text-label-md text-on-surface mb-1.5"}>
            {"Người đã thanh toán"}
          </label>
          <select id={"fin-04-exp-payer"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Nguyễn Minh Anh (Bạn)"}>
            <option>
              {"Nguyễn Minh Anh (Bạn)"}
            </option>
            <option>
              {"Trần Thảo Vy"}
            </option>
            <option>
              {"Lê Hoàng Nam"}
            </option>
            <option>
              {"Phạm Quốc Bảo"}
            </option>
          </select>
        </div>
        <div>
          <label htmlFor={"fin-04-exp-split-method"} className={"block font-label text-label-md text-on-surface mb-1.5"}>
            {"Phương thức chia"}
          </label>
          <select id={"fin-04-exp-split-method"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Chia đều (210.000₫ / người)"}>
            <option>
              {"Chia đều (210.000₫ / người)"}
            </option>
            <option>
              {"Số tiền tuỳ chỉnh"}
            </option>
            <option>
              {"Theo phần trăm (%)"}
            </option>
          </select>
        </div>
        <div className={"md:col-span-2"}>
          <span className={"block font-label text-label-md text-on-surface mb-2"}>
            {"Thành viên tham gia chia (4/4)"}
          </span>
          <div className={"grid grid-cols-1 sm:grid-cols-2 gap-2.5"}>
            <label className={"flex items-center justify-between p-3 rounded-lg border border-primary bg-surface-subtle"}>
              <span className={"flex items-center gap-2.5"}>
                <input type={"checkbox"} className={"rounded text-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultChecked={true} />
                <span className={"font-label text-label-lg text-on-surface"}>
                  {"Nguyễn Minh Anh"}
                </span>
              </span>
              <span className={"font-mono text-mono-md text-on-surface tabular-nums"}>
                {"210.000₫"}
              </span>
            </label>
            <label className={"flex items-center justify-between p-3 rounded-lg border border-primary bg-surface-subtle"}>
              <span className={"flex items-center gap-2.5"}>
                <input type={"checkbox"} className={"rounded text-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultChecked={true} />
                <span className={"font-label text-label-lg text-on-surface"}>
                  {"Trần Thảo Vy"}
                </span>
              </span>
              <span className={"font-mono text-mono-md text-on-surface tabular-nums"}>
                {"210.000₫"}
              </span>
            </label>
            <label className={"flex items-center justify-between p-3 rounded-lg border border-primary bg-surface-subtle"}>
              <span className={"flex items-center gap-2.5"}>
                <input type={"checkbox"} className={"rounded text-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultChecked={true} />
                <span className={"font-label text-label-lg text-on-surface"}>
                  {"Lê Hoàng Nam"}
                </span>
              </span>
              <span className={"font-mono text-mono-md text-on-surface tabular-nums"}>
                {"210.000₫"}
              </span>
            </label>
            <label className={"flex items-center justify-between p-3 rounded-lg border border-primary bg-surface-subtle"}>
              <span className={"flex items-center gap-2.5"}>
                <input type={"checkbox"} className={"rounded text-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultChecked={true} />
                <span className={"font-label text-label-lg text-on-surface"}>
                  {"Phạm Quốc Bảo"}
                </span>
              </span>
              <span className={"font-mono text-mono-md text-on-surface tabular-nums"}>
                {"210.000₫"}
              </span>
            </label>
          </div>
        </div>
        <div className={"md:col-span-2"}>
          <span className={"block font-label text-label-md text-on-surface mb-1.5"}>
            {"Đính kèm hoá đơn (tuỳ chọn)"}
          </span>
          <div className={"p-4 rounded-lg border border-dashed border-border-strong bg-background flex items-center justify-between gap-3"}>
            <div className={"flex items-center gap-3"}>
              <span className={"material-symbols-outlined text-[24px] text-primary"} aria-hidden={"true"}>
                {"receipt"}
              </span>
              <div>
                <p className={"font-label text-label-md text-on-surface"}>
                  {"Kéo thả ảnh hoá đơn hoặc chọn tệp"}
                </p>
                <p className={"font-body text-body-md text-on-surface-muted"}>
                  {"Hỗ trợ JPG, PNG, PDF tối đa 5MB"}
                </p>
              </div>
            </div>
            <button type={"button"} className={"px-3.5 py-2 rounded-md border border-border bg-surface text-on-surface hover:bg-background font-label text-label-md shrink-0"} data-demo-action={"placeholder"}>
              {"Chọn ảnh"}
            </button>
          </div>
        </div>
        <div className={"md:col-span-2 flex flex-wrap items-center justify-end gap-3 pt-2"}>
          <Link href={"/screens/fin-03"} className={"px-5 py-2.5 rounded-md border border-border bg-surface text-on-surface hover:bg-background font-label text-label-lg"}>
            {"Huỷ"}
          </Link>
          <Link href={"/split"} className={"inline-flex items-center gap-2 px-6 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
            <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
              {"check"}
            </span>
            <span>
              {"Lưu & Chia tiền nhóm"}
            </span>
          </Link>
        </div>
      </form>
    </section>
  </main>
</div>

    </div>
  );
}
