import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"pay-06"}>



<main className={"flex-1 max-w-[920px] w-full mx-auto p-gutter-md lg:p-gutter-xl grid grid-cols-1 md:grid-cols-12 gap-gutter-lg items-start"}>
  <section className={"md:col-span-5 bg-surface border border-border rounded-xl p-gutter-lg flex flex-col items-center gap-3 text-center"}>
    <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
      {"VietQR Minh hoạ (payOS / SePay)"}
    </span>
    <div className={"w-52 h-52 rounded-xl border-2 border-dashed border-primary/40 bg-background flex flex-col items-center justify-center p-4 gap-2"}>
      <span className={"material-symbols-outlined text-[64px] text-primary"} aria-hidden={"true"}>
        {"qr_code_2"}
      </span>
      <span className={"font-mono text-label-sm text-on-surface"}>
        {"MÃ QR MINH HOẠ"}
      </span>
      <span className={"font-label text-label-sm text-on-surface-muted"}>
        {"Chỉ dùng để trình diễn UI"}
      </span>
    </div>
    <div className={"w-full p-3 rounded-lg bg-warning-container text-on-warning-container flex items-center justify-between font-mono text-label-md tabular-nums"}>
      <span>
        {"Hết hạn sau"}
      </span>
      <span>
        {"14:52"}
      </span>
    </div>
  </section>
  <section className={"md:col-span-7 bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
    <div className={"flex items-center justify-between gap-2"}>
      <h1 className={"font-headline text-headline-sm text-on-surface"}>
        {"Thông tin thanh toán VietQR"}
      </h1>
      <span className={"px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm"}>
        {"Đang chờ thanh toán"}
      </span>
    </div>
    <div className={"flex flex-col gap-2.5 p-gutter-md rounded-lg bg-background border border-border font-body text-body-md"}>
      <div className={"flex justify-between gap-2"}>
        <span className={"text-on-surface-muted"}>
          {"Mã đơn hàng"}
        </span>
        <span className={"font-mono text-on-surface tabular-nums"}>
          {"TM-SANDBOX-261209"}
        </span>
      </div>
      <div className={"flex justify-between gap-2"}>
        <span className={"text-on-surface-muted"}>
          {"Số tiền chính xác"}
        </span>
        <span className={"font-mono text-title-md text-primary tabular-nums"}>
          {"29.000₫"}
        </span>
      </div>
      <div className={"flex justify-between gap-2"}>
        <span className={"text-on-surface-muted"}>
          {"Nội dung chuyển khoản"}
        </span>
        <span className={"font-mono text-on-surface"}>
          {"TRIPMATE 261209"}
        </span>
      </div>
      <div className={"flex justify-between gap-2"}>
        <span className={"text-on-surface-muted"}>
          {"Cổng kết nối dự kiến"}
        </span>
        <span className={"font-label text-on-surface"}>
          {"payOS / SePay Webhook"}
        </span>
      </div>
    </div>
    <div className={"flex flex-col gap-1.5"}>
      <h2 className={"font-title text-title-md text-on-surface"}>
        {"Hướng dẫn thanh toán (Mô phỏng)"}
      </h2>
      <ol className={"list-decimal list-inside font-body text-body-md text-on-surface-muted flex flex-col gap-1"}>
        <li>
          {"Mở ứng dụng ngân hàng hoặc ví điện tử hỗ trợ VietQR."}
        </li>
        <li>
          {"Quét mã QR hoặc nhập đúng số tiền và mã đơn hàng ở trên."}
        </li>
        <li>
          {"Nhấn "}
          <strong>
            {"Kiểm tra trạng thái"}
          </strong>
          {" bên dưới để mô phỏng xác nhận."}
        </li>
      </ol>
    </div>
    <div className={"flex flex-wrap items-center justify-between gap-2 pt-2"}>
      <Link href={"/screens/pay-09"} className={"px-4 py-2.5 rounded-md border border-border bg-surface text-on-surface hover:text-error font-label text-label-md"}>
        {"Huỷ giao dịch"}
      </Link>
      <div className={"flex items-center gap-2"}>
        <Link href={"/screens/pay-07"} className={"px-4 py-2.5 rounded-md bg-secondary text-on-secondary font-label text-label-md"}>
          {"Kiểm tra trạng thái"}
        </Link>
        <Link href={"/screens/pay-08"} className={"px-4 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"}>
          {"Mô phỏng thành công"}
        </Link>
      </div>
    </div>
  </section>
</main>

    </div>
  );
}
