import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"mob-03"}>

<header className={"sticky top-0 z-20 h-14 bg-surface border-b border-border px-4 flex items-center justify-between"}>
  <Link href={"/screens/mob-02"} aria-label={"Quay lại"} className={"w-9 h-9 rounded-md border border-border flex items-center justify-center text-on-surface"}>
    <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
      {"arrow_back"}
    </span>
  </Link>
  <span className={"font-title text-title-md text-on-surface"}>
    {"Cẩm nang Đà Lạt"}
  </span>
  <Link href={"/screens/mob-05"} aria-label={"Mở bản đồ"} className={"w-9 h-9 rounded-md border border-border flex items-center justify-center text-primary"}>
    <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
      {"map"}
    </span>
  </Link>
</header>

<main className={"flex-1 flex flex-col gap-4 pb-20"}>
  <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đà Lạt"} className={"w-full h-48 object-cover"} loading={"lazy"} decoding={"async"} />
  <div className={"px-4 flex flex-col gap-4"}>
    <div>
      <span className={"font-label text-label-sm text-primary"}>
        {"Tỉnh Lâm Đồng • Cao nguyên"}
      </span>
      <h1 className={"font-headline text-headline-lg-mobile text-on-surface"}>
        {"Đà Lạt — Thành phố ngàn hoa"}
      </h1>
      <p className={"font-body text-body-md text-on-surface-muted pt-1"}>
        {"Khí hậu mát mẻ quanh năm 15–22°C, lý tưởng cho kỳ nghỉ 3N2Đ hoặc 4N3Đ."}
      </p>
    </div>
    <div className={"grid grid-cols-2 gap-2.5"}>
      <div className={"bg-surface border border-border rounded-lg p-3"}>
        <span className={"font-label text-label-sm text-on-surface-muted block"}>
          {"Mùa đẹp nhất"}
        </span>
        <span className={"font-title text-title-md"}>
          {"Tháng 11 – 3"}
        </span>
      </div>
      <div className={"bg-surface border border-border rounded-lg p-3"}>
        <span className={"font-label text-label-sm text-on-surface-muted block"}>
          {"Chi phí TB"}
        </span>
        <span className={"font-mono text-title-md text-primary"}>
          {"3,2tr₫/người"}
        </span>
      </div>
    </div>
    <h2 className={"font-title text-title-lg text-on-surface"}>
      {"Điểm tham quan nổi bật"}
    </h2>
    <Link href={"/screens/mob-04"} className={"bg-surface border border-border rounded-xl p-3 flex items-center gap-3"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đồi chè Cầu Đất"} className={"w-16 h-16 rounded-lg object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
      <div className={"flex-1 min-w-0"}>
        <div className={"font-title text-title-md truncate"}>
          {"Đồi chè Cầu Đất"}
        </div>
        <div className={"font-label text-label-sm text-on-surface-muted"}>
          {"4.7 ★ • Săn mây sáng sớm"}
        </div>
      </div>
      <span className={"material-symbols-outlined text-on-surface-muted"} aria-hidden={"true"}>
        {"chevron_right"}
      </span>
    </Link>
  </div>
</main>

<div className={"sticky bottom-0 bg-surface border-t border-border p-3"}>
  <Link href={"/screens/mob-15"} className={"block w-full py-3 rounded-md bg-primary text-on-primary text-center font-label text-label-lg"}>
    {"Tạo lịch trình Đà Lạt bằng AI"}
  </Link>
</div>

    </div>
  );
}
