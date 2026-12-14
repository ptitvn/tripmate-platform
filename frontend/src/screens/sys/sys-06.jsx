import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"sys-06"}>

<header className={"h-16 bg-surface border-b border-border px-gutter-lg flex items-center justify-between"}>
  <Link href={"/"} className={"flex items-center gap-2.5"}>
    <span className={"w-8 h-8 rounded-md bg-primary text-on-primary flex items-center justify-center"}>
      <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
        {"explore"}
      </span>
    </span>
    <span className={"font-headline text-title-md text-on-surface"}>
      {"TripMate AI"}
    </span>
  </Link>
  <Link href={"/map"} className={"font-label text-label-md text-primary hover:underline"}>
    {"Bản đồ du lịch"}
  </Link>
</header>

<main className={"flex-1 flex items-center justify-center p-gutter-lg"}>
  <section className={"max-w-lg w-full bg-surface border border-border rounded-xl p-gutter-xl text-center flex flex-col items-center gap-5"}>
    <div className={"w-16 h-16 rounded-2xl bg-warning-container text-on-warning-container flex items-center justify-center"}>
      <span className={"material-symbols-outlined text-[34px]"} aria-hidden={"true"}>
        {"location_off"}
      </span>
    </div>
    <div className={"flex flex-col gap-2"}>
      <h1 className={"font-headline text-headline-md text-on-surface"}>
        {"Dịch vụ bản đồ tạm thời gián đoạn"}
      </h1>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"\n          Không thể tải bản đồ tương tác Google Maps vào lúc này. Bạn vẫn có thể xem danh sách địa điểm, địa chỉ và lộ trình chi tiết ở dạng văn bản.\n        "}
      </p>
    </div>
    <div className={"w-full flex flex-col sm:flex-row items-center justify-center gap-3 pt-2"}>
      <button type={"button"} className={"w-full sm:w-auto px-5 py-2.5 rounded-md bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
        {"Tải lại bản đồ"}
      </button>
      <Link href={"/itinerary"} className={"w-full sm:w-auto px-5 py-2.5 rounded-md border border-border bg-surface hover:bg-background text-on-surface font-label text-label-md"}>
        {"Xem lịch trình dạng danh sách"}
      </Link>
    </div>
    <Link href={"/dashboard"} className={"font-label text-label-sm text-on-surface-muted hover:text-primary"}>
      {"← Quay lại bảng điều khiển"}
    </Link>
  </section>
</main>

    </div>
  );
}
