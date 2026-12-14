import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"trip-08"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1200px] w-full mx-auto"}>
    <section className={"relative rounded-xl overflow-hidden border border-border h-56 sm:h-64"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đà Lạt, Lâm Đồng"} className={"w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"absolute inset-0 bg-gradient-to-t from-on-surface/85 via-on-surface/35 to-transparent"}></div>
      <div className={"absolute inset-x-0 bottom-0 p-gutter-lg flex flex-col sm:flex-row sm:items-end justify-between gap-4"}>
        <div className={"flex flex-col gap-1.5"}>
          <div className={"flex flex-wrap items-center gap-2"}>
            <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-md"}>
              {"Còn 12 ngày khởi hành"}
            </span>
            <span className={"px-2.5 py-0.5 rounded-full bg-surface text-on-surface font-mono text-mono-md tabular-nums"}>
              {"18/12 – 21/12/2026"}
            </span>
          </div>
          <h1 className={"font-headline text-headline-lg-mobile sm:text-headline-md text-on-primary"}>
            {"Đà Lạt 4N3Đ cùng hội bạn"}
          </h1>
        </div>
        <div className={"flex items-center gap-2"}>
          <div className={"flex -space-x-2"}>
            <img src={"https://lh3.googleusercontent.com/aida/ALJJyrD4NLQHt559AeNUSxi78X2x-Nhz9_bmIBgGvjxLmt8dE5RxJChnaluPfkD5U3n8b4lDgUCmu6itJPdlo-FfOBZTzxfNqCkkbbxibibDs2oWw0wM2Qc3ulk16hgmgbvuBRiKd639Pm_0KQPnIRKarJkE5XFi-sSNbrh63O1Kzvao2qX0AjeJ5iau1MBHUA38kTFL7Tfs3bmOTMqHqxfXmC8bW1ep00SUHP4CtDWs3mP0TWN946k"} alt={"Minh Anh"} className={"w-9 h-9 rounded-full border-2 border-surface object-cover"} loading={"lazy"} decoding={"async"} />
            <span className={"w-9 h-9 rounded-full border-2 border-surface bg-secondary text-on-secondary font-label text-label-md flex items-center justify-center"}>
              {"TH"}
            </span>
            <span className={"w-9 h-9 rounded-full border-2 border-surface bg-accent-container text-on-accent-container font-label text-label-md flex items-center justify-center"}>
              {"KL"}
            </span>
            <span className={"w-9 h-9 rounded-full border-2 border-surface bg-surface text-on-surface font-label text-label-md flex items-center justify-center"}>
              {"ĐQ"}
            </span>
          </div>
          <span className={"font-label text-label-md text-on-primary"}>
            {"4 thành viên"}
          </span>
        </div>
      </div>
    </section>
    <nav aria-label={"Điều hướng trong chuyến đi"} className={"flex items-center gap-2 overflow-x-auto pb-1 border-b border-border"}>
      <Link href={"/trips/overview"} aria-current={"page"} className={"px-3.5 py-2 rounded-md bg-secondary text-on-secondary font-label text-label-lg shrink-0"}>
        {"Tổng quan"}
      </Link>
      <Link href={"/itinerary"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Lịch trình"}
      </Link>
      <Link href={"/screens/trip-10"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Địa điểm đã lưu"}
      </Link>
      <Link href={"/screens/stay-07"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Chỗ ở"}
      </Link>
      <Link href={"/budget"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Ngân sách"}
      </Link>
      <Link href={"/checklist"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Chuẩn bị"}
      </Link>
      <Link href={"/screens/trip-13"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Tài liệu"}
      </Link>
      <Link href={"/screens/trip-14"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Cài đặt"}
      </Link>
    </nav>
    <section className={"grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md"}>
      <div className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-md text-on-surface-muted"}>
          {"Hoạt động đã lên lịch"}
        </span>
        <span className={"font-headline text-headline-sm text-on-surface tabular-nums"}>
          {"14 / 16 điểm"}
        </span>
        <span className={"font-body text-body-md text-primary"}>
          {"4 ngày 3 đêm"}
        </span>
      </div>
      <div className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-md text-on-surface-muted"}>
          {"Ngân sách đã chi"}
        </span>
        <span className={"font-mono text-headline-sm text-on-surface tabular-nums"}>
          {"6.450.000₫"}
        </span>
        <span className={"font-body text-body-md text-on-surface-muted tabular-nums"}>
          {"Trên tổng 18.000.000₫"}
        </span>
      </div>
      <div className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-md text-on-surface-muted"}>
          {"Chỗ ở đã ghim"}
        </span>
        <span className={"font-headline text-headline-sm text-on-surface"}>
          {"LengKeng Homestay"}
        </span>
        <span className={"font-body text-body-md text-on-surface-muted"}>
          {"Phường 3 • 3 đêm"}
        </span>
      </div>
      <div className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-md text-on-surface-muted"}>
          {"Danh sách chuẩn bị"}
        </span>
        <span className={"font-headline text-headline-sm text-on-surface tabular-nums"}>
          {"14 / 20 mục"}
        </span>
        <span className={"font-body text-body-md text-primary"}>
          {"Hoàn thành 70%"}
        </span>
      </div>
    </section>
    <section className={"grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg"}>
      <div className={"xl:col-span-7 bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
        <div className={"flex items-center justify-between"}>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            {"Lịch trình Ngày 1 (18/12)"}
          </h2>
          <Link href={"/itinerary"} className={"font-label text-label-lg text-primary hover:text-primary-hover"}>
            {"Xem toàn bộ"}
          </Link>
        </div>
        <div className={"flex flex-col gap-gutter-sm"}>
          <div className={"p-3.5 rounded-lg bg-background border border-border flex items-center justify-between gap-3"}>
            <div className={"flex items-center gap-3 min-w-0"}>
              <span className={"font-mono text-mono-md text-primary tabular-nums shrink-0"}>
                {"05:45"}
              </span>
              <span className={"font-label text-label-lg text-on-surface truncate"}>
                {"Săn mây Đồi chè Cầu Đất"}
              </span>
            </div>
            <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-md shrink-0"}>
              {"Tham quan"}
            </span>
          </div>
          <div className={"p-3.5 rounded-lg bg-background border border-border flex items-center justify-between gap-3"}>
            <div className={"flex items-center gap-3 min-w-0"}>
              <span className={"font-mono text-mono-md text-primary tabular-nums shrink-0"}>
                {"11:30"}
              </span>
              <span className={"font-label text-label-lg text-on-surface truncate"}>
                {"Lẩu gà lá é Tao Ngộ (Đường 3/4)"}
              </span>
            </div>
            <span className={"px-2.5 py-0.5 rounded-full bg-accent-container text-on-accent-container font-label text-label-md shrink-0"}>
              {"Ăn uống"}
            </span>
          </div>
          <div className={"p-3.5 rounded-lg bg-background border border-border flex items-center justify-between gap-3"}>
            <div className={"flex items-center gap-3 min-w-0"}>
              <span className={"font-mono text-mono-md text-primary tabular-nums shrink-0"}>
                {"14:30"}
              </span>
              <span className={"font-label text-label-lg text-on-surface truncate"}>
                {"Tiệm Cà Phê Túi Mơ To"}
              </span>
            </div>
            <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-md shrink-0"}>
              {"Cà phê"}
            </span>
          </div>
        </div>
      </div>
      <div className={"xl:col-span-5 bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
        <div className={"flex items-center justify-between"}>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            {"Việc cần hoàn tất"}
          </h2>
          <Link href={"/checklist"} className={"font-label text-label-lg text-primary hover:text-primary-hover"}>
            {"Mở checklist"}
          </Link>
        </div>
        <div className={"flex flex-col gap-2.5"}>
          <label className={"flex items-center gap-3 p-3 rounded-lg bg-background border border-border cursor-pointer"}>
            <input type={"checkbox"} className={"rounded-sm text-primary focus:ring-primary"} defaultChecked={true} />
            <span className={"font-body text-body-md text-on-surface-muted line-through"}>
              {"Đặt vé xe giường nằm Phương Trang (Khứ hồi)"}
            </span>
          </label>
          <label className={"flex items-center gap-3 p-3 rounded-lg bg-background border border-border cursor-pointer"}>
            <input type={"checkbox"} className={"rounded-sm text-primary focus:ring-primary"} />
            <span className={"font-body text-body-md text-on-surface"}>
              {"Xác nhận giờ nhận phòng sớm tại LengKeng"}
            </span>
          </label>
          <label className={"flex items-center gap-3 p-3 rounded-lg bg-background border border-border cursor-pointer"}>
            <input type={"checkbox"} className={"rounded-sm text-primary focus:ring-primary"} />
            <span className={"font-body text-body-md text-on-surface"}>
              {"Chuẩn bị áo giữ nhiệt & găng tay (đêm 12°C)"}
            </span>
          </label>
        </div>
      </div>
    </section>
  </main>
</div>

    </div>
  );
}
