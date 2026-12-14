import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"mob-05"}>

<header className={"sticky top-0 z-20 bg-surface border-b border-border p-3 flex flex-col gap-2"}>
  <div className={"flex items-center gap-2"}>
    <Link href={"/screens/mob-02"} aria-label={"Quay lại"} className={"w-10 h-10 rounded-md border border-border flex items-center justify-center shrink-0"}>
      <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
        {"arrow_back"}
      </span>
    </Link>
    <input type={"search"} aria-label={"Tìm trên bản đồ"} className={"flex-1 rounded-md border border-border bg-background px-3 py-2 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} defaultValue={"Đà Lạt • Quán ăn & Tham quan"} />
  </div>
  <div className={"flex items-center justify-between gap-2"}>
    <div className={"flex gap-1.5 overflow-x-auto"}>
      <span className={"px-2.5 py-1 rounded-full bg-primary text-on-primary font-label text-label-sm shrink-0"}>
        {"Tất cả"}
      </span>
      <span className={"px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-sm shrink-0"}>
        {"Ăn uống"}
      </span>
      <span className={"px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-sm shrink-0"}>
        {"Chỗ ở"}
      </span>
    </div>
    <button type={"button"} className={"px-2.5 py-1 rounded-md border border-border bg-surface font-label text-label-sm shrink-0"} data-demo-action={"placeholder"}>
      {"Danh sách"}
    </button>
  </div>
</header>

<main className={"flex-1 relative bg-secondary/40 flex flex-col justify-between min-h-[540px]"}>
  <div className={"relative flex-1 p-4"}>
    <div className={"absolute top-16 left-12 px-2.5 py-1 rounded-full bg-primary text-on-primary font-mono text-label-sm shadow"}>
      {"1. Hồ Xuân Hương"}
    </div>
    <div className={"absolute top-36 right-8 px-2.5 py-1 rounded-full bg-surface border border-primary text-on-surface font-mono text-label-sm shadow"}>
      {"2. Đồi chè Cầu Đất"}
    </div>
    <div className={"absolute bottom-44 left-8 px-2.5 py-1 rounded-full bg-surface border border-border text-on-surface font-mono text-label-sm shadow"}>
      {"3. Lẩu gà Tao Ngộ"}
    </div>
    <div className={"absolute right-3 top-4 flex flex-col gap-1.5"}>
      <button type={"button"} aria-label={"Phóng to"} className={"w-9 h-9 rounded-md bg-surface border border-border shadow flex items-center justify-center"} data-demo-action={"placeholder"}>
        <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
          {"add"}
        </span>
      </button>
      <button type={"button"} aria-label={"Thu nhỏ"} className={"w-9 h-9 rounded-md bg-surface border border-border shadow flex items-center justify-center"} data-demo-action={"placeholder"}>
        <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
          {"remove"}
        </span>
      </button>
    </div>
  </div>
  <div className={"p-3"}>
    <article className={"bg-surface border border-border rounded-xl p-3.5 shadow-lg flex flex-col gap-3"}>
      <div className={"flex items-start gap-3"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Hồ Xuân Hương"} className={"w-16 h-16 rounded-lg object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
        <div className={"flex-1 min-w-0"}>
          <div className={"font-title text-title-md text-on-surface truncate"}>
            {"Hồ Xuân Hương • Trung tâm"}
          </div>
          <div className={"font-label text-label-sm text-on-surface-muted"}>
            {"4.8 ★ • Cách vị trí hiện tại 1.2 km"}
          </div>
        </div>
      </div>
      <div className={"flex gap-2"}>
        <Link href={"/screens/mob-04"} className={"flex-1 py-2 rounded-md border border-border text-center font-label text-label-sm"}>
          {"Chi tiết"}
        </Link>
        <Link href={"/screens/mob-14"} className={"flex-1 py-2 rounded-md bg-primary text-on-primary text-center font-label text-label-sm"}>
          {"+ Thêm vào lịch"}
        </Link>
      </div>
    </article>
  </div>
</main>

    </div>
  );
}
