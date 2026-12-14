import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"pay-14"}>



<main className={"flex-1 max-w-[780px] w-full mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg"}>
  <div>
    <h1 className={"font-headline text-headline-lg-mobile sm:text-headline-md text-on-surface"}>
      {"Quản lý gia hạn & Huỷ gói dịch vụ"}
    </h1>
    <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
      {"Kiểm soát chu kỳ thanh toán, thông báo trước khi gia hạn và tuỳ chọn chuyển về gói Free."}
    </p>
  </div>
  <section className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
    <div className={"flex items-center justify-between"}>
      <div>
        <h2 className={"font-title text-title-md text-on-surface"}>
          {"Gói Premium (59.000₫/tháng)"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted tabular-nums"}>
          {"Chu kỳ hiện tại kết thúc vào 09/01/2027"}
        </p>
      </div>
      <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
        {"Tự động gia hạn: Bật"}
      </span>
    </div>
    <label className={"flex items-center justify-between p-3 rounded-lg bg-background border border-border cursor-pointer"}>
      <span className={"font-body text-body-md text-on-surface"}>
        {"Nhận email nhắc nhở trước 3 ngày khi gia hạn chu kỳ mới"}
      </span>
      <input type={"checkbox"} className={"rounded-sm text-primary focus:ring-primary"} defaultChecked={true} />
    </label>
  </section>
  <section className={"bg-surface border border-error/30 rounded-xl p-gutter-lg flex flex-col gap-3"}>
    <h2 className={"font-title text-title-md text-error"}>
      {"Huỷ gia hạn gói Premium"}
    </h2>
    <p className={"font-body text-body-md text-on-surface-muted"}>
      {"Bạn vẫn giữ nguyên quyền lợi Premium đến hết ngày 09/01/2027. Sau đó tài khoản sẽ tự động chuyển về gói Free (0₫) và không mất dữ liệu chuyến đi."}
    </p>
    <div className={"flex flex-wrap items-center gap-2 pt-1"}>
      <button type={"button"} className={"px-4 py-2 rounded-md bg-error text-on-error font-label text-label-md"} data-demo-action={"placeholder"}>
        {"Xác nhận huỷ gia hạn"}
      </button>
      <Link href={"/screens/pay-04"} className={"px-4 py-2 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"}>
        {"Chuyển sang Trip Pass"}
      </Link>
    </div>
  </section>
</main>

    </div>
  );
}
