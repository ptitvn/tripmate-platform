import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex items-center justify-center p-gutter-md"} data-screen={"pay-07"}>

<main className={"w-full max-w-lg bg-surface border border-border rounded-xl p-gutter-xl text-center flex flex-col items-center gap-gutter-md"}>
  <span className={"w-14 h-14 rounded-full bg-warning-container text-accent-text flex items-center justify-center"}>
    <span className={"material-symbols-outlined text-[28px]"} aria-hidden={"true"}>
      {"hourglass_top"}
    </span>
  </span>
  <span className={"px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm"}>
    {"Sandbox Webhook • Đang đối soát"}
  </span>
  <h1 className={"font-headline text-headline-sm text-on-surface"}>
    {"Đang chờ xác nhận từ cổng thanh toán"}
  </h1>
  <p className={"font-body text-body-md text-on-surface-muted"}>
    {"Hệ thống đang kiểm tra trạng thái đơn hàng "}
    <span className={"font-mono text-on-surface"}>
      {"TM-SANDBOX-261209"}
    </span>
    {" ("}
    <span className={"font-mono tabular-nums"}>
      {"29.000₫"}
    </span>
    {") qua payOS / SePay."}
  </p>
  <div className={"w-full flex flex-wrap items-center justify-center gap-2 pt-2"}>
    <Link href={"/screens/pay-06"} className={"px-4 py-2.5 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"}>
      {"Quay lại mã QR"}
    </Link>
    <Link href={"/screens/pay-08"} className={"px-4 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md"}>
      {"Làm mới trạng thái"}
    </Link>
  </div>
</main>

    </div>
  );
}
