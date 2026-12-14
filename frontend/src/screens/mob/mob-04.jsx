import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"mob-04"}>

<header className={"sticky top-0 z-20 h-14 bg-surface border-b border-border px-4 flex items-center justify-between"}>
  <Link href={"/screens/mob-03"} aria-label={"Quay lại"} className={"w-9 h-9 rounded-md border border-border flex items-center justify-center"}>
    <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
      {"arrow_back"}
    </span>
  </Link>
  <span className={"font-title text-title-md truncate px-2"}>
    {"Đồi chè Cầu Đất"}
  </span>
  <button type={"button"} aria-label={"Lưu yêu thích"} className={"w-9 h-9 rounded-md border border-border flex items-center justify-center text-primary"} data-demo-action={"placeholder"}>
    <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
      {"bookmark_border"}
    </span>
  </button>
</header>

<main className={"flex-1 flex flex-col gap-4 pb-20"}>
  <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đồi chè Cầu Đất"} className={"w-full h-52 object-cover"} loading={"lazy"} decoding={"async"} />
  <div className={"px-4 flex flex-col gap-4"}>
    <div>
      <div className={"flex items-center justify-between"}>
        <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
          {"Thiên nhiên & Săn mây"}
        </span>
        <span className={"font-mono text-label-md text-accent-text"}>
          {"4.7 ★ (1.420)"}
        </span>
      </div>
      <h1 className={"font-headline text-headline-md text-on-surface pt-2"}>
        {"Đồi chè Cầu Đất Farm"}
      </h1>
      <p className={"font-body text-body-md text-on-surface-muted pt-1"}>
        {"Thôn Cầu Đất, xã Xuân Trường, TP. Đà Lạt (Cách trung tâm 23km)."}
      </p>
    </div>
    <div className={"bg-surface border border-border rounded-xl p-3.5 flex flex-col gap-2 font-body text-body-md"}>
      <div className={"flex justify-between"}>
        <span className={"text-on-surface-muted"}>
          {"Giờ mở cửa"}
        </span>
        <span className={"font-mono"}>
          {"05:30 – 17:30"}
        </span>
      </div>
      <div className={"flex justify-between"}>
        <span className={"text-on-surface-muted"}>
          {"Vé vào cổng"}
        </span>
        <span className={"font-mono text-primary"}>
          {"Miễn phí"}
        </span>
      </div>
      <div className={"flex justify-between"}>
        <span className={"text-on-surface-muted"}>
          {"Thời gian gợi ý"}
        </span>
        <span>
          {"2 – 3 giờ (Sáng sớm)"}
        </span>
      </div>
    </div>
    <p className={"font-body text-body-md text-on-surface"}>
      {"\n        Nổi tiếng với những triền chè xanh mướt ở độ cao 1.650m và cầu gỗ săn mây buổi bình minh. Nên khởi hành từ trung tâm lúc 05:00 sáng.\n      "}
    </p>
  </div>
</main>

<div className={"sticky bottom-0 bg-surface border-t border-border p-3 flex gap-2.5"}>
  <Link href={"/screens/mob-05"} className={"px-4 py-3 rounded-md border border-border bg-surface text-on-surface font-label text-label-md shrink-0"}>
    {"Chỉ đường"}
  </Link>
  <Link href={"/screens/mob-14"} className={"flex-1 py-3 rounded-md bg-primary text-on-primary text-center font-label text-label-md"}>
    {"+ Thêm vào lịch trình"}
  </Link>
</div>

    </div>
  );
}
