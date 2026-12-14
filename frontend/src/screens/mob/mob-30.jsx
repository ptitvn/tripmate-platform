import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"mob-30"}>

<header className={"sticky top-0 z-20 h-14 bg-surface border-b border-border px-4 flex items-center justify-between"}>
  <Link href={"/screens/mob-10"} aria-label={"Quay lại"} className={"w-9 h-9 rounded-md border border-border flex items-center justify-center"}>
    <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
      {"arrow_back"}
    </span>
  </Link>
  <h1 className={"font-title text-title-md"}>
    {"Thông báo"}
  </h1>
  <button type={"button"} className={"font-label text-label-sm text-primary"} data-demo-action={"placeholder"}>
    {"Đọc tất cả"}
  </button>
</header>

<main className={"flex-1 p-4 flex flex-col gap-3 pb-20"}>
  <article className={"bg-surface border-l-4 border-l-primary border border-border rounded-xl p-3.5 flex gap-3"}>
    <div className={"w-9 h-9 rounded-lg bg-primary-container text-primary flex items-center justify-center shrink-0"}>
      <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
        {"payments"}
      </span>
    </div>
    <div className={"flex flex-col gap-0.5"}>
      <h2 className={"font-title text-title-md"}>
        {"Quốc Bảo vừa thêm khoản chi mới"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Thuê xe máy 3 ngày (1.080.000₫) trong chuyến Đà Lạt 4N3Đ."}
      </p>
      <span className={"font-mono text-label-sm text-on-surface-muted mt-1"}>
        {"12 phút trước"}
      </span>
    </div>
  </article>
  <article className={"bg-surface border-l-4 border-l-primary border border-border rounded-xl p-3.5 flex gap-3"}>
    <div className={"w-9 h-9 rounded-lg bg-secondary text-on-secondary flex items-center justify-center shrink-0"}>
      <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
        {"auto_awesome"}
      </span>
    </div>
    <div className={"flex flex-col gap-0.5"}>
      <h2 className={"font-title text-title-md"}>
        {"Lịch trình AI đã sẵn sàng"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Đã tối ưu 14 điểm đến cho chuyến đi Đà Lạt của nhóm bạn."}
      </p>
      <span className={"font-mono text-label-sm text-on-surface-muted mt-1"}>
        {"2 giờ trước"}
      </span>
    </div>
  </article>
  <article className={"bg-surface border border-border rounded-xl p-3.5 flex gap-3"}>
    <div className={"w-9 h-9 rounded-lg bg-background text-on-surface-muted flex items-center justify-center shrink-0"}>
      <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
        {"checklist"}
      </span>
    </div>
    <div className={"flex flex-col gap-0.5"}>
      <h2 className={"font-title text-title-md"}>
        {"Nhắc hạn chuẩn bị hành lý"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Còn 6 vật dụng chưa hoàn tất trước ngày khởi hành 20/12."}
      </p>
      <span className={"font-mono text-label-sm text-on-surface-muted mt-1"}>
        {"Hôm qua"}
      </span>
    </div>
  </article>
</main>

    </div>
  );
}
