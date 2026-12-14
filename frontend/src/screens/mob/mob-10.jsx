import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"mob-10"}>

<header className={"sticky top-0 z-20 h-14 bg-surface border-b border-border px-4 flex items-center justify-between"}>
  <div className={"flex items-center gap-2"}>
    <button type={"button"} aria-label={"Mở menu"} className={"w-9 h-9 rounded-md border border-border flex items-center justify-center"} data-demo-action={"placeholder"}>
      <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
        {"menu"}
      </span>
    </button>
    <span className={"font-headline text-title-md text-on-surface"}>
      {"TripMate AI"}
    </span>
  </div>
  <div className={"flex items-center gap-2"}>
    <Link href={"/screens/mob-30"} aria-label={"Thông báo"} className={"w-9 h-9 rounded-md border border-border flex items-center justify-center"}>
      <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
        {"notifications"}
      </span>
    </Link>
    <Link href={"/screens/mob-31"} aria-label={"Tài khoản"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrD4NLQHt559AeNUSxi78X2x-Nhz9_bmIBgGvjxLmt8dE5RxJChnaluPfkD5U3n8b4lDgUCmu6itJPdlo-FfOBZTzxfNqCkkbbxibibDs2oWw0wM2Qc3ulk16hgmgbvuBRiKd639Pm_0KQPnIRKarJkE5XFi-sSNbrh63O1Kzvao2qX0AjeJ5iau1MBHUA38kTFL7Tfs3bmOTMqHqxfXmC8bW1ep00SUHP4CtDWs3mP0TWN946k"} alt={"Minh Anh"} className={"w-9 h-9 rounded-full object-cover border border-border"} loading={"lazy"} decoding={"async"} />
    </Link>
  </div>
</header>

<main className={"flex-1 p-4 flex flex-col gap-5 pb-20"}>
  <div>
    <span className={"font-label text-label-sm text-primary"}>
      {"Chào buổi sáng, Minh Anh"}
    </span>
    <h1 className={"font-headline text-headline-md text-on-surface"}>
      {"Kế hoạch sắp tới của bạn"}
    </h1>
  </div>
  <div className={"grid grid-cols-2 gap-2.5"}>
    <Link href={"/screens/mob-12"} className={"p-3 rounded-xl bg-primary text-on-primary flex items-center gap-2 font-label text-label-md"}>
      <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
        {"add_circle"}
      </span>
      <span>
        {"Tạo chuyến đi"}
      </span>
    </Link>
    <Link href={"/screens/mob-15"} className={"p-3 rounded-xl bg-secondary text-on-secondary flex items-center gap-2 font-label text-label-md"}>
      <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
        {"auto_awesome"}
      </span>
      <span>
        {"AI Planner"}
      </span>
    </Link>
  </div>
  <section className={"flex flex-col gap-2.5"}>
    <div className={"flex items-center justify-between"}>
      <h2 className={"font-title text-title-lg"}>
        {"Chuyến đi sắp khởi hành"}
      </h2>
      <Link href={"/screens/mob-11"} className={"font-label text-label-sm text-primary"}>
        {"Tất cả (4)"}
      </Link>
    </div>
    <Link href={"/screens/mob-13"} className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đà Lạt 4N3Đ"} className={"w-full h-36 object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"p-3.5 flex flex-col gap-2"}>
        <div className={"flex items-center justify-between"}>
          <h3 className={"font-title text-title-md text-on-surface"}>
            {"Đà Lạt Săn Mây 4N3Đ"}
          </h3>
          <span className={"px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
            {"Còn 10 ngày"}
          </span>
        </div>
        <div className={"flex justify-between font-mono text-label-sm text-on-surface-muted"}>
          <span>
            {"20/12 – 23/12/2026"}
          </span>
          <span className={"text-primary"}>
            {"4 thành viên"}
          </span>
        </div>
      </div>
    </Link>
  </section>
  <section className={"grid grid-cols-2 gap-3"}>
    <Link href={"/screens/mob-19"} className={"bg-surface border border-border rounded-xl p-3.5 flex flex-col gap-1"}>
      <span className={"font-label text-label-sm text-on-surface-muted"}>
        {"Đã chi tháng này"}
      </span>
      <span className={"font-mono text-title-lg text-on-surface tabular-nums"}>
        {"6,45tr₫"}
      </span>
    </Link>
    <Link href={"/screens/mob-24"} className={"bg-surface border border-border rounded-xl p-3.5 flex flex-col gap-1"}>
      <span className={"font-label text-label-sm text-on-surface-muted"}>
        {"Địa điểm đã lưu"}
      </span>
      <span className={"font-mono text-title-lg text-primary tabular-nums"}>
        {"18 nơi"}
      </span>
    </Link>
  </section>
</main>

    </div>
  );
}
