import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"pub-search"}>



<main className={"flex-1 max-w-[1200px] w-full mx-auto px-gutter-md lg:px-gutter-lg py-10 flex flex-col gap-6"}>
  <div className={"flex flex-col sm:flex-row sm:items-center justify-between gap-3"}>
    <div>
      <h1 className={"font-headline text-headline-md text-on-surface"}>
        {"Kết quả tìm kiếm cho \"Đà Lạt\""}
      </h1>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Tìm thấy 18 kết quả công khai trên điểm đến, lịch trình cộng đồng và hướng dẫn."}
      </p>
    </div>
    <div className={"flex flex-wrap gap-2"}>
      <span className={"px-3.5 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-sm"}>
        {"Tất cả (18)"}
      </span>
      <span className={"px-3.5 py-1.5 rounded-full bg-surface border border-border font-label text-label-sm"}>
        {"Điểm đến (8)"}
      </span>
      <span className={"px-3.5 py-1.5 rounded-full bg-surface border border-border font-label text-label-sm"}>
        {"Lịch trình (6)"}
      </span>
      <span className={"px-3.5 py-1.5 rounded-full bg-surface border border-border font-label text-label-sm"}>
        {"Trợ giúp (4)"}
      </span>
    </div>
  </div>
  <div className={"grid grid-cols-1 md:grid-cols-2 gap-4"}>
    <Link href={"/explore/destination"} className={"bg-surface border border-border rounded-xl p-4 flex items-center gap-4 hover:border-primary"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đồi chè Cầu Đất, Đà Lạt"} className={"w-24 h-24 rounded-lg object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
      <div>
        <span className={"px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
          {"Điểm đến"}
        </span>
        <h2 className={"font-title text-title-md mt-1"}>
          {"Đồi chè Cầu Đất — Đà Lạt"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Điểm săn mây bình minh nổi tiếng, cách trung tâm 22km."}
        </p>
      </div>
    </Link>
    <Link href={"/screens/com-03"} className={"bg-surface border border-border rounded-xl p-4 flex items-center gap-4 hover:border-primary"}>
      <div className={"w-24 h-24 rounded-lg bg-primary-container text-primary flex items-center justify-center shrink-0"}>
        <span className={"material-symbols-outlined text-[32px]"} aria-hidden={"true"}>
          {"route"}
        </span>
      </div>
      <div>
        <span className={"px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm"}>
          {"Lịch trình cộng đồng"}
        </span>
        <h2 className={"font-title text-title-md mt-1"}>
          {"Đà Lạt 4N3Đ chill & săn mây"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Bởi Thảo Vy · Ước tính 3.800.000₫/người · 248 lượt lưu."}
        </p>
      </div>
    </Link>
    <Link href={"/stays"} className={"bg-surface border border-border rounded-xl p-4 flex items-center gap-4 hover:border-primary"}>
      <div className={"w-24 h-24 rounded-lg bg-secondary text-primary flex items-center justify-center shrink-0"}>
        <span className={"material-symbols-outlined text-[32px]"} aria-hidden={"true"}>
          {"hotel"}
        </span>
      </div>
      <div>
        <span className={"px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
          {"Chỗ ở đối tác"}
        </span>
        <h2 className={"font-title text-title-md mt-1"}>
          {"Tìm homestay & khách sạn tại Đà Lạt"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"So sánh khu vực lưu trú và chuyển hướng đặt phòng qua đối tác."}
        </p>
      </div>
    </Link>
    <Link href={"/help"} className={"bg-surface border border-border rounded-xl p-4 flex items-center gap-4 hover:border-primary"}>
      <div className={"w-24 h-24 rounded-lg bg-accent-container text-accent-text flex items-center justify-center shrink-0"}>
        <span className={"material-symbols-outlined text-[32px]"} aria-hidden={"true"}>
          {"help"}
        </span>
      </div>
      <div>
        <span className={"px-2 py-0.5 rounded-full bg-accent-container text-on-accent-container font-label text-label-sm"}>
          {"Trung tâm trợ giúp"}
        </span>
        <h2 className={"font-title text-title-md mt-1"}>
          {"Cách dùng AI tạo lịch trình Đà Lạt"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Hướng dẫn điền sở thích miễn phí và nhận 3 phương án lịch trình."}
        </p>
      </div>
    </Link>
  </div>
</main>



    </div>
  );
}
