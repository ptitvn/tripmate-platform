import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex items-center justify-center p-gutter-md"} data-screen={"pay-08"}>

<main className={"w-full max-w-lg bg-surface border border-border rounded-xl p-gutter-xl text-center flex flex-col items-center gap-gutter-md"}>
  <span className={"w-14 h-14 rounded-full bg-success-container text-primary flex items-center justify-center"}>
    <span className={"material-symbols-outlined text-[28px]"} aria-hidden={"true"}>
      {"check_circle"}
    </span>
  </span>
  <span className={"px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm"}>
    {"Giao dịch thử nghiệm (Sandbox)"}
  </span>
  <h1 className={"font-headline text-headline-sm text-on-surface"}>
    {"Kích hoạt gói thành công (Minh hoạ)"}
  </h1>
  <p className={"font-body text-body-md text-on-surface-muted"}>
    {"Đơn hàng "}
    <span className={"font-mono text-on-surface"}>
      {"TM-SANDBOX-261209"}
    </span>
    {" ("}
    <span className={"font-mono tabular-nums"}>
      {"29.000₫"}
    </span>
    {") đã mở khoá Trip Pass cho chuyến "}
    <strong>
      {"Đà Lạt 4N3Đ"}
    </strong>
    {" trong môi trường thử nghiệm."}
  </p>
  <div className={"w-full flex flex-wrap items-center justify-center gap-2 pt-2"}>
    <Link href={"/screens/pay-12"} className={"px-4 py-2.5 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"}>
      {"Xem biên lai mẫu"}
    </Link>
    <Link href={"/screens/pay-03"} className={"px-4 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md"}>
      {"Về gói đăng ký"}
    </Link>
  </div>
</main>

    </div>
  );
}
