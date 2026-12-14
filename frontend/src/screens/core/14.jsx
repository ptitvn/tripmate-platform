import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"14"}>







<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 grid grid-cols-1 xl:grid-cols-12"}>
    <section className={"xl:col-span-7 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg"}>
      <div className={"flex items-center justify-between gap-gutter-md flex-wrap"}>
        <div role={"tablist"} aria-label={"Chọn ngày"} className={"inline-flex items-center gap-1 p-1 rounded-lg bg-surface border border-border"}>
          <button role={"tab"} aria-selected={"true"} className={"px-3.5 py-1.5 rounded-md bg-primary text-on-primary font-label text-label-md"} type={"button"} data-demo-action={"placeholder"}>
            {"Ngày 1 (18/12)"}
          </button>
          <button role={"tab"} aria-selected={"false"} className={"px-3.5 py-1.5 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md"} type={"button"} data-demo-action={"placeholder"}>
            {"Ngày 2 (19/12)"}
          </button>
          <button role={"tab"} aria-selected={"false"} className={"px-3.5 py-1.5 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md"} type={"button"} data-demo-action={"placeholder"}>
            {"Ngày 3 (20/12)"}
          </button>
          <button role={"tab"} aria-selected={"false"} className={"px-3.5 py-1.5 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md"} type={"button"} data-demo-action={"placeholder"}>
            {"Ngày 4 (21/12)"}
          </button>
        </div>
        <Link href={"/map"} className={"inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"}>
          <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
            {"add"}
          </span>
          <span>
            {"Thêm địa điểm"}
          </span>
        </Link>
      </div>
      <div className={"flex flex-col gap-gutter-sm"}>
        <div className={"flex items-center gap-2"}>
          <span className={"material-symbols-outlined text-[18px] text-accent-text"} aria-hidden={"true"}>
            {"wb_sunny"}
          </span>
          <h2 className={"font-title text-title-md text-on-surface"}>
            {"Buổi sáng"}
          </h2>
        </div>
        <article className={"bg-surface border border-border rounded-xl p-gutter-md flex items-center justify-between gap-gutter-md hover:border-primary"}>
          <div className={"flex items-center gap-gutter-md min-w-0"}>
            <span className={"material-symbols-outlined text-[20px] text-on-surface-muted cursor-grab"} aria-hidden={"true"}>
              {"drag_indicator"}
            </span>
            <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đồi chè Cầu Đất"} className={"w-16 h-16 rounded-lg object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
            <div className={"min-w-0 flex flex-col gap-0.5"}>
              <div className={"flex items-center gap-2"}>
                <span className={"font-mono text-mono-md text-primary tabular-nums"}>
                  {"05:45 – 08:00"}
                </span>
                <span className={"px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-md"}>
                  {"Điểm 1"}
                </span>
              </div>
              <h3 className={"font-title text-title-md text-on-surface truncate"}>
                {"Săn mây Đồi chè Cầu Đất"}
              </h3>
              <p className={"font-body text-body-md text-on-surface-muted"}>
                {"Ước tính: Miễn phí • Di chuyển ~35 phút từ trung tâm"}
              </p>
            </div>
          </div>
          <button type={"button"} aria-label={"Chỉnh sửa hoạt động"} className={"w-9 h-9 rounded-md border border-border flex items-center justify-center text-on-surface-muted hover:text-on-surface shrink-0"} data-demo-action={"placeholder"}>
            <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
              {"more_vert"}
            </span>
          </button>
        </article>
      </div>
      <div className={"flex flex-col gap-gutter-sm"}>
        <div className={"flex items-center gap-2"}>
          <span className={"material-symbols-outlined text-[18px] text-primary"} aria-hidden={"true"}>
            {"light_mode"}
          </span>
          <h2 className={"font-title text-title-md text-on-surface"}>
            {"Buổi chiều"}
          </h2>
        </div>
        <article className={"bg-surface border border-border rounded-xl p-gutter-md flex items-center justify-between gap-gutter-md hover:border-primary"}>
          <div className={"flex items-center gap-gutter-md min-w-0"}>
            <span className={"material-symbols-outlined text-[20px] text-on-surface-muted cursor-grab"} aria-hidden={"true"}>
              {"drag_indicator"}
            </span>
            <span className={"w-16 h-16 rounded-lg bg-secondary text-primary flex items-center justify-center shrink-0"}>
              <span className={"material-symbols-outlined text-[24px]"} aria-hidden={"true"}>
                {"local_cafe"}
              </span>
            </span>
            <div className={"min-w-0 flex flex-col gap-0.5"}>
              <div className={"flex items-center gap-2"}>
                <span className={"font-mono text-mono-md text-primary tabular-nums"}>
                  {"14:30 – 16:30"}
                </span>
                <span className={"px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-md"}>
                  {"Điểm 2"}
                </span>
              </div>
              <h3 className={"font-title text-title-md text-on-surface truncate"}>
                {"Tiệm Cà Phê Túi Mơ To"}
              </h3>
              <p className={"font-body text-body-md text-on-surface-muted tabular-nums"}>
                {"Ước tính: ~90.000₫ / người • Cách điểm trước 14 km"}
              </p>
            </div>
          </div>
          <button type={"button"} aria-label={"Chỉnh sửa hoạt động"} className={"w-9 h-9 rounded-md border border-border flex items-center justify-center text-on-surface-muted hover:text-on-surface shrink-0"} data-demo-action={"placeholder"}>
            <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
              {"more_vert"}
            </span>
          </button>
        </article>
      </div>
      <div className={"flex flex-col gap-gutter-sm"}>
        <div className={"flex items-center gap-2"}>
          <span className={"material-symbols-outlined text-[18px] text-on-surface-muted"} aria-hidden={"true"}>
            {"nights_stay"}
          </span>
          <h2 className={"font-title text-title-md text-on-surface"}>
            {"Buổi tối"}
          </h2>
        </div>
        <article className={"bg-surface border border-border rounded-xl p-gutter-md flex items-center justify-between gap-gutter-md hover:border-primary"}>
          <div className={"flex items-center gap-gutter-md min-w-0"}>
            <span className={"material-symbols-outlined text-[20px] text-on-surface-muted cursor-grab"} aria-hidden={"true"}>
              {"drag_indicator"}
            </span>
            <span className={"w-16 h-16 rounded-lg bg-secondary text-primary flex items-center justify-center shrink-0"}>
              <span className={"material-symbols-outlined text-[24px]"} aria-hidden={"true"}>
                {"restaurant"}
              </span>
            </span>
            <div className={"min-w-0 flex flex-col gap-0.5"}>
              <div className={"flex items-center gap-2"}>
                <span className={"font-mono text-mono-md text-primary tabular-nums"}>
                  {"19:00 – 21:00"}
                </span>
                <span className={"px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-md"}>
                  {"Điểm 3"}
                </span>
              </div>
              <h3 className={"font-title text-title-md text-on-surface truncate"}>
                {"Lẩu gà lá é Tao Ngộ & Chợ đêm Đà Lạt"}
              </h3>
              <p className={"font-body text-body-md text-on-surface-muted tabular-nums"}>
                {"Ước tính: ~200.000₫ / người • Trung tâm thành phố"}
              </p>
            </div>
          </div>
          <button type={"button"} aria-label={"Chỉnh sửa hoạt động"} className={"w-9 h-9 rounded-md border border-border flex items-center justify-center text-on-surface-muted hover:text-on-surface shrink-0"} data-demo-action={"placeholder"}>
            <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
              {"more_vert"}
            </span>
          </button>
        </article>
      </div>
    </section>
    <aside className={"xl:col-span-5 relative bg-secondary border-l border-border p-gutter-lg flex flex-col justify-between min-h-[480px] overflow-hidden"}>
      <svg className={"absolute inset-0 w-full h-full pointer-events-none"} viewBox={"0 0 600 640"} preserveAspectRatio={"xMidYMid slice"} aria-hidden={"true"}>
        <rect width={"600"} height={"640"} fill={"#EDF6F2"}></rect>
        <path d={"M 30 70 Q 140 30 220 120 T 150 260 Q 50 240 30 70 Z"} fill={"#D5EDE3"}></path>
        <path d={"M 340 40 Q 480 20 570 110 L 570 290 Q 440 270 370 190 T 340 40 Z"} fill={"#D5EDE3"}></path>
        <path d={"M 190 320 C 230 285, 310 295, 335 335 C 350 360, 295 395, 245 385 C 195 375, 170 345, 190 320 Z"} fill={"#BDE0FE"} stroke={"#8ECAE6"} strokeWidth={"1.5"}></path>
        <g stroke={"#FFFFFF"} strokeWidth={"2"} fill={"none"}>
          <path d={"M 0 200 L 600 160"}></path>
          <path d={"M 0 400 L 600 440"}></path>
          <path d={"M 180 0 L 210 640"}></path>
          <path d={"M 410 0 L 380 640"}></path>
        </g>
        <path d={"M 130 500 Q 250 390 320 300 T 460 150"} fill={"none"} stroke={"#087F73"} strokeWidth={"4"} strokeLinecap={"round"} strokeDasharray={"9 6"}></path>
      </svg>
      <div className={"relative z-10 bg-surface border border-border rounded-xl p-gutter-md shadow-sm flex items-center justify-between gap-2"}>
        <div>
          <p className={"font-label text-label-lg text-on-surface"}>
            {"Lộ trình Ngày 1 (3 điểm)"}
          </p>
          <p className={"font-body text-body-md text-on-surface-muted tabular-nums"}>
            {"26 km • ~55 phút di chuyển • 14°C – 22°C"}
          </p>
        </div>
        <Link href={"/map"} className={"font-label text-label-md text-primary hover:text-primary-hover shrink-0"}>
          {"Mở rộng"}
        </Link>
      </div>
      <div className={"relative z-10 flex-1 flex items-center justify-center py-8"}>
        <div className={"relative w-full max-w-md h-72"}>
          <div className={"absolute top-6 right-6 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-md shadow-md ring-4 ring-primary/20"}>
            <span className={"w-5 h-5 rounded-full bg-surface text-primary flex items-center justify-center font-mono text-label-sm"}>
              {"1"}
            </span>
            <span>
              {"Đồi chè Cầu Đất"}
            </span>
          </div>
          <div className={"absolute top-32 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface text-on-surface border border-border font-label text-label-md shadow-sm"}>
            <span className={"w-5 h-5 rounded-full bg-secondary text-on-secondary flex items-center justify-center font-mono text-label-sm"}>
              {"2"}
            </span>
            <span>
              {"Tiệm Cà Phê Túi Mơ To"}
            </span>
          </div>
          <div className={"absolute bottom-6 left-8 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface text-on-surface border border-border font-label text-label-md shadow-sm"}>
            <span className={"w-5 h-5 rounded-full bg-secondary text-on-secondary flex items-center justify-center font-mono text-label-sm"}>
              {"3"}
            </span>
            <span>
              {"Chợ đêm Đà Lạt"}
            </span>
          </div>
        </div>
      </div>
      <div className={"relative z-10 bg-surface/95 border border-border rounded-lg px-3 py-2 text-center"}>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"\n            Thời gian di chuyển là ước tính tham khảo theo Google Maps.\n          "}
        </p>
      </div>
    </aside>
  </main>
</div>

    </div>
  );
}
