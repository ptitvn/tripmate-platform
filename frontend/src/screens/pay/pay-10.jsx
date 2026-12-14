import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex items-center justify-center p-gutter-md"} data-screen={"pay-10"}>

<main className={"w-full max-w-lg bg-surface border border-border rounded-xl p-gutter-xl text-center flex flex-col items-center gap-gutter-md"}>
  <span className={"w-14 h-14 rounded-full bg-warning-container text-accent-text flex items-center justify-center"}>
    <span className={"material-symbols-outlined text-[28px]"} aria-hidden={"true"}>
      {"timer_off"}
    </span>
  </span>
  <h1 className={"font-headline text-headline-sm text-on-surface"}>
    {"Mã thanh toán VietQR đã hết hạn"}
  </h1>
  <p className={"font-body text-body-md text-on-surface-muted"}>
    {"Phiên giao dịch "}
    <span className={"font-mono text-on-surface"}>
      {"TM-SANDBOX-261209"}
    </span>
    {" đã quá thời gian 15 phút. Vui lòng tạo mã thanh toán mới để tiếp tục."}
  </p>
  <div className={"w-full flex flex-wrap items-center justify-center gap-2 pt-2"}>
    <Link href={"/screens/pay-05"} className={"px-4 py-2.5 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"}>
      {"Đổi gói dịch vụ"}
    </Link>
    <Link href={"/screens/pay-06"} className={"px-4 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md"}>
      {"Tạo mã QR mới"}
    </Link>
  </div>
</main>

    </div>
  );
}
