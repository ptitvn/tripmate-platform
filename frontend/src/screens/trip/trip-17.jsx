
export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"trip-17"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 grid grid-cols-1 xl:grid-cols-12 min-h-[620px]"}>
    <section className={"xl:col-span-4 bg-surface border-r border-border p-gutter-lg flex flex-col gap-gutter-md"}>
      <h1 className={"font-headline text-headline-sm text-on-surface"}>
        {"Tuyến đường Ngày 1 (18/12)"}
      </h1>
      <div className={"flex flex-col gap-gutter-sm"}>
        <div className={"p-3.5 rounded-xl bg-secondary/40 border-2 border-primary flex items-start gap-3"}>
          <span className={"w-7 h-7 rounded-full bg-primary text-on-primary font-mono text-label-md flex items-center justify-center shrink-0"}>
            {"1"}
          </span>
          <div>
            <h2 className={"font-title text-title-md text-on-surface"}>
              {"Đồi chè Cầu Đất"}
            </h2>
            <p className={"font-body text-body-md text-on-surface-muted"}>
              {"05:45 • Xuất phát săn mây"}
            </p>
          </div>
        </div>
        <div className={"pl-6 flex items-center gap-2 text-on-surface-muted font-label text-label-md tabular-nums"}>
          <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
            {"two_wheeler"}
          </span>
          <span>
            {"14 km • ~25 phút"}
          </span>
        </div>
        <div className={"p-3.5 rounded-xl bg-background border border-border flex items-start gap-3"}>
          <span className={"w-7 h-7 rounded-full bg-secondary text-on-secondary font-mono text-label-md flex items-center justify-center shrink-0"}>
            {"2"}
          </span>
          <div>
            <h2 className={"font-title text-title-md text-on-surface"}>
              {"Tiệm Cà Phê Túi Mơ To"}
            </h2>
            <p className={"font-body text-body-md text-on-surface-muted"}>
              {"14:30 • Nghỉ trưa & uống cà phê"}
            </p>
          </div>
        </div>
        <div className={"pl-6 flex items-center gap-2 text-on-surface-muted font-label text-label-md tabular-nums"}>
          <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
            {"two_wheeler"}
          </span>
          <span>
            {"4.8 km • ~12 phút"}
          </span>
        </div>
        <div className={"p-3.5 rounded-xl bg-background border border-border flex items-start gap-3"}>
          <span className={"w-7 h-7 rounded-full bg-secondary text-on-secondary font-mono text-label-md flex items-center justify-center shrink-0"}>
            {"3"}
          </span>
          <div>
            <h2 className={"font-title text-title-md text-on-surface"}>
              {"Lẩu gà Tao Ngộ & Chợ đêm"}
            </h2>
            <p className={"font-body text-body-md text-on-surface-muted"}>
              {"19:00 • Ăn tối trung tâm"}
            </p>
          </div>
        </div>
      </div>
    </section>
    <section className={"xl:col-span-8 relative bg-secondary overflow-hidden min-h-[520px] p-gutter-lg flex flex-col justify-between"}>
      <svg className={"absolute inset-0 w-full h-full pointer-events-none"} viewBox={"0 0 800 600"} preserveAspectRatio={"xMidYMid slice"} aria-hidden={"true"}>
        <rect width={"800"} height={"600"} fill={"#EDF6F2"}></rect>
        <path d={"M 50 70 Q 170 20 260 110 T 180 260 Q 70 240 50 70 Z"} fill={"#D5EDE3"}></path>
        <path d={"M 480 40 Q 670 10 770 110 L 770 300 Q 610 280 530 200 T 480 40 Z"} fill={"#D5EDE3"}></path>
        <path d={"M 240 310 C 280 275, 360 285, 390 325 C 410 350, 355 385, 305 375 C 255 365, 225 335, 240 310 Z"} fill={"#BDE0FE"} stroke={"#8ECAE6"} strokeWidth={"1.5"}></path>
        <g stroke={"#FFFFFF"} strokeWidth={"2"} fill={"none"}>
          <path d={"M 0 180 L 800 140"}></path>
          <path d={"M 0 380 L 800 420"}></path>
          <path d={"M 210 0 L 240 600"}></path>
          <path d={"M 520 0 L 490 600"}></path>
        </g>
        <path d={"M 160 470 Q 310 370 400 290 T 620 140"} fill={"none"} stroke={"#087F73"} strokeWidth={"4.5"} strokeLinecap={"round"} strokeDasharray={"10 7"}></path>
      </svg>
      <div className={"relative z-10 self-end px-3.5 py-2 rounded-lg bg-surface border border-border shadow-sm font-mono text-mono-md text-primary tabular-nums"}>
        {"\n          Tổng tuyến Ngày 1: 26.0 km • ~55 phút\n        "}
      </div>
      <div className={"relative z-10 flex-1 flex items-center justify-center"}>
        <div className={"relative w-full max-w-xl h-72"}>
          <div className={"absolute top-6 right-10 px-3.5 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-md shadow-md"}>
            {"1 • Đồi chè Cầu Đất"}
          </div>
          <div className={"absolute top-32 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-full bg-surface text-on-surface border border-border font-label text-label-md shadow-sm"}>
            {"2 • Túi Mơ To"}
          </div>
          <div className={"absolute bottom-6 left-10 px-3.5 py-1.5 rounded-full bg-surface text-on-surface border border-border font-label text-label-md shadow-sm"}>
            {"3 • Chợ đêm Đà Lạt"}
          </div>
        </div>
      </div>
    </section>
  </main>
</div>

    </div>
  );
}
