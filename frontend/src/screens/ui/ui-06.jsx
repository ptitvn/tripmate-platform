import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"ui-06"}>

<header className={"h-16 bg-surface border-b border-border px-gutter-lg flex items-center justify-between"}>
  <div className={"flex items-center gap-2.5"}>
    <span className={"w-8 h-8 rounded-md bg-primary text-on-primary flex items-center justify-center"}>
      <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
        {"layers"}
      </span>
    </span>
    <span className={"font-headline text-title-md text-on-surface"}>
      {"TripMate AI • Thư viện Component: Thanh toán & Tài khoản (5)"}
    </span>
  </div>
  <span className={"px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-mono text-label-sm"}>
    {"Figma Handoff"}
  </span>
</header>

<main className={"max-w-[1280px] w-full mx-auto p-gutter-lg grid grid-cols-1 lg:grid-cols-2 gap-gutter-xl"}>
  <section className={"flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-primary uppercase"}>
      {"33. Upgrade Subscription Modal • Nâng cấp gói"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-06-cmp-upg"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <h2 id={"ui-06-cmp-upg"} className={"font-title text-title-lg text-on-surface"}>
          {"Nâng cấp gói TripMate"}
        </h2>
        <button type={"button"} aria-label={"Đóng hộp thoại"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg flex flex-col gap-3"}>
        <label className={"p-3 rounded-lg border-2 border-primary bg-primary-container/20 flex items-center justify-between"}>
          <div>
            <div className={"font-title text-title-md"}>
              {"Premium (59.000₫ / tháng)"}
            </div>
            <div className={"font-body text-body-md text-on-surface-muted"}>
              {"Không giới hạn chuyến đi • 60 AI Credits"}
            </div>
          </div>
          <input type={"radio"} name={"sub-plan"} className={"text-primary focus:ring-primary"} defaultChecked={true} />
        </label>
        <label className={"p-3 rounded-lg border border-border flex items-center justify-between"}>
          <div>
            <div className={"font-title text-title-md"}>
              {"Trip Pass (29.000₫ / chuyến)"}
            </div>
            <div className={"font-body text-body-md text-on-surface-muted"}>
              {"Mở khóa 1 chuyến đi • 15 AI Credits"}
            </div>
          </div>
          <input type={"radio"} name={"sub-plan"} className={"text-primary focus:ring-primary"} />
        </label>
      </div>
      <div className={"px-gutter-lg py-3.5 bg-background border-t border-border flex items-center justify-end gap-3"}>
        <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Để sau"}
        </button>
        <button type={"button"} className={"px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Tiếp tục thanh toán"}
        </button>
      </div>
    </div>
  </section>
  <section className={"flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-primary uppercase"}>
      {"34. Purchase AI Credits Modal • Mua thêm AI Credits"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-06-cmp-buy-ai"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <h2 id={"ui-06-cmp-buy-ai"} className={"font-title text-title-lg text-on-surface"}>
          {"Mua thêm AI Credits"}
        </h2>
        <button type={"button"} aria-label={"Đóng hộp thoại"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg grid grid-cols-2 gap-3"}>
        <label className={"p-3 rounded-lg border-2 border-primary bg-primary-container/20 flex flex-col gap-1 cursor-pointer"}>
          <span className={"font-title text-title-md"}>
            {"20 Credits"}
          </span>
          <span className={"font-mono text-title-md text-primary tabular-nums"}>
            {"25.000₫"}
          </span>
        </label>
        <label className={"p-3 rounded-lg border border-border flex flex-col gap-1 cursor-pointer"}>
          <span className={"font-title text-title-md"}>
            {"50 Credits"}
          </span>
          <span className={"font-mono text-title-md text-on-surface tabular-nums"}>
            {"49.000₫"}
          </span>
        </label>
      </div>
      <div className={"px-gutter-lg py-3.5 bg-background border-t border-border flex items-center justify-end gap-3"}>
        <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Hủy"}
        </button>
        <button type={"button"} className={"px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Thanh toán VietQR"}
        </button>
      </div>
    </div>
  </section>
  <section className={"flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-accent-text uppercase"}>
      {"35. Insufficient AI Credits Dialog • Hết lượt AI"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-06-cmp-no-ai"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <h2 id={"ui-06-cmp-no-ai"} className={"font-title text-title-lg text-on-surface"}>
          {"Bạn đã dùng hết lượt AI tháng này"}
        </h2>
        <button type={"button"} aria-label={"Đóng hộp thoại"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg"}>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Số dư hiện tại: "}
          <strong className={"font-mono text-error"}>
            {"0 AI Credits"}
          </strong>
          {". Bạn cần tối thiểu 1 Credit để tạo lịch trình tự động bằng AI."}
        </p>
      </div>
      <div className={"px-gutter-lg py-3.5 bg-background border-t border-border flex items-center justify-end gap-3"}>
        <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Tự lập thủ công"}
        </button>
        <button type={"button"} className={"px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Mua thêm Credits"}
        </button>
      </div>
    </div>
  </section>
  <section className={"flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-error uppercase"}>
      {"36. Cancel Payment Dialog • Hủy giao dịch"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-06-cmp-cancel-pay"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <h2 id={"ui-06-cmp-cancel-pay"} className={"font-title text-title-lg text-on-surface"}>
          {"Hủy giao dịch thanh toán?"}
        </h2>
        <button type={"button"} aria-label={"Đóng hộp thoại"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg"}>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Nếu bạn đã chuyển khoản qua mã VietQR "}
          <strong className={"font-mono"}>
            {"#TM-8840"}
          </strong>
          {", vui lòng không hủy mà hãy nhấn \"Tôi đã thanh toán\"."}
        </p>
      </div>
      <div className={"px-gutter-lg py-3.5 bg-background border-t border-border flex items-center justify-end gap-3"}>
        <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Tiếp tục thanh toán"}
        </button>
        <button type={"button"} className={"px-4 py-2 rounded-md bg-error text-on-error font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Xác nhận hủy đơn"}
        </button>
      </div>
    </div>
  </section>
  <section className={"lg:col-span-2 flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-error uppercase"}>
      {"37. Delete Account Dialog • Xóa tài khoản vĩnh viễn (Typed Confirmation + Disabled)"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-06-cmp-del-acc"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden max-w-xl"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <h2 id={"ui-06-cmp-del-acc"} className={"font-title text-title-lg text-error"}>
          {"Xóa vĩnh viễn tài khoản?"}
        </h2>
        <button type={"button"} aria-label={"Đóng hộp thoại"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg flex flex-col gap-3"}>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Hành động này không thể hoàn tác. Toàn bộ chuyến đi cá nhân, gói Premium và AI Credits còn lại sẽ bị xóa."}
        </p>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"ui-06-da-confirm"} className={"font-label text-label-md"}>
            {"Nhập "}
            <strong className={"font-mono text-error"}>
              {"XÓA TÀI KHOẢN"}
            </strong>
            {" để xác nhận"}
          </label>
          <input id={"ui-06-da-confirm"} type={"text"} placeholder={"XÓA TÀI KHOẢN"} className={"rounded-md border border-border bg-background px-3 py-2 font-mono text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} />
        </div>
      </div>
      <div className={"px-gutter-lg py-3.5 bg-background border-t border-border flex items-center justify-end gap-3"}>
        <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Hủy"}
        </button>
        <button type={"button"} disabled={true} className={"px-4 py-2 rounded-md bg-background border border-border text-on-surface-muted font-label text-label-md cursor-not-allowed"} data-demo-action={"placeholder"}>
          {"Xóa vĩnh viễn"}
        </button>
      </div>
    </div>
  </section>
</main>

    </div>
  );
}
