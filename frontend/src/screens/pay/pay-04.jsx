import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"pay-04"}>



<main className={"flex-1 max-w-[960px] w-full mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg"}>
  <div>
    <h1 className={"font-headline text-headline-lg-mobile sm:text-headline-md text-on-surface"}>
      {"Chọn gói nâng cấp"}
    </h1>
    <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
      {"Gói hiện tại của bạn: "}
      <strong>
        {"Free (0₫)"}
      </strong>
      {". Chọn gói Trip Pass theo chuyến hoặc Premium theo tháng."}
    </p>
  </div>
  <div className={"grid grid-cols-1 md:grid-cols-2 gap-gutter-lg"}>
    <label className={"bg-surface border-2 border-primary rounded-xl p-gutter-lg flex flex-col justify-between gap-4 cursor-pointer"}>
      <div className={"flex flex-col gap-2"}>
        <div className={"flex items-center justify-between"}>
          <span className={"font-title text-title-lg text-on-surface"}>
            {"Trip Pass (Theo chuyến)"}
          </span>
          <input type={"radio"} name={"plan"} className={"text-primary focus:ring-primary"} defaultChecked={true} />
        </div>
        <p className={"font-mono text-headline-md text-primary tabular-nums"}>
          {"29.000₫ "}
          <span className={"font-body text-body-md text-on-surface-muted"}>
            {"/ chuyến đi"}
          </span>
        </p>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Áp dụng cho chuyến: "}
          <strong>
            {"Đà Lạt 4N3Đ"}
          </strong>
          {". Bao gồm 25 lượt AI, 12 thành viên và xuất PDF/Excel."}
        </p>
      </div>
      <span className={"self-start px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
        {"Không tự động gia hạn"}
      </span>
    </label>
    <label className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col justify-between gap-4 cursor-pointer hover:border-primary/50"}>
      <div className={"flex flex-col gap-2"}>
        <div className={"flex items-center justify-between"}>
          <span className={"font-title text-title-lg text-on-surface"}>
            {"Premium (Theo tháng)"}
          </span>
          <input type={"radio"} name={"plan"} className={"text-primary focus:ring-primary"} />
        </div>
        <p className={"font-mono text-headline-md text-on-surface tabular-nums"}>
          {"59.000₫ "}
          <span className={"font-body text-body-md text-on-surface-muted"}>
            {"/ tháng"}
          </span>
        </p>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Không giới hạn chuyến đi, 80 lượt AI/tháng, mở khoá toàn bộ tính năng nâng cao."}
        </p>
      </div>
      <span className={"self-start px-2.5 py-0.5 rounded-full bg-accent-container text-on-accent-container font-label text-label-sm"}>
        {"Tiết kiệm nếu đi >2 chuyến/tháng"}
      </span>
    </label>
  </div>
  <div className={"flex items-center justify-end gap-3"}>
    <Link href={"/screens/pay-03"} className={"px-4 py-2.5 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"}>
      {"Quay lại"}
    </Link>
    <Link href={"/screens/pay-05"} className={"px-5 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
      {"Tiếp tục thanh toán"}
    </Link>
  </div>
</main>

    </div>
  );
}
