import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"com-03"}>



<main className={"flex-1 max-w-[1200px] w-full mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg"}>
  <div className={"p-gutter-md rounded-xl bg-secondary border border-primary/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2"}>
    <p className={"font-body text-body-md text-on-secondary"}>
      {"Bạn đang xem lịch trình công khai. Đăng nhập để "}
      <strong>
        {"Sao chép lịch trình"}
      </strong>
      {" về chuyến đi cá nhân, bình luận hoặc lưu bài."}
    </p>
    <Link href={"/login"} className={"px-3.5 py-1.5 rounded-md bg-surface border border-border text-on-surface font-label text-label-md shrink-0"}>
      {"Đăng nhập ngay"}
    </Link>
  </div>
  <section className={"bg-surface border border-border rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12"}>
    <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đà Lạt đồi thông"} className={"lg:col-span-5 w-full h-64 lg:h-full object-cover"} loading={"lazy"} decoding={"async"} />
    <div className={"lg:col-span-7 p-gutter-lg flex flex-col justify-between gap-gutter-md"}>
      <div className={"flex flex-col gap-2"}>
        <div className={"flex flex-wrap items-center gap-2"}>
          <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
            {"4 ngày 3 đêm"}
          </span>
          <span className={"px-2.5 py-0.5 rounded-full bg-accent-container text-on-accent-container font-mono text-label-sm tabular-nums"}>
            {"Ước tính ~3.800.000₫/người"}
          </span>
        </div>
        <h1 className={"font-headline text-headline-lg-mobile sm:text-headline-md text-on-surface"}>
          {"Đà Lạt săn mây & Cà phê đồi thông cho nhóm 4 người"}
        </h1>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Lịch trình tối ưu cung đường không bị ngược chiều, phù hợp di chuyển bằng xe máy từ trung tâm."}
        </p>
      </div>
      <div className={"flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border"}>
        <Link href={"/screens/com-09"} className={"flex items-center gap-2.5"}>
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrD4NLQHt559AeNUSxi78X2x-Nhz9_bmIBgGvjxLmt8dE5RxJChnaluPfkD5U3n8b4lDgUCmu6itJPdlo-FfOBZTzxfNqCkkbbxibibDs2oWw0wM2Qc3ulk16hgmgbvuBRiKd639Pm_0KQPnIRKarJkE5XFi-sSNbrh63O1Kzvao2qX0AjeJ5iau1MBHUA38kTFL7Tfs3bmOTMqHqxfXmC8bW1ep00SUHP4CtDWs3mP0TWN946k"} alt={"Minh Anh"} className={"w-9 h-9 rounded-full object-cover"} loading={"lazy"} decoding={"async"} />
          <div>
            <p className={"font-label text-label-lg text-on-surface"}>
              {"Minh Anh"}
            </p>
            <p className={"font-body text-body-md text-on-surface-muted"}>
              {"Đã chia sẻ 14 lịch trình"}
            </p>
          </div>
        </Link>
        <div className={"flex items-center gap-2 font-label text-label-md text-on-surface-muted tabular-nums"}>
          <button type={"button"} className={"px-3 py-1.5 rounded-md border border-border bg-background hover:text-primary"} data-demo-action={"placeholder"}>
            {"♥ 284"}
          </button>
          <button type={"button"} className={"px-3 py-1.5 rounded-md border border-border bg-background hover:text-primary"} data-demo-action={"placeholder"}>
            {"Lưu"}
          </button>
          <Link href={"/trips/overview"} className={"px-4 py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover"}>
            {"Sao chép lịch trình"}
          </Link>
        </div>
      </div>
    </div>
  </section>
  <section className={"grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start"}>
    <div className={"lg:col-span-7 flex flex-col gap-gutter-md"}>
      <h2 className={"font-title text-title-lg text-on-surface"}>
        {"Lịch trình chi tiết từng ngày"}
      </h2>
      <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-3"}>
        <div className={"flex items-center justify-between"}>
          <h3 className={"font-title text-title-md text-on-surface"}>
            {"Ngày 1: Trung tâm Đà Lạt & Hồ Xuân Hương"}
          </h3>
          <span className={"font-mono text-label-md text-primary tabular-nums"}>
            {"~750.000₫/người"}
          </span>
        </div>
        <ul className={"flex flex-col gap-2 font-body text-body-md text-on-surface"}>
          <li className={"p-3 rounded-lg bg-background border border-border"}>
            <strong>
              {"08:30"}
            </strong>
            {" — Nhận xe máy, ăn sáng bánh mì xíu mại Hoàng Diệu (35.000₫)"}
          </li>
          <li className={"p-3 rounded-lg bg-background border border-border"}>
            <strong>
              {"10:00"}
            </strong>
            {" — Cà phê Túi Mơ To ngắm thung lũng (65.000₫)"}
          </li>
          <li className={"p-3 rounded-lg bg-background border border-border"}>
            <strong>
              {"18:30"}
            </strong>
            {" — Lẩu gà lá é Tao Ngộ & dạo chợ đêm (220.000₫)"}
          </li>
        </ul>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-3"}>
        <div className={"flex items-center justify-between"}>
          <h3 className={"font-title text-title-md text-on-surface"}>
            {"Ngày 2: Săn mây Cầu Đất & Thác Datanla"}
          </h3>
          <span className={"font-mono text-label-md text-primary tabular-nums"}>
            {"~920.000₫/người"}
          </span>
        </div>
        <ul className={"flex flex-col gap-2 font-body text-body-md text-on-surface"}>
          <li className={"p-3 rounded-lg bg-background border border-border"}>
            <strong>
              {"05:00"}
            </strong>
            {" — Đồi chè Cầu Đất săn mây bình minh"}
          </li>
          <li className={"p-3 rounded-lg bg-background border border-border"}>
            <strong>
              {"14:00"}
            </strong>
            {" — Trải nghiệm máng trượt Thác Datanla (250.000₫)"}
          </li>
        </ul>
      </article>
    </div>
    <aside className={"lg:col-span-5 bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
      <h2 className={"font-title text-title-lg text-on-surface"}>
        {"Bản đồ cung đường & Chi phí"}
      </h2>
      <div className={"relative h-64 rounded-lg bg-secondary border border-border overflow-hidden flex items-center justify-center"}>
        <div className={"text-center p-4"}>
          <span className={"material-symbols-outlined text-[32px] text-primary"} aria-hidden={"true"}>
            {"route"}
          </span>
          <p className={"font-title text-title-md text-on-secondary mt-1"}>
            {"Tuyến đường 4 ngày • 68 km"}
          </p>
          <p className={"font-body text-body-md text-on-secondary"}>
            {"Trung tâm → Cầu Đất → Datanla → Langbiang"}
          </p>
        </div>
      </div>
      <div className={"flex flex-col gap-2 font-body text-body-md"}>
        <div className={"flex justify-between"}>
          <span>
            {"Lưu trú (3 đêm homestay)"}
          </span>
          <span className={"font-mono tabular-nums"}>
            {"1.200.000₫"}
          </span>
        </div>
        <div className={"flex justify-between"}>
          <span>
            {"Ăn uống & Cà phê"}
          </span>
          <span className={"font-mono tabular-nums"}>
            {"1.450.000₫"}
          </span>
        </div>
        <div className={"flex justify-between"}>
          <span>
            {"Thuê xe & Vé tham quan"}
          </span>
          <span className={"font-mono tabular-nums"}>
            {"1.150.000₫"}
          </span>
        </div>
        <div className={"flex justify-between pt-2 border-t border-border font-title text-on-surface"}>
          <span>
            {"Tổng ước tính / người"}
          </span>
          <span className={"font-mono text-primary tabular-nums"}>
            {"3.800.000₫"}
          </span>
        </div>
      </div>
    </aside>
  </section>
</main>

    </div>
  );
}
