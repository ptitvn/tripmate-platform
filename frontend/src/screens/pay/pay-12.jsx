
export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"pay-12"}>



<main className={"flex-1 max-w-[720px] w-full mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg"}>
  <section className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
    <div className={"flex items-center justify-between border-b border-border pb-3"}>
      <div>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Mã đơn hàng"}
        </span>
        <h1 className={"font-mono text-headline-sm text-on-surface tabular-nums"}>
          {"TM-SANDBOX-261209"}
        </h1>
      </div>
      <span className={"px-3 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
        {"Thành công (Demo)"}
      </span>
    </div>
    <div className={"flex flex-col gap-2.5 font-body text-body-md"}>
      <div className={"flex justify-between"}>
        <span className={"text-on-surface-muted"}>
          {"Dịch vụ"}
        </span>
        <span className={"text-on-surface font-medium"}>
          {"Trip Pass — Đà Lạt 4N3Đ"}
        </span>
      </div>
      <div className={"flex justify-between"}>
        <span className={"text-on-surface-muted"}>
          {"Thời gian"}
        </span>
        <span className={"font-mono tabular-nums"}>
          {"09/12/2026 • 23:32"}
        </span>
      </div>
      <div className={"flex justify-between"}>
        <span className={"text-on-surface-muted"}>
          {"Phương thức"}
        </span>
        <span>
          {"VietQR Sandbox (payOS / SePay)"}
        </span>
      </div>
      <div className={"flex justify-between pt-2 border-t border-border font-title text-on-surface"}>
        <span>
          {"Tổng thanh toán"}
        </span>
        <span className={"font-mono text-primary tabular-nums"}>
          {"29.000₫"}
        </span>
      </div>
    </div>
    <p className={"p-3 rounded-lg bg-warning-container text-on-warning-container font-label text-label-sm"}>
      {"Lưu ý: Đây là biên lai mô phỏng cho giao diện thử nghiệm, không phải chứng từ thanh toán ngân hàng thật."}
    </p>
  </section>
</main>

    </div>
  );
}
