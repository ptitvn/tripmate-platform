import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"sys-07"}>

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
  <Link href={"/ai-planner"} className={"font-label text-label-md text-primary hover:underline"}>
    {"AI Planner"}
  </Link>
</header>

<main className={"flex-1 flex items-center justify-center p-gutter-lg"}>
  <section className={"max-w-lg w-full bg-surface border border-border rounded-xl p-gutter-xl text-center flex flex-col items-center gap-5"}>
    <div className={"w-16 h-16 rounded-2xl bg-warning-container text-on-warning-container flex items-center justify-center"}>
      <span className={"material-symbols-outlined text-[34px]"} aria-hidden={"true"}>
        {"smart_toy"}
      </span>
    </div>
    <div className={"flex flex-col gap-2"}>
      <h1 className={"font-headline text-headline-md text-on-surface"}>
        {"Trợ lý AI đang quá tải tạm thời"}
      </h1>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"\n          Hệ thống gợi ý lịch trình AI đang nhận lượng yêu cầu cao bất thường. Lượt AI Credit của bạn chưa bị trừ. Bạn có thể thử lại hoặc tự lập lịch trình thủ công.\n        "}
      </p>
    </div>
    <div className={"w-full flex flex-col sm:flex-row items-center justify-center gap-3 pt-2"}>
      <button type={"button"} className={"w-full sm:w-auto px-5 py-2.5 rounded-md bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
        {"Thử tạo lại với AI"}
      </button>
      <Link href={"/itinerary"} className={"w-full sm:w-auto px-5 py-2.5 rounded-md border border-border bg-surface hover:bg-background text-on-surface font-label text-label-md"}>
        {"Tự lập lịch trình"}
      </Link>
    </div>
    <Link href={"/screens/com-02"} className={"font-label text-label-sm text-primary hover:underline"}>
      {"Hoặc tham khảo lịch trình mẫu từ cộng đồng →"}
    </Link>
  </section>
</main>

    </div>
  );
}
