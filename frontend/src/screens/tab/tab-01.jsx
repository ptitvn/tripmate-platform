import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"tab-01"}>

<header className={"sticky top-0 z-20 h-16 bg-surface border-b border-border px-6 flex items-center justify-between"}>
  <div className={"flex items-center gap-6"}>
    <Link href={"/screens/mob-01"} className={"font-headline text-title-lg font-extrabold text-primary"}>
      {"TripMate AI"}
    </Link>
    <nav className={"flex items-center gap-4 font-label text-label-md"}>
      <Link href={"/screens/tab-01"} className={"text-primary"}>
        {"Tổng quan"}
      </Link>
      <Link href={"/screens/tab-02"} className={"text-on-surface-muted"}>
        {"Bản đồ"}
      </Link>
      <Link href={"/screens/tab-03"} className={"text-on-surface-muted"}>
        {"Lịch trình"}
      </Link>
      <Link href={"/screens/tab-04"} className={"text-on-surface-muted"}>
        {"Ngân sách"}
      </Link>
    </nav>
  </div>
  <div className={"flex items-center gap-3"}>
    <Link href={"/screens/mob-12"} className={"px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"}>
      {"+ Tạo chuyến đi"}
    </Link>
    <img src={"https://lh3.googleusercontent.com/aida/ALJJyrD4NLQHt559AeNUSxi78X2x-Nhz9_bmIBgGvjxLmt8dE5RxJChnaluPfkD5U3n8b4lDgUCmu6itJPdlo-FfOBZTzxfNqCkkbbxibibDs2oWw0wM2Qc3ulk16hgmgbvuBRiKd639Pm_0KQPnIRKarJkE5XFi-sSNbrh63O1Kzvao2qX0AjeJ5iau1MBHUA38kTFL7Tfs3bmOTMqHqxfXmC8bW1ep00SUHP4CtDWs3mP0TWN946k"} alt={"Minh Anh"} className={"w-9 h-9 rounded-full object-cover border border-border"} loading={"lazy"} decoding={"async"} />
  </div>
</header>

<main className={"flex-1 p-6 flex flex-col gap-6"}>
  <section className={"grid grid-cols-3 gap-4"}>
    <div className={"bg-surface border border-border rounded-xl p-4"}>
      <span className={"font-label text-label-sm text-on-surface-muted"}>
        {"Chuyến đi sắp tới"}
      </span>
      <p className={"font-headline text-headline-sm font-mono tabular-nums mt-1"}>
        {"2 chuyến"}
      </p>
    </div>
    <div className={"bg-surface border border-border rounded-xl p-4"}>
      <span className={"font-label text-label-sm text-on-surface-muted"}>
        {"AI Credit còn lại"}
      </span>
      <p className={"font-headline text-headline-sm font-mono text-primary tabular-nums mt-1"}>
        {"12 credit"}
      </p>
    </div>
    <div className={"bg-surface border border-border rounded-xl p-4"}>
      <span className={"font-label text-label-sm text-on-surface-muted"}>
        {"Cần thu lại nhóm"}
      </span>
      <p className={"font-headline text-headline-sm font-mono text-primary tabular-nums mt-1"}>
        {"+2.180.000₫"}
      </p>
    </div>
  </section>
  <section className={"grid grid-cols-2 gap-4"}>
    <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đà Lạt 4N3Đ"} className={"w-full h-40 object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"p-4 flex flex-col gap-2"}>
        <div className={"flex items-center justify-between"}>
          <span className={"px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm"}>
            {"20/12 – 23/12"}
          </span>
          <span className={"font-mono text-label-sm text-on-surface-muted tabular-nums"}>
            {"4 thành viên"}
          </span>
        </div>
        <h2 className={"font-title text-title-lg"}>
          {"Đà Lạt Mùa Đông 4N3Đ"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Đã chốt Ana Mandara · 14/20 vật dụng chuẩn bị xong."}
        </p>
        <div className={"flex gap-2 pt-2"}>
          <Link href={"/screens/tab-03"} className={"flex-1 py-2 rounded-md bg-primary text-on-primary font-label text-label-md text-center"}>
            {"Mở lịch trình"}
          </Link>
          <Link href={"/screens/tab-04"} className={"flex-1 py-2 rounded-md border border-border font-label text-label-md text-center"}>
            {"Ngân sách"}
          </Link>
        </div>
      </div>
    </article>
    <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrC6dFO2g00WzzHkDkwv_2LL6d-hEDpk8TAfrWDrzeEq_x82VYo5Cz7DqmffF0E6n_6jgiRvSHyGPwmOBJnAJZNYYNncimGRLCL4nNgjmAKSltGJ1x-a3FsJCCjmYvTu0pmv3TBTIYZ1EBzQ17awXCw5dd2xnHXq4xVrrZ5GjtNx11ZmGqDYXm_7w4W0wRo4o0LZUZ2VF6wGRT3FoaqBMlmwxktdY4DBo-z5qqFGBO_OV6rCrWiX"} alt={"Phú Quốc Tết Dương Lịch"} className={"w-full h-40 object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"p-4 flex flex-col gap-2"}>
        <div className={"flex items-center justify-between"}>
          <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
            {"01/01 – 04/01"}
          </span>
          <span className={"font-mono text-label-sm text-on-surface-muted tabular-nums"}>
            {"2 thành viên"}
          </span>
        </div>
        <h2 className={"font-title text-title-lg"}>
          {"Nghỉ dưỡng Nam Đảo Phú Quốc"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Đang lên ý tưởng lịch trình với Trợ lý AI."}
        </p>
        <div className={"flex gap-2 pt-2"}>
          <Link href={"/screens/mob-15"} className={"flex-1 py-2 rounded-md bg-secondary text-on-secondary font-label text-label-md text-center"}>
            {"Gợi ý AI"}
          </Link>
        </div>
      </div>
    </article>
  </section>
</main>

    </div>
  );
}
