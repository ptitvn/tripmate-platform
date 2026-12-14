
export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"fin-05"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl max-w-[1040px] w-full mx-auto flex flex-col gap-gutter-lg"}>
    <div className={"grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start"}>
      <section className={"lg:col-span-7 bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
        <div className={"flex items-start justify-between gap-3 pb-3 border-b border-border"}>
          <div>
            <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
              {"Chỗ ở"}
            </span>
            <h1 className={"font-headline text-headline-sm text-on-surface mt-1.5"}>
              {"LengKeng Homestay (3 đêm)"}
            </h1>
            <p className={"font-body text-body-md text-on-surface-muted"}>
              {"Thanh toán ngày 18/12/2026 bởi Nguyễn Minh Anh"}
            </p>
          </div>
          <p className={"font-mono text-headline-sm text-primary tabular-nums"}>
            {"3.600.000₫"}
          </p>
        </div>
        <form className={"flex flex-col gap-4"} data-demo-action={"form"}>
          <div>
            <label htmlFor={"fin-05-edit-desc"} className={"block font-label text-label-md text-on-surface mb-1.5"}>
              {"Tên khoản chi"}
            </label>
            <input id={"fin-05-edit-desc"} type={"text"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"LengKeng Homestay (3 đêm)"} />
          </div>
          <div className={"grid grid-cols-1 sm:grid-cols-2 gap-3"}>
            <div>
              <label htmlFor={"fin-05-edit-amount"} className={"block font-label text-label-md text-on-surface mb-1.5"}>
                {"Số tiền (VNĐ)"}
              </label>
              <input id={"fin-05-edit-amount"} type={"text"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border font-mono text-mono-md text-on-surface tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"3.600.000"} />
            </div>
            <div>
              <label htmlFor={"fin-05-edit-date"} className={"block font-label text-label-md text-on-surface mb-1.5"}>
                {"Ngày thanh toán"}
              </label>
              <input id={"fin-05-edit-date"} type={"date"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border font-mono text-mono-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"2026-12-18"} />
            </div>
          </div>
          <div className={"flex flex-wrap items-center justify-between gap-3 pt-2"}>
            <button type={"button"} className={"inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md border border-error text-error hover:bg-error-container font-label text-label-md"} data-demo-action={"placeholder"}>
              <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
                {"delete"}
              </span>
              <span>
                {"Xoá khoản chi"}
              </span>
            </button>
            <button type={"submit"} className={"inline-flex items-center gap-1.5 px-5 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
              <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
                {"save"}
              </span>
              <span>
                {"Cập nhật"}
              </span>
            </button>
          </div>
        </form>
      </section>
      <div className={"lg:col-span-5 flex flex-col gap-gutter-lg"}>
        <section className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-3"}>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            {"Phân bổ cho từng thành viên"}
          </h2>
          <div className={"divide-y divide-border font-body text-body-md"}>
            <div className={"py-2.5 flex items-center justify-between"}>
              <span className={"text-on-surface"}>
                {"Nguyễn Minh Anh (Người trả)"}
              </span>
              <span className={"font-mono text-mono-md text-primary tabular-nums"}>
                {"900.000₫"}
              </span>
            </div>
            <div className={"py-2.5 flex items-center justify-between"}>
              <span className={"text-on-surface"}>
                {"Trần Thảo Vy"}
              </span>
              <span className={"font-mono text-mono-md text-on-surface tabular-nums"}>
                {"900.000₫"}
              </span>
            </div>
            <div className={"py-2.5 flex items-center justify-between"}>
              <span className={"text-on-surface"}>
                {"Lê Hoàng Nam"}
              </span>
              <span className={"font-mono text-mono-md text-on-surface tabular-nums"}>
                {"900.000₫"}
              </span>
            </div>
            <div className={"py-2.5 flex items-center justify-between"}>
              <span className={"text-on-surface"}>
                {"Phạm Quốc Bảo"}
              </span>
              <span className={"font-mono text-mono-md text-on-surface tabular-nums"}>
                {"900.000₫"}
              </span>
            </div>
          </div>
        </section>
        <section aria-label={"Hộp thoại xác nhận xoá"} className={"bg-surface border-2 border-error rounded-xl p-gutter-lg flex flex-col gap-3"}>
          <div className={"flex items-center gap-2.5 text-error"}>
            <span className={"material-symbols-outlined text-[22px]"} aria-hidden={"true"}>
              {"warning"}
            </span>
            <h2 className={"font-title text-title-md text-on-surface"}>
              {"Xác nhận xoá khoản chi?"}
            </h2>
          </div>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Khoản chi 3.600.000₫ sẽ bị xoá khỏi bảng đối soát công nợ nhóm và không thể hoàn tác."}
          </p>
          <div className={"flex items-center justify-end gap-2 pt-1"}>
            <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
              {"Giữ lại"}
            </button>
            <button type={"button"} className={"px-4 py-2 rounded-md bg-error text-on-error font-label text-label-md"} data-demo-action={"placeholder"}>
              {"Xoá vĩnh viễn"}
            </button>
          </div>
        </section>
      </div>
    </div>
  </main>
</div>

    </div>
  );
}
