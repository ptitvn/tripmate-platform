import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"ai-08"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 flex items-center justify-center p-gutter-md lg:p-gutter-xl"}>
    <section className={"w-full max-w-[560px] bg-surface border border-border rounded-xl p-gutter-xl text-center flex flex-col items-center gap-4"}>
      <div className={"w-14 h-14 rounded-full bg-error-container text-error flex items-center justify-center"}>
        <span className={"material-symbols-outlined text-[30px]"} aria-hidden={"true"}>
          {"error"}
        </span>
      </div>
      <h1 className={"font-headline text-headline-sm text-on-surface"}>
        {"Không thể hoàn tất tạo lịch trình"}
      </h1>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Máy chủ AI đang quá tải tạm thời. Thông số chuyến đi Hà Giang 4N3Đ của bạn vẫn được giữ nguyên và "}
        <strong className={"text-on-surface"}>
          {"không bị trừ lượt AI"}
        </strong>
        {"."}
      </p>
      <div className={"w-full p-3.5 rounded-lg bg-background border border-border text-left font-body text-body-md"}>
        <p className={"font-label text-label-sm text-on-surface-muted mb-1"}>
          {"Thông số đã lưu:"}
        </p>
        <p className={"text-on-surface"}>
          {"Hà Giang Loop • 4 ngày 3 đêm • 4 người • Ngân sách 14.000.000₫"}
        </p>
      </div>
      <div className={"flex flex-wrap items-center justify-center gap-3 pt-2 w-full"}>
        <Link href={"/screens/ai-p02"} className={"px-5 py-2.5 rounded-md border border-border bg-surface text-on-surface hover:bg-background font-label text-label-lg"}>
          {"Điều chỉnh thông số"}
        </Link>
        <Link href={"/screens/ai-02"} className={"inline-flex items-center gap-2 px-6 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
          <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
            {"refresh"}
          </span>
          <span>
            {"Thử tạo lại ngay"}
          </span>
        </Link>
      </div>
    </section>
  </main>
</div>

    </div>
  );
}
