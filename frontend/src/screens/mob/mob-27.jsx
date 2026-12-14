import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"mob-27"}>

<header className={"sticky top-0 z-20 h-14 bg-surface border-b border-border px-4 flex items-center justify-between"}>
  <Link href={"/screens/mob-10"} aria-label={"Quay lại"} className={"w-9 h-9 rounded-md border border-border flex items-center justify-center"}>
    <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
      {"arrow_back"}
    </span>
  </Link>
  <h1 className={"font-title text-title-md"}>
    {"Gói dịch vụ TripMate"}
  </h1>
  <span className={"w-9"}></span>
</header>

<main className={"flex-1 p-4 flex flex-col gap-4 pb-16"}>
  <div className={"text-center flex flex-col gap-1"}>
    <h2 className={"font-headline text-headline-sm"}>
      {"Nâng cấp trải nghiệm du lịch"}
    </h2>
    <p className={"font-body text-body-md text-on-surface-muted"}>
      {"Minh bạch theo chuyến đi hoặc theo tháng, thanh toán nhanh qua VietQR."}
    </p>
  </div>
  <article className={"bg-surface border border-border rounded-xl p-4 flex flex-col gap-3"}>
    <div className={"flex items-center justify-between"}>
      <h3 className={"font-title text-title-lg"}>
        {"Miễn phí"}
      </h3>
      <span className={"font-headline text-headline-sm font-mono tabular-nums"}>
        {"0₫"}
      </span>
    </div>
    <ul className={"flex flex-col gap-1.5 font-body text-body-md text-on-surface-muted"}>
      <li>
        {"• Tối đa 2 chuyến đi đang hoạt động"}
      </li>
      <li>
        {"• 3 lượt tạo lịch trình AI / tháng"}
      </li>
      <li>
        {"• Chia tiền nhóm cơ bản"}
      </li>
    </ul>
    <span className={"py-2.5 rounded-md bg-background border border-border text-on-surface-muted font-label text-label-md text-center"}>
      {"Gói hiện tại"}
    </span>
  </article>
  <article className={"bg-surface border-2 border-primary rounded-xl p-4 flex flex-col gap-3"}>
    <div className={"flex items-center justify-between"}>
      <div>
        <span className={"px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm"}>
          {"Phổ biến nhất"}
        </span>
        <h3 className={"font-title text-title-lg mt-1"}>
          {"Trip Pass"}
        </h3>
      </div>
      <div className={"text-right"}>
        <span className={"font-headline text-headline-sm font-mono text-primary tabular-nums"}>
          {"29.000₫"}
        </span>
        <span className={"block font-label text-label-sm text-on-surface-muted"}>
          {"/ 1 chuyến đi"}
        </span>
      </div>
    </div>
    <ul className={"flex flex-col gap-1.5 font-body text-body-md"}>
      <li>
        {"• Không giới hạn thành viên trong chuyến"}
      </li>
      <li>
        {"• 15 lượt tối ưu lịch trình AI"}
      </li>
      <li>
        {"• Xuất PDF & Quyết toán thông minh"}
      </li>
    </ul>
    <Link href={"/screens/mob-28"} className={"py-3 rounded-md bg-primary text-on-primary font-label text-label-lg text-center"}>
      {"Chọn Trip Pass"}
    </Link>
  </article>
  <article className={"bg-surface border border-border rounded-xl p-4 flex flex-col gap-3"}>
    <div className={"flex items-center justify-between"}>
      <h3 className={"font-title text-title-lg"}>
        {"Premium"}
      </h3>
      <div className={"text-right"}>
        <span className={"font-headline text-headline-sm font-mono tabular-nums"}>
          {"59.000₫"}
        </span>
        <span className={"block font-label text-label-sm text-on-surface-muted"}>
          {"/ tháng"}
        </span>
      </div>
    </div>
    <ul className={"flex flex-col gap-1.5 font-body text-body-md text-on-surface-muted"}>
      <li>
        {"• Không giới hạn chuyến đi & 50 AI credit/tháng"}
      </li>
      <li>
        {"• Đồng bộ bản đồ ngoại tuyến & ưu tiên hỗ trợ"}
      </li>
    </ul>
    <Link href={"/screens/mob-28"} className={"py-2.5 rounded-md border border-primary text-primary font-label text-label-lg text-center"}>
      {"Nâng cấp Premium"}
    </Link>
  </article>
</main>

    </div>
  );
}
