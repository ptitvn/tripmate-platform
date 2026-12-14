import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"com-10"}>



<main className={"flex-1 max-w-[1040px] w-full mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg"}>
  <section className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-md"}>
    <div className={"flex items-center gap-4"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đà Lạt"} className={"w-20 h-20 rounded-xl object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
      <div>
        <h1 className={"font-headline text-headline-lg-mobile sm:text-headline-md text-on-surface"}>
          {"Đánh giá cộng đồng: Đà Lạt"}
        </h1>
        <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
          {"Tổng hợp nhận xét thực tế từ những thành viên đã hoàn thành chuyến đi."}
        </p>
      </div>
    </div>
    <div className={"p-gutter-md rounded-lg bg-accent-container text-on-accent-container flex items-center gap-3 shrink-0"}>
      <span className={"font-mono text-headline-md tabular-nums"}>
        {"4.9"}
      </span>
      <div>
        <p className={"font-label text-label-md"}>
          {"Xuất sắc"}
        </p>
        <p className={"font-label text-label-sm tabular-nums"}>
          {"348 đánh giá"}
        </p>
      </div>
    </div>
  </section>
  <section className={"flex flex-col gap-gutter-md"}>
    <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-2"}>
      <div className={"flex items-center justify-between"}>
        <div className={"flex items-center gap-2.5"}>
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrD4NLQHt559AeNUSxi78X2x-Nhz9_bmIBgGvjxLmt8dE5RxJChnaluPfkD5U3n8b4lDgUCmu6itJPdlo-FfOBZTzxfNqCkkbbxibibDs2oWw0wM2Qc3ulk16hgmgbvuBRiKd639Pm_0KQPnIRKarJkE5XFi-sSNbrh63O1Kzvao2qX0AjeJ5iau1MBHUA38kTFL7Tfs3bmOTMqHqxfXmC8bW1ep00SUHP4CtDWs3mP0TWN946k"} alt={"Minh Anh"} className={"w-8 h-8 rounded-full object-cover"} loading={"lazy"} decoding={"async"} />
          <span className={"font-label text-label-lg text-on-surface"}>
            {"Minh Anh"}
          </span>
        </div>
        <span className={"px-2.5 py-0.5 rounded-full bg-accent-container text-on-accent-container font-mono text-label-sm tabular-nums"}>
          {"★ 5.0"}
        </span>
      </div>
      <p className={"font-body text-body-md text-on-surface"}>
        {"Tháng 12 thời tiết se lạnh rất dễ chịu, sáng sớm săn mây ở Cầu Đất cực đẹp. Nhóm mình thuê xe máy đi rất tiện, chỉ cần chuẩn bị áo gió dày."}
      </p>
      <div className={"flex items-center justify-between text-on-surface-muted font-label text-label-sm pt-1"}>
        <span>
          {"Đi tháng 12/2026 • Nhóm 4 người"}
        </span>
        <Link href={"/screens/com-12"} className={"hover:text-error"}>
          {"Báo cáo"}
        </Link>
      </div>
    </article>
    <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-2"}>
      <div className={"flex items-center justify-between"}>
        <div className={"flex items-center gap-2.5"}>
          <span className={"w-8 h-8 rounded-full bg-secondary text-on-secondary font-label text-label-sm flex items-center justify-center"}>
            {"TK"}
          </span>
          <span className={"font-label text-label-lg text-on-surface"}>
            {"Tuấn Kiệt"}
          </span>
        </div>
        <span className={"px-2.5 py-0.5 rounded-full bg-accent-container text-on-accent-container font-mono text-label-sm tabular-nums"}>
          {"★ 4.8"}
        </span>
      </div>
      <p className={"font-body text-body-md text-on-surface"}>
        {"Quán ăn địa phương giá hợp lý, nên tránh giờ cao điểm cuối tuần ở khu vực chợ đêm để đỡ kẹt xe."}
      </p>
      <div className={"flex items-center justify-between text-on-surface-muted font-label text-label-sm pt-1"}>
        <span>
          {"Đi tháng 11/2026 • Cặp đôi"}
        </span>
        <Link href={"/screens/com-12"} className={"hover:text-error"}>
          {"Báo cáo"}
        </Link>
      </div>
    </article>
  </section>
</main>

    </div>
  );
}
