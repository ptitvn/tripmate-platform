import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"mob-14"}>

<header className={"sticky top-0 z-20 h-14 bg-surface border-b border-border px-4 flex items-center justify-between"}>
  <Link href={"/screens/mob-13"} aria-label={"Quay lại"} className={"w-9 h-9 rounded-md border border-border flex items-center justify-center"}>
    <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
      {"arrow_back"}
    </span>
  </Link>
  <h1 className={"font-title text-title-md"}>
    {"Lịch trình chi tiết"}
  </h1>
  <Link href={"/screens/mob-05"} className={"font-label text-label-sm text-primary"}>
    {"Bản đồ"}
  </Link>
</header>

<main className={"flex-1 p-4 flex flex-col gap-4 pb-20"}>
  <div className={"flex gap-2 overflow-x-auto pb-1"}>
    <span className={"px-3.5 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-sm shrink-0"}>
      {"Ngày 1 (20/12)"}
    </span>
    <span className={"px-3.5 py-1.5 rounded-full bg-surface border border-border font-label text-label-sm shrink-0"}>
      {"Ngày 2 (21/12)"}
    </span>
    <span className={"px-3.5 py-1.5 rounded-full bg-surface border border-border font-label text-label-sm shrink-0"}>
      {"Ngày 3 (22/12)"}
    </span>
    <span className={"px-3.5 py-1.5 rounded-full bg-surface border border-border font-label text-label-sm shrink-0"}>
      {"Ngày 4 (23/12)"}
    </span>
  </div>
  <article className={"bg-surface border border-border rounded-xl p-3.5 flex flex-col gap-1.5"}>
    <div className={"flex justify-between font-mono text-label-sm text-primary"}>
      <span>
        {"08:30 – 10:30"}
      </span>
      <span>
        {"2 giờ"}
      </span>
    </div>
    <h2 className={"font-title text-title-md"}>
      {"Đồi chè Cầu Đất Farm"}
    </h2>
    <p className={"font-body text-body-md text-on-surface-muted"}>
      {"Săn mây, chụp ảnh cầu gỗ và uống cà phê sáng."}
    </p>
  </article>
  <article className={"bg-surface border border-border rounded-xl p-3.5 flex flex-col gap-1.5"}>
    <div className={"flex justify-between font-mono text-label-sm text-primary"}>
      <span>
        {"12:00 – 13:30"}
      </span>
      <span>
        {"1.5 giờ"}
      </span>
    </div>
    <h2 className={"font-title text-title-md"}>
      {"Lẩu gà lá é Tao Ngộ"}
    </h2>
    <p className={"font-body text-body-md text-on-surface-muted"}>
      {"Ước tính: 450.000₫ / nhóm 4 người."}
    </p>
  </article>
</main>

<div className={"sticky bottom-0 bg-surface border-t border-border p-3"}>
  <button type={"button"} className={"w-full py-3 rounded-md bg-primary text-on-primary font-label text-label-lg"} data-demo-action={"placeholder"}>
    {"+ Thêm hoạt động Ngày 1"}
  </button>
</div>

    </div>
  );
}
