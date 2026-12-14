import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"mob-28"}>

<header className={"sticky top-0 z-20 h-14 bg-surface border-b border-border px-4 flex items-center justify-between"}>
  <Link href={"/screens/mob-27"} aria-label={"Quay lại"} className={"w-9 h-9 rounded-md border border-border flex items-center justify-center"}>
    <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
      {"arrow_back"}
    </span>
  </Link>
  <h1 className={"font-title text-title-md"}>
    {"Xác nhận thanh toán"}
  </h1>
  <span className={"w-9"}></span>
</header>

<main className={"flex-1 p-4 flex flex-col gap-4 pb-24"}>
  <section className={"bg-surface border border-border rounded-xl p-4 flex flex-col gap-3"}>
    <div className={"flex items-center justify-between"}>
      <span className={"font-label text-label-sm text-on-surface-muted"}>
        {"Gói đã chọn"}
      </span>
      <span className={"px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm"}>
        {"1 chuyến đi"}
      </span>
    </div>
    <div className={"flex items-baseline justify-between"}>
      <h2 className={"font-title text-title-lg"}>
        {"Trip Pass · Đà Lạt 4N3Đ"}
      </h2>
      <span className={"font-mono text-title-lg font-semibold tabular-nums"}>
        {"29.000₫"}
      </span>
    </div>
    <div className={"pt-3 border-t border-border flex justify-between font-body text-body-md"}>
      <span className={"text-on-surface-muted"}>
        {"Thuế VAT (đã bao gồm)"}
      </span>
      <span className={"font-mono tabular-nums"}>
        {"0₫"}
      </span>
    </div>
    <div className={"flex justify-between font-title text-title-md"}>
      <span>
        {"Tổng thanh toán"}
      </span>
      <span className={"font-mono text-primary tabular-nums"}>
        {"29.000₫"}
      </span>
    </div>
  </section>
  <section className={"flex flex-col gap-2.5"}>
    <h2 className={"font-title text-title-md"}>
      {"Phương thức thanh toán"}
    </h2>
    <div className={"bg-surface border-2 border-primary rounded-xl p-3.5 flex items-center justify-between"}>
      <div className={"flex items-center gap-3"}>
        <span className={"material-symbols-outlined text-primary text-[22px]"} aria-hidden={"true"}>
          {"qr_code_2"}
        </span>
        <div>
          <p className={"font-title text-title-md"}>
            {"Chuyển khoản VietQR 24/7"}
          </p>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Kích hoạt tức thì qua ứng dụng ngân hàng"}
          </p>
        </div>
      </div>
      <span className={"material-symbols-outlined text-primary text-[20px]"} aria-hidden={"true"}>
        {"check_circle"}
      </span>
    </div>
  </section>
  <div className={"flex gap-2"}>
    <input type={"text"} aria-label={"Mã giảm giá"} placeholder={"Nhập mã ưu đãi (nếu có)"} className={"flex-1 rounded-lg border border-border bg-surface px-3.5 py-2.5 font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} />
    <button type={"button"} className={"px-4 py-2.5 rounded-lg border border-border bg-surface font-label text-label-md"} data-demo-action={"placeholder"}>
      {"Áp dụng"}
    </button>
  </div>
</main>

<div className={"sticky bottom-0 bg-surface border-t border-border p-3"}>
  <Link href={"/screens/mob-29"} className={"block w-full py-3 rounded-md bg-primary text-on-primary font-label text-label-lg text-center"}>
    {"Tạo mã VietQR · 29.000₫"}
  </Link>
</div>

    </div>
  );
}
