
export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"adm-18"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg max-w-[1240px] w-full mx-auto"}>
    <section className={"lg:col-span-7 flex flex-col gap-gutter-lg"}>
      <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-4"}>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Thông tin đơn hàng & Khách hàng"}
        </h2>
        <div className={"grid grid-cols-2 gap-gutter-md font-body text-body-md"}>
          <div>
            <span className={"text-on-surface-muted block font-label text-label-sm"}>
              {"Mã giao dịch cổng"}
            </span>
            <span className={"font-mono"}>
              {"VQR_99482104"}
            </span>
          </div>
          <div>
            <span className={"text-on-surface-muted block font-label text-label-sm"}>
              {"Số tiền"}
            </span>
            <span className={"font-mono text-title-md text-primary tabular-nums"}>
              {"59.000₫"}
            </span>
          </div>
          <div>
            <span className={"text-on-surface-muted block font-label text-label-sm"}>
              {"Khách hàng"}
            </span>
            <span>
              {"Trần Minh Anh (minhanh.tran@gmail.com)"}
            </span>
          </div>
          <div>
            <span className={"text-on-surface-muted block font-label text-label-sm"}>
              {"Gói kích hoạt"}
            </span>
            <span>
              {"Premium 1 tháng (09/12/2026 – 09/01/2027)"}
            </span>
          </div>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-3"}>
        <div className={"flex items-center justify-between"}>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            {"Nhật ký Webhook (Đã ẩn khóa bí mật)"}
          </h2>
          <span className={"px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-mono text-label-sm"}>
            {"HTTP 200 OK"}
          </span>
        </div>
        <pre className={"p-4 rounded-lg bg-on-surface text-on-primary font-mono text-label-sm overflow-x-auto"}>
          {"{\n  \"event\": \"payment.succeeded\",\n  \"order_code\": \"TM-2026-8841\",\n  \"amount_vnd\": 59000,\n  \"gateway\": \"vietqr_sandbox\",\n  \"signature\": \"whsec_****4b1e\",\n  \"verified_at\": \"2026-12-09T23:18:12+07:00\"\n}"}
        </pre>
      </article>
    </section>
    <aside className={"lg:col-span-5 flex flex-col gap-gutter-lg"}>
      <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-4"}>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Tiến trình xử lý"}
        </h2>
        <ol className={"flex flex-col gap-3 font-body text-body-md"}>
          <li className={"flex items-center justify-between"}>
            <span>
              {"1. Tạo mã VietQR"}
            </span>
            <span className={"font-mono text-label-sm text-on-surface-muted tabular-nums"}>
              {"23:16:04"}
            </span>
          </li>
          <li className={"flex items-center justify-between"}>
            <span>
              {"2. Nhận Webhook ngân hàng"}
            </span>
            <span className={"font-mono text-label-sm text-on-surface-muted tabular-nums"}>
              {"23:18:11"}
            </span>
          </li>
          <li className={"flex items-center justify-between"}>
            <span>
              {"3. Kích hoạt gói Premium"}
            </span>
            <span className={"font-mono text-label-sm text-primary tabular-nums"}>
              {"23:18:12"}
            </span>
          </li>
        </ol>
        <div className={"pt-3 border-t border-border flex flex-col gap-2"}>
          <button type={"button"} className={"w-full px-4 py-2 rounded-md border border-border text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
            {"Gửi lại hóa đơn điện tử"}
          </button>
          <button type={"button"} className={"w-full px-4 py-2 rounded-md bg-error-container text-on-error-container font-label text-label-md"} data-demo-action={"placeholder"}>
            {"Hoàn tiền giao dịch (Yêu cầu xác nhận)"}
          </button>
        </div>
      </article>
    </aside>
  </main>
</div>

    </div>
  );
}
