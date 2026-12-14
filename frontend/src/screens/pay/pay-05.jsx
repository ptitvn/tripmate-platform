import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"pay-05"}>



<main className={"flex-1 max-w-[960px] w-full mx-auto p-gutter-md lg:p-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start"}>
  <section className={"lg:col-span-7 bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
    <h1 className={"font-headline text-headline-md text-on-surface"}>
      {"Thông tin thanh toán"}
    </h1>
    <div className={"grid grid-cols-1 sm:grid-cols-2 gap-3"}>
      <label className={"flex flex-col gap-1"}>
        <span className={"font-label text-label-md text-on-surface"}>
          {"Họ và tên"}
        </span>
        <input type={"text"} className={"px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Nguyễn Minh Anh"} />
      </label>
      <label className={"flex flex-col gap-1"}>
        <span className={"font-label text-label-md text-on-surface"}>
          {"Email nhận hoá đơn"}
        </span>
        <input type={"email"} className={"px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"minhanh.travel@tripmate.vn"} />
      </label>
    </div>
    <div className={"flex flex-col gap-2 pt-2"}>
      <span className={"font-label text-label-md text-on-surface"}>
        {"Phương thức thanh toán"}
      </span>
      <label className={"flex items-center justify-between p-3.5 rounded-lg bg-secondary/40 border border-primary cursor-pointer"}>
        <div className={"flex items-center gap-3"}>
          <input type={"radio"} name={"method"} className={"text-primary focus:ring-primary"} defaultChecked={true} />
          <div>
            <p className={"font-title text-title-md text-on-surface"}>
              {"Chuyển khoản VietQR (Minh hoạ)"}
            </p>
            <p className={"font-body text-body-md text-on-surface-muted"}>
              {"Sẵn sàng tích hợp cổng thanh toán payOS / SePay"}
            </p>
          </div>
        </div>
        <span className={"px-2 py-0.5 rounded-full bg-surface border border-border font-label text-label-sm"}>
          {"Sandbox"}
        </span>
      </label>
    </div>
  </section>
  <aside className={"lg:col-span-5 bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
    <h2 className={"font-title text-title-lg text-on-surface"}>
      {"Tóm tắt đơn hàng"}
    </h2>
    <div className={"flex flex-col gap-2 font-body text-body-md"}>
      <div className={"flex justify-between"}>
        <span>
          {"Gói Trip Pass (Đà Lạt 4N3Đ)"}
        </span>
        <span className={"font-mono tabular-nums"}>
          {"29.000₫"}
        </span>
      </div>
      <div className={"flex justify-between text-on-surface-muted"}>
        <span>
          {"Thuế GTGT (đã bao gồm)"}
        </span>
        <span className={"font-mono tabular-nums"}>
          {"0₫"}
        </span>
      </div>
      <div className={"flex justify-between pt-3 border-t border-border font-title text-on-surface"}>
        <span>
          {"Tổng thanh toán"}
        </span>
        <span className={"font-mono text-title-lg text-primary tabular-nums"}>
          {"29.000₫"}
        </span>
      </div>
    </div>
    <Link href={"/screens/pay-06"} className={"w-full text-center px-4 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
      {"Tạo mã VietQR minh hoạ"}
    </Link>
    <p className={"font-label text-label-sm text-on-surface-muted text-center"}>
      {"Đây là giao diện mô phỏng. Không thực hiện trừ tiền thật."}
    </p>
  </aside>
</main>

    </div>
  );
}
