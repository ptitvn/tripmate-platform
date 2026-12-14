import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"07"}>







<main className={"flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-[720px]"}>
  <aside className={"lg:col-span-5 xl:col-span-4 bg-surface border-r border-border p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-md"}>
    <div className={"flex flex-col gap-gutter-sm"}>
      <h1 className={"font-headline text-headline-sm text-on-surface"}>
        {"Bản đồ du lịch Đà Lạt"}
      </h1>
      <div className={"relative flex items-center"}>
        <span className={"material-symbols-outlined text-[20px] text-on-surface-muted absolute left-3 pointer-events-none"} aria-hidden={"true"}>
          {"search"}
        </span>
        <input type={"search"} placeholder={"Tìm địa điểm, quán ăn, homestay..."} className={"w-full pl-10 pr-gutter-md py-2.5 rounded-md bg-background border border-border text-on-surface placeholder:text-on-surface-muted font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Đồi chè Cầu Đất, Đà Lạt"} />
      </div>
      <div className={"flex flex-wrap items-center gap-1.5"}>
        <button type={"button"} className={"px-3 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Tất cả"}
        </button>
        <button type={"button"} className={"px-3 py-1.5 rounded-full bg-background border border-border text-on-surface hover:border-primary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Tham quan"}
        </button>
        <button type={"button"} className={"px-3 py-1.5 rounded-full bg-background border border-border text-on-surface hover:border-primary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Nhà hàng & Cà phê"}
        </button>
        <button type={"button"} className={"px-3 py-1.5 rounded-full bg-background border border-border text-on-surface hover:border-primary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Chỗ ở"}
        </button>
      </div>
    </div>
    <div className={"flex flex-col gap-gutter-sm"}>
      <article className={"p-gutter-md rounded-xl border-2 border-primary bg-secondary/40 flex flex-col gap-2"}>
        <div className={"flex items-start justify-between gap-2"}>
          <div className={"flex items-center gap-3"}>
            <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đồi chè Cầu Đất"} className={"w-16 h-16 rounded-md object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
            <div>
              <span className={"font-label text-label-md text-primary"}>
                {"1 • Điểm tham quan"}
              </span>
              <h2 className={"font-title text-title-md text-on-surface"}>
                {"Đồi chè Cầu Đất"}
              </h2>
              <p className={"font-body text-body-md text-on-surface-muted"}>
                {"4.9 ★ (328) • Mở 05:30 – 17:30"}
              </p>
            </div>
          </div>
        </div>
        <div className={"flex items-center justify-between pt-2 border-t border-border"}>
          <Link href={"/explore/destination"} className={"font-label text-label-md text-on-surface hover:text-primary"}>
            {"Chi tiết"}
          </Link>
          <Link href={"/itinerary"} className={"px-3 py-1.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"}>
            {"+ Thêm vào lịch trình"}
          </Link>
        </div>
      </article>
      <article className={"p-gutter-md rounded-xl border border-border bg-background hover:border-primary flex flex-col gap-2"}>
        <div className={"flex items-start justify-between gap-2"}>
          <div className={"flex items-center gap-3"}>
            <span className={"w-16 h-16 rounded-md bg-secondary text-primary flex items-center justify-center shrink-0"}>
              <span className={"material-symbols-outlined text-[24px]"} aria-hidden={"true"}>
                {"local_cafe"}
              </span>
            </span>
            <div>
              <span className={"font-label text-label-md text-on-surface-muted"}>
                {"2 • Cà phê & Ngắm cảnh"}
              </span>
              <h2 className={"font-title text-title-md text-on-surface"}>
                {"Tiệm Cà Phê Túi Mơ To"}
              </h2>
              <p className={"font-body text-body-md text-on-surface-muted"}>
                {"4.7 ★ (1.1k) • Cách 14 km"}
              </p>
            </div>
          </div>
        </div>
        <div className={"flex items-center justify-between pt-2 border-t border-border"}>
          <Link href={"/explore/destination"} className={"font-label text-label-md text-on-surface hover:text-primary"}>
            {"Chi tiết"}
          </Link>
          <Link href={"/itinerary"} className={"px-3 py-1.5 rounded-md bg-secondary text-on-secondary hover:bg-primary-container font-label text-label-md"}>
            {"+ Thêm vào lịch trình"}
          </Link>
        </div>
      </article>
      <article className={"p-gutter-md rounded-xl border border-border bg-background hover:border-primary flex flex-col gap-2"}>
        <div className={"flex items-start justify-between gap-2"}>
          <div className={"flex items-center gap-3"}>
            <span className={"w-16 h-16 rounded-md bg-secondary text-primary flex items-center justify-center shrink-0"}>
              <span className={"material-symbols-outlined text-[24px]"} aria-hidden={"true"}>
                {"hotel"}
              </span>
            </span>
            <div>
              <span className={"font-label text-label-md text-on-surface-muted"}>
                {"3 • Chỗ ở lân cận"}
              </span>
              <h2 className={"font-title text-title-md text-on-surface"}>
                {"Homestay Rừng Thông"}
              </h2>
              <p className={"font-body text-body-md text-on-surface-muted"}>
                {"Xem giá trên Booking.com / Agoda"}
              </p>
            </div>
          </div>
        </div>
        <div className={"flex items-center justify-between pt-2 border-t border-border"}>
          <Link href={"/stays"} className={"font-label text-label-md text-on-surface hover:text-primary"}>
            {"Tìm phòng"}
          </Link>
          <Link href={"/itinerary"} className={"px-3 py-1.5 rounded-md bg-secondary text-on-secondary hover:bg-primary-container font-label text-label-md"}>
            {"+ Thêm vào lịch trình"}
          </Link>
        </div>
      </article>
    </div>
  </aside>
  <section className={"lg:col-span-7 xl:col-span-8 relative bg-secondary overflow-hidden min-h-[600px] flex flex-col justify-between p-gutter-lg"}>
    <svg className={"absolute inset-0 w-full h-full pointer-events-none"} viewBox={"0 0 900 640"} preserveAspectRatio={"xMidYMid slice"} aria-hidden={"true"}>
      <rect width={"900"} height={"640"} fill={"#EDF6F2"}></rect>
      <path d={"M 40 60 Q 160 20 260 110 T 190 250 Q 70 240 40 60 Z"} fill={"#D5EDE3"}></path>
      <path d={"M 560 40 Q 740 10 860 120 L 860 310 Q 710 290 610 210 T 560 40 Z"} fill={"#D5EDE3"}></path>
      <path d={"M 380 420 Q 520 390 640 480 T 540 610 Q 390 590 380 420 Z"} fill={"#DCEFE7"}></path>
      <path d={"M 270 300 C 310 265, 385 275, 415 315 C 435 340, 380 375, 330 365 C 280 355, 250 325, 270 300 Z"} fill={"#BDE0FE"} stroke={"#8ECAE6"} strokeWidth={"1.5"}></path>
      <path d={"M 90 480 C 145 455, 210 490, 195 540 C 180 580, 105 575, 80 535 C 65 510, 70 490, 90 480 Z"} fill={"#BDE0FE"} stroke={"#8ECAE6"} strokeWidth={"1.5"}></path>
      <g stroke={"#FFFFFF"} strokeWidth={"2"} strokeOpacity={"0.85"} fill={"none"}>
        <path d={"M 0 180 L 900 140"}></path>
        <path d={"M 0 360 L 900 410"}></path>
        <path d={"M 220 0 L 260 640"}></path>
        <path d={"M 510 0 L 470 640"}></path>
        <path d={"M 730 0 L 760 640"}></path>
      </g>
      <g stroke={"#FFFFFF"} strokeWidth={"6"} fill={"none"} strokeLinecap={"round"}>
        <path d={"M 40 580 Q 220 460 350 340 T 680 180 L 880 90"}></path>
        <path d={"M 140 80 Q 320 220 440 310 T 790 520"}></path>
      </g>
      <g stroke={"#CBD5E1"} strokeWidth={"1"} fill={"none"}>
        <path d={"M 40 580 Q 220 460 350 340 T 680 180 L 880 90"}></path>
        <path d={"M 140 80 Q 320 220 440 310 T 790 520"}></path>
      </g>
      <path d={"M 185 465 Q 335 375 455 310 T 695 165"} fill={"none"} stroke={"#087F73"} strokeWidth={"4.5"} strokeLinecap={"round"} strokeDasharray={"10 7"}></path>
    </svg>
    <div className={"pointer-events-none absolute inset-0 z-0"}>
      <span className={"absolute top-[46%] left-[34%] px-2 py-0.5 rounded bg-surface font-label text-label-sm text-on-surface border border-border"}>
        {"Hồ Xuân Hương"}
      </span>
      <span className={"absolute top-[22%] left-[12%] font-label text-label-md text-on-secondary"}>
        {"Thung Lũng Vàng"}
      </span>
      <span className={"absolute bottom-[18%] right-[18%] font-label text-label-md text-on-secondary"}>
        {"Đồi Thông Phường 3"}
      </span>
      <span className={"absolute top-[14%] right-[12%] font-label text-label-md text-on-secondary"}>
        {"Xuân Trường"}
      </span>
    </div>
    <div className={"relative z-10 flex flex-wrap items-center justify-between gap-gutter-sm"}>
      <div className={"inline-flex items-center gap-1 p-1 rounded-lg bg-surface border border-border shadow-sm"}>
        <button type={"button"} className={"inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
            {"directions_car"}
          </span>
          <span>
            {"Ô tô • 35 phút"}
          </span>
        </button>
        <button type={"button"} className={"inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
            {"two_wheeler"}
          </span>
          <span>
            {"Xe máy • 40 phút"}
          </span>
        </button>
        <button type={"button"} className={"inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
            {"directions_walk"}
          </span>
          <span>
            {"Đi bộ"}
          </span>
        </button>
      </div>
      <div className={"flex items-center gap-2"}>
        <span className={"px-3 py-1.5 rounded-lg bg-surface border border-border font-mono text-mono-md text-primary shadow-sm tabular-nums"}>
          {"Tuyến 23.4 km"}
        </span>
        <button type={"button"} className={"px-3 py-2 rounded-lg bg-surface border border-border text-on-surface font-label text-label-md shadow-sm hover:border-primary"} data-ui-action={"toggle"} data-ui-target={"07-map-fallback"}>
          {"\n            Kiểm tra trạng thái bản đồ\n          "}
        </button>
      </div>
    </div>
    <div id={"07-map-fallback"} className={"hidden relative z-10 max-w-md mx-auto bg-surface border border-warning rounded-xl p-gutter-lg shadow-sm text-center flex flex-col items-center gap-2"}>
      <span className={"material-symbols-outlined text-[28px] text-accent-text"} aria-hidden={"true"}>
        {"cloud_off"}
      </span>
      <p className={"font-title text-title-md text-on-surface"}>
        {"Không thể tải Google Maps"}
      </p>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Bạn vẫn có thể xem tọa độ, khoảng cách ước tính và thêm địa điểm vào lịch trình."}
      </p>
    </div>
    <div className={"relative z-10 flex-1 flex items-center justify-center"}>
      <div className={"relative w-full max-w-2xl h-72"}>
        <button type={"button"} className={"absolute top-6 right-10 flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-primary text-on-primary shadow-md font-label text-label-md ring-4 ring-primary/20"} data-demo-action={"placeholder"}>
          <span className={"w-5 h-5 rounded-full bg-surface text-primary flex items-center justify-center font-mono text-label-sm"}>
            {"1"}
          </span>
          <span>
            {"Đồi chè Cầu Đất"}
          </span>
          <span className={"font-mono text-label-sm"}>
            {"★ 4.9"}
          </span>
        </button>
        <button type={"button"} className={"absolute top-32 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface text-on-surface border border-border shadow-sm font-label text-label-md hover:border-primary"} data-demo-action={"placeholder"}>
          <span className={"w-5 h-5 rounded-full bg-secondary text-on-secondary flex items-center justify-center font-mono text-label-sm"}>
            {"2"}
          </span>
          <span>
            {"Túi Mơ To"}
          </span>
          <span className={"font-mono text-label-sm text-accent-text"}>
            {"★ 4.7"}
          </span>
        </button>
        <button type={"button"} className={"absolute bottom-6 left-10 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface text-on-surface border border-border shadow-sm font-label text-label-md hover:border-primary"} data-demo-action={"placeholder"}>
          <span className={"w-5 h-5 rounded-full bg-secondary text-on-secondary flex items-center justify-center font-mono text-label-sm"}>
            {"3"}
          </span>
          <span>
            {"Homestay Rừng Thông"}
          </span>
        </button>
        <button type={"button"} className={"hidden sm:flex absolute top-14 left-16 items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface text-on-surface border border-border shadow-sm font-label text-label-md"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[14px] text-accent-text"} aria-hidden={"true"}>
            {"restaurant"}
          </span>
          <span>
            {"Lẩu gà Tao Ngộ"}
          </span>
        </button>
      </div>
    </div>
    <div className={"relative z-10 flex items-end justify-between gap-gutter-md"}>
      <div className={"bg-surface border border-border rounded-xl p-gutter-md shadow-md max-w-lg flex items-center gap-gutter-md"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đồi chè Cầu Đất"} className={"w-24 h-24 rounded-lg object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
        <div className={"flex flex-col gap-1 min-w-0"}>
          <div className={"flex items-center gap-2"}>
            <span className={"px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
              {"Đang chọn"}
            </span>
            <span className={"font-mono text-label-md text-primary tabular-nums"}>
              {"11.8742° N, 108.5678° E"}
            </span>
          </div>
          <h3 className={"font-title text-title-md text-on-surface truncate"}>
            {"Đồi chè Cầu Đất — Đà Lạt"}
          </h3>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Cách trung tâm 23 km • 35 phút đi ô tô • Mở 05:30 – 17:30"}
          </p>
          <div className={"flex items-center gap-3 pt-1"}>
            <Link href={"/explore/destination"} className={"font-label text-label-md text-primary hover:text-primary-hover"}>
              {"Xem chi tiết"}
            </Link>
            <Link href={"/itinerary"} className={"font-label text-label-md text-on-surface hover:text-primary"}>
              {"+ Thêm vào Ngày 1"}
            </Link>
          </div>
        </div>
      </div>
      <div className={"flex flex-col gap-1 bg-surface border border-border rounded-lg p-1 shadow-sm shrink-0"}>
        <button type={"button"} aria-label={"Vị trí hiện tại"} className={"w-9 h-9 rounded-md flex items-center justify-center text-on-surface hover:bg-background"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"my_location"}
          </span>
        </button>
        <button type={"button"} aria-label={"Phóng to"} className={"w-9 h-9 rounded-md flex items-center justify-center text-on-surface hover:bg-background"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"add"}
          </span>
        </button>
        <button type={"button"} aria-label={"Thu nhỏ"} className={"w-9 h-9 rounded-md flex items-center justify-center text-on-surface hover:bg-background"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"remove"}
          </span>
        </button>
      </div>
    </div>
  </section>
</main>

    </div>
  );
}
