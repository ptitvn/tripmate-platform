import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"mob-29"}>

<header className={"sticky top-0 z-20 h-14 bg-surface border-b border-border px-4 flex items-center justify-between"}>
  <Link href={"/screens/mob-28"} aria-label={"Quay lại"} className={"w-9 h-9 rounded-md border border-border flex items-center justify-center"}>
    <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
      {"arrow_back"}
    </span>
  </Link>
  <h1 className={"font-title text-title-md"}>
    {"Quét mã VietQR"}
  </h1>
  <span className={"px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container font-mono text-label-sm tabular-nums"}>
    {"14:42"}
  </span>
</header>

<main className={"flex-1 p-4 flex flex-col gap-4 pb-24"}>
  <section className={"bg-surface border border-border rounded-xl p-5 flex flex-col items-center gap-3 text-center"}>
    <span className={"px-2.5 py-0.5 rounded-full bg-accent-container text-on-accent-container font-label text-label-sm"}>
      {"Mã QR minh họa"}
    </span>
    <div className={"w-48 h-48 rounded-xl border-2 border-dashed border-border-strong bg-background flex flex-col items-center justify-center gap-2"}>
      <span className={"material-symbols-outlined text-[56px] text-primary"} aria-hidden={"true"}>
        {"qr_code_2"}
      </span>
      <span className={"font-mono text-label-sm text-on-surface-muted"}>
        {"VIETQR · TRIPMATE"}
      </span>
    </div>
    <div>
      <span className={"font-label text-label-sm text-on-surface-muted"}>
        {"Số tiền chính xác"}
      </span>
      <p className={"font-headline text-headline-md font-mono text-primary tabular-nums"}>
        {"29.000₫"}
      </p>
    </div>
  </section>
  <section className={"bg-surface border border-border rounded-xl p-4 flex flex-col gap-2.5"}>
    <div className={"flex justify-between font-body text-body-md"}>
      <span className={"text-on-surface-muted"}>
        {"Ngân hàng"}
      </span>
      <span className={"font-semibold"}>
        {"Techcombank"}
      </span>
    </div>
    <div className={"flex justify-between font-body text-body-md"}>
      <span className={"text-on-surface-muted"}>
        {"Số tài khoản"}
      </span>
      <span className={"font-mono tabular-nums"}>
        {"1903 8842 9910 01"}
      </span>
    </div>
    <div className={"flex justify-between font-body text-body-md"}>
      <span className={"text-on-surface-muted"}>
        {"Nội dung CK"}
      </span>
      <span className={"font-mono text-primary font-semibold"}>
        {"TM290412"}
      </span>
    </div>
  </section>
</main>

<div className={"sticky bottom-0 bg-surface border-t border-border p-3"}>
  <Link href={"/screens/mob-10"} className={"block w-full py-3 rounded-md bg-primary text-on-primary font-label text-label-lg text-center"}>
    {"Tôi đã chuyển khoản"}
  </Link>
</div>

    </div>
  );
}
