import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"trip-06"}>



<main className={"flex-1 max-w-[720px] w-full mx-auto px-gutter-md py-gutter-xl"}>
  <section className={"bg-surface border border-border rounded-xl p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg"}>
    <div className={"flex flex-col gap-1"}>
      <h1 className={"font-headline text-headline-sm text-on-surface text-balance"}>
        {"Kiểm tra lại thông tin chuyến đi"}
      </h1>
      <p className={"font-body text-body-md text-on-surface-muted text-pretty"}>
        {"Mọi thông tin đều có thể chỉnh sửa sau khi chuyến đi được tạo."}
      </p>
    </div>
    <div className={"rounded-xl border border-border overflow-hidden bg-background"}>
      <div className={"relative h-40"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đà Lạt, Lâm Đồng"} className={"w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
        <div className={"absolute inset-0 bg-gradient-to-t from-on-surface/80 via-on-surface/25 to-transparent"}></div>
        <div className={"absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3"}>
          <div>
            <span className={"inline-block px-2.5 py-0.5 rounded-full bg-surface text-on-surface font-label text-label-md mb-1"}>
              {"Đà Lạt, Lâm Đồng"}
            </span>
            <h2 className={"font-headline text-headline-sm text-on-primary"}>
              {"Đà Lạt 4N3Đ cùng hội bạn"}
            </h2>
          </div>
        </div>
      </div>
      <div className={"p-gutter-md sm:p-gutter-lg grid grid-cols-1 sm:grid-cols-2 gap-gutter-md"}>
        <div className={"flex items-start gap-3"}>
          <span className={"material-symbols-outlined text-[20px] text-primary mt-0.5"} aria-hidden={"true"}>
            {"calendar_today"}
          </span>
          <div>
            <span className={"block font-label text-label-md text-on-surface-muted"}>
              {"Thời gian"}
            </span>
            <span className={"font-label text-label-lg text-on-surface tabular-nums"}>
              {"18/12/2026 – 21/12/2026 (4 ngày)"}
            </span>
          </div>
        </div>
        <div className={"flex items-start gap-3"}>
          <span className={"material-symbols-outlined text-[20px] text-primary mt-0.5"} aria-hidden={"true"}>
            {"group"}
          </span>
          <div>
            <span className={"block font-label text-label-md text-on-surface-muted"}>
              {"Thành viên"}
            </span>
            <span className={"font-label text-label-lg text-on-surface tabular-nums"}>
              {"4 người (Nhóm bạn)"}
            </span>
          </div>
        </div>
        <div className={"flex items-start gap-3"}>
          <span className={"material-symbols-outlined text-[20px] text-primary mt-0.5"} aria-hidden={"true"}>
            {"account_balance_wallet"}
          </span>
          <div>
            <span className={"block font-label text-label-md text-on-surface-muted"}>
              {"Ngân sách dự kiến"}
            </span>
            <span className={"font-mono text-mono-md text-on-surface tabular-nums"}>
              {"18.000.000₫ (Cân bằng)"}
            </span>
          </div>
        </div>
        <div className={"flex items-start gap-3"}>
          <span className={"material-symbols-outlined text-[20px] text-primary mt-0.5"} aria-hidden={"true"}>
            {"cottage"}
          </span>
          <div>
            <span className={"block font-label text-label-md text-on-surface-muted"}>
              {"Chỗ ở ưu tiên"}
            </span>
            <span className={"font-label text-label-lg text-on-surface"}>
              {"Homestay gần trung tâm"}
            </span>
          </div>
        </div>
      </div>
    </div>
    <div className={"p-gutter-md rounded-lg bg-accent-container border border-border flex items-start gap-3"}>
      <span className={"material-symbols-outlined text-[20px] text-on-accent-container shrink-0 mt-0.5"} aria-hidden={"true"}>
        {"auto_awesome"}
      </span>
      <label className={"flex items-start gap-2.5 cursor-pointer flex-1"}>
        <input type={"checkbox"} className={"mt-1 rounded-sm border-border text-primary focus:ring-primary"} defaultChecked={true} />
        <div className={"flex flex-col"}>
          <span className={"font-label text-label-lg text-on-accent-container"}>
            {"Tự động phác thảo lịch trình nháp bằng AI"}
          </span>
          <span className={"font-body text-body-md text-on-accent-container text-pretty"}>
            {"Sử dụng 1 lượt AI (bạn còn 12 lượt). Bạn có thể chỉnh sửa từng điểm trước khi lưu chính thức."}
          </span>
        </div>
      </label>
    </div>
    <div className={"pt-gutter-md border-t border-border flex items-center justify-between gap-3"}>
      <Link href={"/screens/trip-05"} className={"px-gutter-md py-2.5 rounded-md bg-surface border border-border text-on-surface font-label text-label-lg"}>
        {"Quay lại"}
      </Link>
      <Link href={"/screens/trip-07"} className={"inline-flex items-center gap-2 px-gutter-lg py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
        <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
          {"check_circle"}
        </span>
        <span>
          {"Tạo chuyến đi ngay"}
        </span>
      </Link>
    </div>
  </section>
</main>

    </div>
  );
}
