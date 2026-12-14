import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex items-center justify-center p-gutter-md"} data-screen={"pay-09"}>

<main className={"w-full max-w-lg bg-surface border border-border rounded-xl p-gutter-xl text-center flex flex-col items-center gap-gutter-md"}>
  <span className={"w-14 h-14 rounded-full bg-error-container text-error flex items-center justify-center"}>
    <span className={"material-symbols-outlined text-[28px]"} aria-hidden={"true"}>
      {"error"}
    </span>
  </span>
  <h1 className={"font-headline text-headline-sm text-on-surface"}>
    {"Thanh toán không thành công"}
  </h1>
  <p className={"font-body text-body-md text-on-surface-muted"}>
    {"Giao dịch "}
    <span className={"font-mono text-on-surface"}>
      {"TM-SANDBOX-261209"}
    </span>
    {" đã bị huỷ hoặc chưa nhận được xác nhận từ cổng thanh toán. Tài khoản của bạn chưa bị trừ tiền."}
  </p>
  <div className={"w-full flex flex-wrap items-center justify-center gap-2 pt-2"}>
    <Link href={"/screens/pay-03"} className={"px-4 py-2.5 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"}>
      {"Về gói đăng ký"}
    </Link>
    <Link href={"/screens/pay-06"} className={"px-4 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md"}>
      {"Thử thanh toán lại"}
    </Link>
  </div>
</main>

    </div>
  );
}
