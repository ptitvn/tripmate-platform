import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"col-03"}>



<main className={"flex-1 flex items-center justify-center p-gutter-md lg:p-gutter-xl"}>
  <article className={"w-full max-w-[600px] bg-surface border border-border rounded-xl overflow-hidden shadow-sm"}>
    <div className={"relative h-48 sm:h-56 w-full"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đồi thông và sương sớm tại Đà Lạt"} className={"w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"absolute inset-0 bg-gradient-to-t from-on-surface/80 via-on-surface/30 to-transparent"}></div>
      <div className={"absolute bottom-4 left-5 right-5 flex items-end justify-between gap-3"}>
        <div>
          <span className={"inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface text-on-surface font-label text-label-sm mb-2"}>
            <span className={"material-symbols-outlined text-[14px] text-primary"} aria-hidden={"true"}>
              {"group_add"}
            </span>
            <span>
              {"Lời mời tham gia nhóm"}
            </span>
          </span>
          <h1 className={"font-headline text-headline-md text-surface"}>
            {"Đà Lạt 4N3Đ — Săn mây & Ẩm thực"}
          </h1>
        </div>
      </div>
    </div>
    <div className={"p-gutter-lg flex flex-col gap-gutter-lg"}>
      <div className={"flex items-center gap-3 p-3.5 rounded-lg bg-surface-subtle border border-border"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrD4NLQHt559AeNUSxi78X2x-Nhz9_bmIBgGvjxLmt8dE5RxJChnaluPfkD5U3n8b4lDgUCmu6itJPdlo-FfOBZTzxfNqCkkbbxibibDs2oWw0wM2Qc3ulk16hgmgbvuBRiKd639Pm_0KQPnIRKarJkE5XFi-sSNbrh63O1Kzvao2qX0AjeJ5iau1MBHUA38kTFL7Tfs3bmOTMqHqxfXmC8bW1ep00SUHP4CtDWs3mP0TWN946k"} alt={"Nguyễn Minh Anh"} className={"w-11 h-11 rounded-full object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
        <div className={"min-w-0 flex-1"}>
          <p className={"font-body text-body-md text-on-surface"}>
            <strong className={"font-semibold"}>
              {"Nguyễn Minh Anh"}
            </strong>
            {" đã mời bạn tham gia chuyến đi này với vai trò "}
            <span className={"font-semibold text-primary"}>
              {"Biên tập viên"}
            </span>
            {".\n            "}
          </p>
          <p className={"font-body text-body-md text-on-surface-muted mt-0.5 italic"}>
            {"“Mình đã tạo sẵn khung lịch trình Đà Lạt 4N3Đ, bạn vào xem và bình chọn quán ăn nhé!”"}
          </p>
        </div>
      </div>
      <div className={"grid grid-cols-1 sm:grid-cols-3 gap-3"}>
        <div className={"p-3.5 rounded-lg bg-background border border-border"}>
          <div className={"flex items-center gap-1.5 text-on-surface-muted font-label text-label-sm mb-1"}>
            <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
              {"calendar_today"}
            </span>
            <span>
              {"Thời gian"}
            </span>
          </div>
          <p className={"font-title text-title-md text-on-surface tabular-nums"}>
            {"12/06 – 15/06/2026"}
          </p>
        </div>
        <div className={"p-3.5 rounded-lg bg-background border border-border"}>
          <div className={"flex items-center gap-1.5 text-on-surface-muted font-label text-label-sm mb-1"}>
            <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
              {"groups"}
            </span>
            <span>
              {"Thành viên"}
            </span>
          </div>
          <p className={"font-title text-title-md text-on-surface tabular-nums"}>
            {"4 người đã tham gia"}
          </p>
        </div>
        <div className={"p-3.5 rounded-lg bg-background border border-border"}>
          <div className={"flex items-center gap-1.5 text-on-surface-muted font-label text-label-sm mb-1"}>
            <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
              {"payments"}
            </span>
            <span>
              {"Ngân sách dự kiến"}
            </span>
          </div>
          <p className={"font-mono text-mono-md text-on-surface tabular-nums"}>
            {"4.500.000₫ / người"}
          </p>
        </div>
      </div>
      <div className={"p-3.5 rounded-lg bg-background border border-border"}>
        <p className={"font-label text-label-md text-on-surface mb-2"}>
          {"Với vai trò Biên tập viên, bạn có thể:"}
        </p>
        <ul className={"space-y-1.5 font-body text-body-md text-on-surface-muted"}>
          <li className={"flex items-center gap-2"}>
            <span className={"material-symbols-outlined text-[18px] text-primary"} aria-hidden={"true"}>
              {"check_circle"}
            </span>
            <span>
              {"Thêm hoặc sắp xếp địa điểm trên lịch trình từng ngày"}
            </span>
          </li>
          <li className={"flex items-center gap-2"}>
            <span className={"material-symbols-outlined text-[18px] text-primary"} aria-hidden={"true"}>
              {"check_circle"}
            </span>
            <span>
              {"Bình chọn địa điểm ăn uống, lưu trú và ghi chép chi tiêu nhóm"}
            </span>
          </li>
        </ul>
      </div>
      <div className={"flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-1"}>
        <Link href={"/dashboard"} className={"inline-flex items-center justify-center px-5 py-2.5 rounded-md border border-border bg-surface text-on-surface hover:bg-background font-label text-label-lg"}>
          {"\n            Từ chối lời mời\n          "}
        </Link>
        <Link href={"/trips/overview"} className={"inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
          <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
            {"check"}
          </span>
          <span>
            {"Chấp nhận tham gia"}
          </span>
        </Link>
      </div>
    </div>
  </article>
</main>

    </div>
  );
}
