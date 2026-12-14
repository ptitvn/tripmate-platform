import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"01"}>





<main className={"flex-1"}>
  <section className={"relative bg-on-background overflow-hidden"}>
    <img src={"https://lh3.googleusercontent.com/aida/ALJJyrClXwE8btIa0jFQ5AXMyu12cFhzCB2FUkcJwLTcVUh6o487KCpSfB5h5zg8CIjbpqQc5_cxfbdzO98LDS02U_KtlFGDKBF8SAfvGRJledW0gYkr4qrBbz2T2GfQ5IKe0JxzliH13ZabrctkK_tpnIpJ8WTi0CHfJtMcVjQKfiSTadGLws6tuxYn16IDUQU2NcO4yA-fcjjKeADA4wVzkccUDXgR5C9UYfY6JN8YNU2rHtCPqZ28jRsKB_iK-c35Ew"} alt={"Cảnh quan núi đá vôi và dòng sông xanh ngọc tại Ninh Bình lúc bình minh"} className={"absolute inset-0 w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
    <div className={"absolute inset-0 bg-on-background/65"}></div>
    <div className={"relative z-10 max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-16 lg:py-24 flex flex-col gap-gutter-xl"}>
      <div className={"max-w-3xl flex flex-col gap-gutter-md"}>
        <span className={"inline-flex items-center gap-2 self-start px-3.5 py-1.5 rounded-full bg-surface text-on-surface border border-border"}>
          <span className={"material-symbols-outlined text-[16px] text-primary"} aria-hidden={"true"}>
            {"auto_awesome"}
          </span>
          <span className={"font-label text-label-md"} data-design-text-token={"label-md"}>
            {"Lên kế hoạch thông minh – Tận hưởng mọi hành trình"}
          </span>
        </span>
        <h1 className={"font-headline text-display-lg-mobile lg:text-display-lg text-on-primary text-balance"} data-design-text-token={"display-lg"}>
          {"\n            Hành trình của bạn, kế hoạch của chúng tôi.\n          "}
        </h1>
        <p className={"font-body text-body-lg text-on-primary/90 max-w-2xl text-pretty"} data-design-text-token={"body-lg"}>
          {"\n            Nền tảng lập kế hoạch du lịch bằng AI dành cho người Việt. Khám phá điểm đến, đồng bộ bản đồ Google Maps, quản lý ngân sách và chia tiền nhóm bạn chỉ trong một không gian.\n          "}
        </p>
      </div>
      <form className={"bg-surface rounded-xl p-gutter-md shadow-sm border border-border grid grid-cols-1 md:grid-cols-12 gap-gutter-sm items-center"} data-next-route={"/explore"}>
        <div className={"md:col-span-4 md:border-r md:border-border md:pr-gutter-sm"}>
          <label className={"flex flex-col gap-1 px-2 py-1 rounded-md hover:bg-background cursor-text"}>
            <span className={"font-label text-label-md text-on-surface"} data-design-text-token={"label-md"}>
              {"Điểm đến"}
            </span>
            <div className={"flex items-center gap-2"}>
              <span className={"material-symbols-outlined text-[18px] text-primary shrink-0"} aria-hidden={"true"}>
                {"location_on"}
              </span>
              <input type={"text"} placeholder={"Bạn muốn đi đâu? (Đà Lạt, Hà Giang...)"} className={"w-full p-0 border-0 bg-transparent text-on-surface placeholder:text-on-surface-muted font-body text-body-md focus:ring-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"} />
            </div>
          </label>
        </div>
        <div className={"md:col-span-3 md:border-r md:border-border md:pr-gutter-sm"}>
          <label className={"flex flex-col gap-1 px-2 py-1 rounded-md hover:bg-background cursor-text"}>
            <span className={"font-label text-label-md text-on-surface"} data-design-text-token={"label-md"}>
              {"Ngày đi – Ngày về"}
            </span>
            <div className={"flex items-center gap-2"}>
              <span className={"material-symbols-outlined text-[18px] text-primary shrink-0"} aria-hidden={"true"}>
                {"calendar_month"}
              </span>
              <input type={"text"} className={"w-full p-0 border-0 bg-transparent text-on-surface font-body text-body-md tabular-nums focus:ring-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"} defaultValue={"18/12 – 21/12/2026"} />
            </div>
          </label>
        </div>
        <div className={"md:col-span-2 px-2 py-1"}>
          <label className={"flex flex-col gap-1"}>
            <span className={"font-label text-label-md text-on-surface"} data-design-text-token={"label-md"}>
              {"Số người"}
            </span>
            <select className={"w-full p-0 border-0 bg-transparent text-on-surface font-body text-body-md focus:ring-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"}>
              <option>
                {"4 người (Nhóm bạn)"}
              </option>
              <option>
                {"1 người (Solo)"}
              </option>
              <option>
                {"2 người (Cặp đôi)"}
              </option>
              <option>
                {"Gia đình (4–6 người)"}
              </option>
            </select>
          </label>
        </div>
        <div className={"md:col-span-3 flex items-center justify-end gap-2"}>
          <Link href={"/ai-planner"} data-component-id={"button-primary"} data-component-type={"button"} data-component-variant={"primary"} className={"w-full inline-flex items-center justify-center gap-2 px-gutter-md py-3.5 rounded-lg bg-primary text-on-primary hover:bg-primary-hover transition-colors duration-state-change"}>
            <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
              {"auto_awesome"}
            </span>
            <span className={"font-label text-label-lg"} data-design-text-token={"label-lg"}>
              {"Lên kế hoạch ngay"}
            </span>
          </Link>
        </div>
      </form>
      <div className={"flex flex-wrap items-center justify-between gap-gutter-md"}>
        <div className={"flex flex-wrap items-center gap-gutter-sm"}>
          <span className={"font-label text-label-md text-on-primary/90"}>
            {"Gợi ý nhanh:"}
          </span>
          <Link href={"/explore/destination"} className={"px-3 py-1.5 rounded-full bg-surface text-on-surface font-label text-label-md hover:bg-secondary"}>
            {"Đà Lạt 3N2Đ"}
          </Link>
          <Link href={"/explore/destination"} className={"px-3 py-1.5 rounded-full bg-surface text-on-surface font-label text-label-md hover:bg-secondary"}>
            {"Hà Giang Loop"}
          </Link>
          <Link href={"/explore/destination"} className={"px-3 py-1.5 rounded-full bg-surface text-on-surface font-label text-label-md hover:bg-secondary"}>
            {"Phú Quốc"}
          </Link>
          <Link href={"/explore/destination"} className={"px-3 py-1.5 rounded-full bg-surface text-on-surface font-label text-label-md hover:bg-secondary"}>
            {"Hội An – Đà Nẵng"}
          </Link>
        </div>
        <Link href={"/explore"} data-component-id={"button-secondary"} data-component-type={"button"} data-component-variant={"secondary"} className={"inline-flex items-center justify-center gap-2 px-gutter-lg py-2.5 rounded-md bg-secondary text-on-secondary hover:bg-primary-container transition-colors duration-state-change"}>
          <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
            {"travel_explore"}
          </span>
          <span className={"font-label text-label-lg"} data-design-text-token={"label-lg"}>
            {"Khám phá địa điểm"}
          </span>
        </Link>
      </div>
    </div>
  </section>
  <section className={"max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-section"}>
    <div className={"flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-gutter-xl"}>
      <div className={"max-w-2xl flex flex-col gap-gutter-xs"}>
        <span className={"font-label text-label-md text-primary uppercase tracking-wider"}>
          {"Tất cả trong một nền tảng"}
        </span>
        <h2 className={"font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface text-balance"} data-design-text-token={"headline-lg"}>
          {"\n            Mọi công cụ cho chuyến đi hoàn hảo, không cần mở hàng chục tab\n          "}
        </h2>
      </div>
      <Link href={"/login"} className={"inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:text-primary-hover shrink-0"}>
        <span>
          {"Xem thử không gian lập lịch trình"}
        </span>
        <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
          {"arrow_forward"}
        </span>
      </Link>
    </div>
    <div className={"grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg"}>
      <div className={"lg:col-span-7 bg-surface border border-border rounded-xl p-gutter-xl flex flex-col justify-between gap-gutter-lg"}>
        <div className={"flex flex-col gap-gutter-xs"}>
          <div className={"flex items-center gap-2"}>
            <span className={"w-9 h-9 rounded-md bg-secondary text-primary flex items-center justify-center"}>
              <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
                {"auto_awesome"}
              </span>
            </span>
            <h3 className={"font-title text-title-lg text-on-surface"} data-design-text-token={"title-lg"}>
              {"Lịch trình thông minh theo từng buổi"}
            </h3>
          </div>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"\n              TripMate AI tự động sắp xếp điểm tham quan theo cụm khu vực gần nhau, tính thời gian di chuyển và cho phép kéo thả chỉnh sửa linh hoạt.\n            "}
          </p>
        </div>
        <div className={"bg-background border border-border rounded-lg p-gutter-md flex flex-col gap-gutter-sm"}>
          <div className={"flex items-center justify-between pb-2 border-b border-border"}>
            <span className={"font-label text-label-lg text-on-surface"}>
              {"Ngày 1 • Đà Lạt mộng mơ"}
            </span>
            <span className={"px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-md"}>
              {"AI Gợi ý"}
            </span>
          </div>
          <div className={"flex items-center justify-between gap-3 p-2.5 rounded-md bg-surface border border-border"}>
            <div className={"flex items-center gap-3 min-w-0"}>
              <span className={"font-mono text-mono-md text-primary tabular-nums shrink-0"}>
                {"06:00"}
              </span>
              <div className={"min-w-0"}>
                <p className={"font-label text-label-lg text-on-surface truncate"}>
                  {"Săn mây Đồi chè Cầu Đất"}
                </p>
                <p className={"font-body text-body-md text-on-surface-muted"}>
                  {"Buổi sáng • Di chuyển ~35 phút"}
                </p>
              </div>
            </div>
            <span className={"font-mono text-mono-md text-on-surface-muted tabular-nums shrink-0"}>
              {"Miễn phí"}
            </span>
          </div>
          <div className={"flex items-center justify-between gap-3 p-2.5 rounded-md bg-surface border border-border"}>
            <div className={"flex items-center gap-3 min-w-0"}>
              <span className={"font-mono text-mono-md text-primary tabular-nums shrink-0"}>
                {"11:30"}
              </span>
              <div className={"min-w-0"}>
                <p className={"font-label text-label-lg text-on-surface truncate"}>
                  {"Lẩu gà lá é Tao Ngộ & Cà phê Tùng"}
                </p>
                <p className={"font-body text-body-md text-on-surface-muted"}>
                  {"Buổi trưa • Ước tính"}
                </p>
              </div>
            </div>
            <span className={"font-mono text-mono-md text-on-surface-muted tabular-nums shrink-0"}>
              {"~180.000₫"}
            </span>
          </div>
        </div>
      </div>
      <div className={"lg:col-span-5 bg-surface border border-border rounded-xl p-gutter-xl flex flex-col justify-between gap-gutter-lg"}>
        <div className={"flex flex-col gap-gutter-xs"}>
          <div className={"flex items-center gap-2"}>
            <span className={"w-9 h-9 rounded-md bg-secondary text-primary flex items-center justify-center"}>
              <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
                {"receipt_long"}
              </span>
            </span>
            <h3 className={"font-title text-title-lg text-on-surface"} data-design-text-token={"title-lg"}>
              {"Quản lý ngân sách & Chia tiền nhóm"}
            </h3>
          </div>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"\n              Theo dõi chi tiêu theo từng hạng mục, tự động tính toán ai nợ ai và đề xuất giao dịch tất toán tối giản nhất.\n            "}
          </p>
        </div>
        <div className={"bg-background border border-border rounded-lg p-gutter-md flex flex-col gap-gutter-md"}>
          <div className={"flex items-baseline justify-between"}>
            <span className={"font-label text-label-md text-on-surface-muted"}>
              {"Đã chi / Ngân sách"}
            </span>
            <span className={"font-mono text-mono-md text-primary tabular-nums"}>
              {"4.850.000₫ / 8.500.000₫"}
            </span>
          </div>
          <div className={"w-full h-2.5 rounded-full bg-border overflow-hidden"}>
            <div className={"h-full bg-primary rounded-full w-[57%]"}></div>
          </div>
          <div className={"flex items-center justify-between p-2.5 rounded-md bg-surface border border-border"}>
            <div className={"flex items-center gap-2"}>
              <span className={"w-7 h-7 rounded-full bg-secondary text-on-secondary font-label text-label-md flex items-center justify-center"}>
                {"N"}
              </span>
              <span className={"font-body text-body-md text-on-surface"}>
                {"Hoàng Nam cần trả Thảo Vy"}
              </span>
            </div>
            <span className={"font-mono text-mono-md text-accent-text tabular-nums"}>
              {"600.000₫"}
            </span>
          </div>
        </div>
      </div>
    </div>
  </section>
  <section className={"bg-surface border-y border-border py-section"}>
    <div className={"max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg"}>
      <div className={"flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md mb-gutter-xl"}>
        <div className={"flex flex-col gap-gutter-xs"}>
          <h2 className={"font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface"} data-design-text-token={"headline-lg"}>
            {"\n              Điểm đến được yêu thích tại Việt Nam\n            "}
          </h2>
          <p className={"font-body text-body-lg text-on-surface-muted"} data-design-text-token={"body-lg"}>
            {"\n              Kèm chi phí tham khảo trung bình mỗi người và mùa đẹp nhất trong năm.\n            "}
          </p>
        </div>
        <Link href={"/explore"} className={"inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:text-primary-hover shrink-0"} data-design-text-token={"label-lg"}>
          <span>
            {"Khám phá tất cả"}
          </span>
          <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
            {"arrow_forward"}
          </span>
        </Link>
      </div>
      <div className={"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch"}>
        <Link href={"/explore/destination"} data-component-id={"card-interactive"} data-component-type={"card"} data-component-variant={"interactive"} className={"group bg-background border border-border rounded-xl overflow-hidden hover:border-primary transition-colors duration-state-change flex flex-col h-full"}>
          <div className={"aspect-[4/3] overflow-hidden relative"}>
            <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đồi thông và hồ Xuân Hương Đà Lạt"} className={"w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter"} loading={"lazy"} decoding={"async"} />
            <span className={"absolute top-3 left-3 px-3 py-1 rounded-full bg-surface text-on-surface font-label text-label-md"}>
              {"Lâm Đồng"}
            </span>
            <span className={"absolute bottom-3 left-3 px-2.5 py-1 rounded-md bg-on-background/80 text-on-primary font-label text-label-md"}>
              {"Tháng 11 – 3"}
            </span>
          </div>
          <div className={"p-gutter-lg flex flex-col justify-between gap-gutter-sm flex-1"}>
            <div className={"flex flex-col gap-1"}>
              <div className={"flex items-center justify-between gap-2"}>
                <h3 className={"font-title text-title-lg text-on-surface"} data-design-text-token={"title-lg"}>
                  {"Đà Lạt"}
                </h3>
                <span className={"inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent-container text-on-accent-container font-label text-label-md tabular-nums"}>
                  <span className={"material-symbols-outlined text-[14px]"} aria-hidden={"true"}>
                    {"star"}
                  </span>
                  {" 4.9 (1.2k)\n                  "}
                </span>
              </div>
              <p className={"font-body text-body-md text-on-surface-muted"}>
                {"Săn mây Cầu Đất, hồ Xuân Hương và ẩm thực đêm."}
              </p>
            </div>
            <div className={"pt-gutter-sm border-t border-border flex items-center justify-between"}>
              <span className={"font-body text-body-md text-on-surface-muted"}>
                {"Chi phí gợi ý 3N2Đ"}
              </span>
              <span className={"font-mono text-mono-md text-primary tabular-nums"}>
                {"~3.500.000₫"}
              </span>
            </div>
          </div>
        </Link>
        <Link href={"/explore/destination"} data-component-id={"card-interactive"} data-component-type={"card"} data-component-variant={"interactive"} className={"group bg-background border border-border rounded-xl overflow-hidden hover:border-primary transition-colors duration-state-change flex flex-col h-full"}>
          <div className={"aspect-[4/3] overflow-hidden relative"}>
            <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCWeok-rMCmXSFW01UWkz2BjKPxRWRpCPlk2DVPFSeJf1PHh9nHGhbcNUoITWddReyEyffRM6MKRyL1APq4GFOCzbqVUt55LNpg1vYKL45Oq4xTdaXpoFG6OQZDOZ8UcgMBc1haV9FWvQQxDaBB5p9rcInh_c2-2A73kRbBv31duKFZnyaiLrKhfE5uczzTZLmoEdP3mPDHA_lc_5Tb3ahL3ePyy4_QuuznS5YyNM-i06ax11s"} alt={"Bãi biển Mỹ Khê và bán đảo Sơn Trà Đà Nẵng"} className={"w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter"} loading={"lazy"} decoding={"async"} />
            <span className={"absolute top-3 left-3 px-3 py-1 rounded-full bg-surface text-on-surface font-label text-label-md"}>
              {"Miền Trung"}
            </span>
            <span className={"absolute bottom-3 left-3 px-2.5 py-1 rounded-md bg-on-background/80 text-on-primary font-label text-label-md"}>
              {"Tháng 3 – 8"}
            </span>
          </div>
          <div className={"p-gutter-lg flex flex-col justify-between gap-gutter-sm flex-1"}>
            <div className={"flex flex-col gap-1"}>
              <div className={"flex items-center justify-between gap-2"}>
                <h3 className={"font-title text-title-lg text-on-surface"} data-design-text-token={"title-lg"}>
                  {"Đà Nẵng"}
                </h3>
                <span className={"inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent-container text-on-accent-container font-label text-label-md tabular-nums"}>
                  <span className={"material-symbols-outlined text-[14px]"} aria-hidden={"true"}>
                    {"star"}
                  </span>
                  {" 4.8 (980)\n                  "}
                </span>
              </div>
              <p className={"font-body text-body-md text-on-surface-muted"}>
                {"Biển Mỹ Khê, bán đảo Sơn Trà và Cầu Rồng."}
              </p>
            </div>
            <div className={"pt-gutter-sm border-t border-border flex items-center justify-between"}>
              <span className={"font-body text-body-md text-on-surface-muted"}>
                {"Chi phí gợi ý 4N3Đ"}
              </span>
              <span className={"font-mono text-mono-md text-primary tabular-nums"}>
                {"~4.800.000₫"}
              </span>
            </div>
          </div>
        </Link>
        <Link href={"/explore/destination"} data-component-id={"card-interactive"} data-component-type={"card"} data-component-variant={"interactive"} className={"group bg-background border border-border rounded-xl overflow-hidden hover:border-primary transition-colors duration-state-change flex flex-col h-full"}>
          <div className={"aspect-[4/3] overflow-hidden relative"}>
            <img src={"https://lh3.googleusercontent.com/aida/ALJJyrA_fuKEAGyiw5BWY8FhNNvlnoyuJex4nhnQkVhcYLDmqR4YSbj7kQNGXBBeoeGt9MrFxAQx6osnJZxt4ED4Iue0YRatDpYyPdmJer3u3OhPkVTyjQx9NTupPWk46adQurD4qTU_I2_vCGAdNxgy5mHi8T-zHGBS_frcN7j144CxEi1MEjdG6I6BHuAdIGcX8-urLYcXAQFDUWmAkPVYK4GIz6EtABF2Qf4K25sKM5CDvWf1bfkc"} alt={"Đèo Mã Pí Lèng và sông Nho Quế Hà Giang"} className={"w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter"} loading={"lazy"} decoding={"async"} />
            <span className={"absolute top-3 left-3 px-3 py-1 rounded-full bg-surface text-on-surface font-label text-label-md"}>
              {"Đông Bắc"}
            </span>
            <span className={"absolute bottom-3 left-3 px-2.5 py-1 rounded-md bg-on-background/80 text-on-primary font-label text-label-md"}>
              {"Tháng 9 – 11"}
            </span>
          </div>
          <div className={"p-gutter-lg flex flex-col justify-between gap-gutter-sm flex-1"}>
            <div className={"flex flex-col gap-1"}>
              <div className={"flex items-center justify-between gap-2"}>
                <h3 className={"font-title text-title-lg text-on-surface"} data-design-text-token={"title-lg"}>
                  {"Hà Giang"}
                </h3>
                <span className={"inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent-container text-on-accent-container font-label text-label-md tabular-nums"}>
                  <span className={"material-symbols-outlined text-[14px]"} aria-hidden={"true"}>
                    {"star"}
                  </span>
                  {" 4.9 (860)\n                  "}
                </span>
              </div>
              <p className={"font-body text-body-md text-on-surface-muted"}>
                {"Đèo Mã Pí Lèng, sông Nho Quế và cao nguyên đá."}
              </p>
            </div>
            <div className={"pt-gutter-sm border-t border-border flex items-center justify-between"}>
              <span className={"font-body text-body-md text-on-surface-muted"}>
                {"Chi phí gợi ý 4N3Đ"}
              </span>
              <span className={"font-mono text-mono-md text-primary tabular-nums"}>
                {"~4.200.000₫"}
              </span>
            </div>
          </div>
        </Link>
        <Link href={"/explore/destination"} data-component-id={"card-interactive"} data-component-type={"card"} data-component-variant={"interactive"} className={"group bg-background border border-border rounded-xl overflow-hidden hover:border-primary transition-colors duration-state-change flex flex-col h-full"}>
          <div className={"aspect-[4/3] overflow-hidden relative"}>
            <img src={"https://lh3.googleusercontent.com/aida/ALJJyrC6dFO2g00WzzHkDkwv_2LL6d-hEDpk8TAfrWDrzeEq_x82VYo5Cz7DqmffF0E6n_6jgiRvSHyGPwmOBJnAJZNYYNncimGRLCL4nNgjmAKSltGJ1x-a3FsJCCjmYvTu0pmv3TBTIYZ1EBzQ17awXCw5dd2xnHXq4xVrrZ5GjtNx11ZmGqDYXm_7w4W0wRo4o0LZUZ2VF6wGRT3FoaqBMlmwxktdY4DBo-z5qqFGBO_OV6rCrWiX"} alt={"Bãi biển cát trắng và hoàng hôn Phú Quốc"} className={"w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter"} loading={"lazy"} decoding={"async"} />
            <span className={"absolute top-3 left-3 px-3 py-1 rounded-full bg-surface text-on-surface font-label text-label-md"}>
              {"Kiên Giang"}
            </span>
            <span className={"absolute bottom-3 left-3 px-2.5 py-1 rounded-md bg-on-background/80 text-on-primary font-label text-label-md"}>
              {"Tháng 11 – 4"}
            </span>
          </div>
          <div className={"p-gutter-lg flex flex-col justify-between gap-gutter-sm flex-1"}>
            <div className={"flex flex-col gap-1"}>
              <div className={"flex items-center justify-between gap-2"}>
                <h3 className={"font-title text-title-lg text-on-surface"} data-design-text-token={"title-lg"}>
                  {"Phú Quốc"}
                </h3>
                <span className={"inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent-container text-on-accent-container font-label text-label-md tabular-nums"}>
                  <span className={"material-symbols-outlined text-[14px]"} aria-hidden={"true"}>
                    {"star"}
                  </span>
                  {" 4.7 (740)\n                  "}
                </span>
              </div>
              <p className={"font-body text-body-md text-on-surface-muted"}>
                {"Quần đảo An Thới, lặn san hô và hoàng hôn Bãi Trường."}
              </p>
            </div>
            <div className={"pt-gutter-sm border-t border-border flex items-center justify-between"}>
              <span className={"font-body text-body-md text-on-surface-muted"}>
                {"Chi phí gợi ý 3N2Đ"}
              </span>
              <span className={"font-mono text-mono-md text-primary tabular-nums"}>
                {"~5.400.000₫"}
              </span>
            </div>
          </div>
        </Link>
        <Link href={"/explore/destination"} data-component-id={"card-interactive"} data-component-type={"card"} data-component-variant={"interactive"} className={"group bg-background border border-border rounded-xl overflow-hidden hover:border-primary transition-colors duration-state-change flex flex-col h-full"}>
          <div className={"aspect-[4/3] overflow-hidden relative"}>
            <img src={"https://lh3.googleusercontent.com/aida/ALJJyrD2uCg0WLAQS3rKhwcUst-MPIMaGO9x2sw05nxC1-1ZRcBQABo8a4rFlHh3IRZ2IimmoKS1tdulY9lD3BxsiZmS1i-bczD0HIXBh9jL9omk61_yh67Mj_SB8AbZoBpuz8JpQuMiKFv5sqIk1pr0khL4hBlknrBvEz2deP0ITdBg4lFb24X9DIuYBDdW3tu1z1dmFXWw1E3bEHRG37_WlmvKOisESPlBmq6FwXCwLHA3Uco7puAzvg"} alt={"Vịnh biển Nha Trang xanh ngắt"} className={"w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter"} loading={"lazy"} decoding={"async"} />
            <span className={"absolute top-3 left-3 px-3 py-1 rounded-full bg-surface text-on-surface font-label text-label-md"}>
              {"Khánh Hòa"}
            </span>
            <span className={"absolute bottom-3 left-3 px-2.5 py-1 rounded-md bg-on-background/80 text-on-primary font-label text-label-md"}>
              {"Tháng 1 – 8"}
            </span>
          </div>
          <div className={"p-gutter-lg flex flex-col justify-between gap-gutter-sm flex-1"}>
            <div className={"flex flex-col gap-1"}>
              <div className={"flex items-center justify-between gap-2"}>
                <h3 className={"font-title text-title-lg text-on-surface"} data-design-text-token={"title-lg"}>
                  {"Nha Trang"}
                </h3>
                <span className={"inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent-container text-on-accent-container font-label text-label-md tabular-nums"}>
                  <span className={"material-symbols-outlined text-[14px]"} aria-hidden={"true"}>
                    {"star"}
                  </span>
                  {" 4.8 (690)\n                  "}
                </span>
              </div>
              <p className={"font-body text-body-md text-on-surface-muted"}>
                {"Vịnh Hòn Mun, đường biển Trần Phú và hải sản tươi."}
              </p>
            </div>
            <div className={"pt-gutter-sm border-t border-border flex items-center justify-between"}>
              <span className={"font-body text-body-md text-on-surface-muted"}>
                {"Chi phí gợi ý 3N2Đ"}
              </span>
              <span className={"font-mono text-mono-md text-primary tabular-nums"}>
                {"~3.900.000₫"}
              </span>
            </div>
          </div>
        </Link>
        <Link href={"/explore/destination"} data-component-id={"card-interactive"} data-component-type={"card"} data-component-variant={"interactive"} className={"group bg-background border border-border rounded-xl overflow-hidden hover:border-primary transition-colors duration-state-change flex flex-col h-full"}>
          <div className={"aspect-[4/3] overflow-hidden relative"}>
            <img src={"https://lh3.googleusercontent.com/aida/ALJJyrAgWRnRW6e8BzgSc-kjmjT2WwyXhYuPTxjYft95XEXSypntPfPsRcyk8niuw1NGM00LDWlcJfu1QBRuajzyXbVA7Id2yIg06SOjSSChlk4B2b4LmkbSCjX6UcztDMJbVdpmbKPoNWZljOawx56ZzCUEKBwMEk9KXhBTA3MCClN3xHHhaOLjQAs5BmemPujl2Bf6qB3hkr3OLRcbt2QlTKCo-_4IQH7lwOwsa_IS0AakmlhVsg"} alt={"Phố cổ Hội An rực rỡ đèn lồng bên sông Hoài"} className={"w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter"} loading={"lazy"} decoding={"async"} />
            <span className={"absolute top-3 left-3 px-3 py-1 rounded-full bg-surface text-on-surface font-label text-label-md"}>
              {"Quảng Nam"}
            </span>
            <span className={"absolute bottom-3 left-3 px-2.5 py-1 rounded-md bg-on-background/80 text-on-primary font-label text-label-md"}>
              {"Tháng 2 – 5"}
            </span>
          </div>
          <div className={"p-gutter-lg flex flex-col justify-between gap-gutter-sm flex-1"}>
            <div className={"flex flex-col gap-1"}>
              <div className={"flex items-center justify-between gap-2"}>
                <h3 className={"font-title text-title-lg text-on-surface"} data-design-text-token={"title-lg"}>
                  {"Hội An"}
                </h3>
                <span className={"inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent-container text-on-accent-container font-label text-label-md tabular-nums"}>
                  <span className={"material-symbols-outlined text-[14px]"} aria-hidden={"true"}>
                    {"star"}
                  </span>
                  {" 4.9 (1.4k)\n                  "}
                </span>
              </div>
              <p className={"font-body text-body-md text-on-surface-muted"}>
                {"Phố cổ đèn lồng, làng gốm Thanh Hà và cao lầu."}
              </p>
            </div>
            <div className={"pt-gutter-sm border-t border-border flex items-center justify-between"}>
              <span className={"font-body text-body-md text-on-surface-muted"}>
                {"Chi phí gợi ý 3N2Đ"}
              </span>
              <span className={"font-mono text-mono-md text-primary tabular-nums"}>
                {"~3.700.000₫"}
              </span>
            </div>
          </div>
        </Link>
      </div>
    </div>
  </section>
  <section id={"01-community"} className={"max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-section"}>
    <div className={"flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md mb-gutter-xl"}>
      <div className={"flex flex-col gap-gutter-xs"}>
        <h2 className={"font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface"} data-design-text-token={"headline-lg"}>
          {"\n            Lịch trình thực tế từ cộng đồng\n          "}
        </h2>
        <p className={"font-body text-body-lg text-on-surface-muted"} data-design-text-token={"body-lg"}>
          {"\n            Tham khảo tuyến đường, chi phí và sao chép về tài khoản của bạn chỉ với một chạm.\n          "}
        </p>
      </div>
    </div>
    <div className={"grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch"}>
      <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-md"}>
        <div className={"flex flex-col gap-gutter-sm"}>
          <div className={"flex items-center justify-between gap-2"}>
            <span className={"px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-md"}>
              {"3 ngày 2 đêm • Nhóm 4 người"}
            </span>
            <span className={"font-mono text-mono-md text-primary tabular-nums"}>
              {"3.800.000₫"}
            </span>
          </div>
          <h3 className={"font-title text-title-lg text-on-surface"}>
            {"Đà Lạt chill & săn mây Cầu Đất"}
          </h3>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Hồ Xuân Hương → Đồi chè Cầu Đất → Tiệm cà phê Túi Mơ To → Chợ đêm."}
          </p>
        </div>
        <div className={"pt-gutter-md border-t border-border flex items-center justify-between gap-2"}>
          <div className={"flex items-center gap-2"}>
            <img src={"https://lh3.googleusercontent.com/aida/ALJJyrD4NLQHt559AeNUSxi78X2x-Nhz9_bmIBgGvjxLmt8dE5RxJChnaluPfkD5U3n8b4lDgUCmu6itJPdlo-FfOBZTzxfNqCkkbbxibibDs2oWw0wM2Qc3ulk16hgmgbvuBRiKd639Pm_0KQPnIRKarJkE5XFi-sSNbrh63O1Kzvao2qX0AjeJ5iau1MBHUA38kTFL7Tfs3bmOTMqHqxfXmC8bW1ep00SUHP4CtDWs3mP0TWN946k"} alt={"Thảo Vy"} className={"w-7 h-7 rounded-full object-cover"} loading={"lazy"} decoding={"async"} />
            <span className={"font-label text-label-md text-on-surface-muted"}>
              {"Thảo Vy • 248 lượt lưu"}
            </span>
          </div>
          <Link href={"/login"} className={"font-label text-label-lg text-primary hover:text-primary-hover"}>
            {"Sao chép"}
          </Link>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-md"}>
        <div className={"flex flex-col gap-gutter-sm"}>
          <div className={"flex items-center justify-between gap-2"}>
            <span className={"px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-md"}>
              {"4 ngày 3 đêm • Cặp đôi"}
            </span>
            <span className={"font-mono text-mono-md text-primary tabular-nums"}>
              {"5.200.000₫"}
            </span>
          </div>
          <h3 className={"font-title text-title-lg text-on-surface"}>
            {"Đà Nẵng – Hội An trọn vẹn"}
          </h3>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Bãi biển Mỹ Khê → Bán đảo Sơn Trà → Ngũ Hành Sơn → Phố cổ Hội An."}
          </p>
        </div>
        <div className={"pt-gutter-md border-t border-border flex items-center justify-between gap-2"}>
          <div className={"flex items-center gap-2"}>
            <span className={"w-7 h-7 rounded-full bg-secondary text-on-secondary font-label text-label-md flex items-center justify-center"}>
              {"HN"}
            </span>
            <span className={"font-label text-label-md text-on-surface-muted"}>
              {"Hoàng Nam • 412 lượt lưu"}
            </span>
          </div>
          <Link href={"/login"} className={"font-label text-label-lg text-primary hover:text-primary-hover"}>
            {"Sao chép"}
          </Link>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-md"}>
        <div className={"flex flex-col gap-gutter-sm"}>
          <div className={"flex items-center justify-between gap-2"}>
            <span className={"px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-md"}>
              {"4 ngày 3 đêm • Tự túc"}
            </span>
            <span className={"font-mono text-mono-md text-primary tabular-nums"}>
              {"4.400.000₫"}
            </span>
          </div>
          <h3 className={"font-title text-title-lg text-on-surface"}>
            {"Hà Giang Loop tiết kiệm cho sinh viên"}
          </h3>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Quản Bạ → Yên Minh → Phố cổ Đồng Văn → Đèo Mã Pí Lèng → Sông Nho Quế."}
          </p>
        </div>
        <div className={"pt-gutter-md border-t border-border flex items-center justify-between gap-2"}>
          <div className={"flex items-center gap-2"}>
            <span className={"w-7 h-7 rounded-full bg-secondary text-on-secondary font-label text-label-md flex items-center justify-center"}>
              {"QB"}
            </span>
            <span className={"font-label text-label-md text-on-surface-muted"}>
              {"Quốc Bảo • 530 lượt lưu"}
            </span>
          </div>
          <Link href={"/login"} className={"font-label text-label-lg text-primary hover:text-primary-hover"}>
            {"Sao chép"}
          </Link>
        </div>
      </article>
    </div>
  </section>
  <section id={"01-pricing"} className={"bg-surface border-t border-border py-section"}>
    <div className={"max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg"}>
      <div className={"text-center max-w-2xl mx-auto mb-gutter-xl flex flex-col gap-gutter-sm"}>
        <h2 className={"font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface"} data-design-text-token={"headline-lg"}>
          {"\n            Bảng giá minh bạch cho mọi hành trình\n          "}
        </h2>
        <p className={"font-body text-body-lg text-on-surface-muted"} data-design-text-token={"body-lg"}>
          {"\n            Bắt đầu miễn phí, hoặc chọn Trip Pass theo từng chuyến đi. (Mức giá đề xuất minh họa cho sản phẩm)\n          "}
        </p>
      </div>
      <div className={"grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch"}>
        <div className={"bg-background border border-border rounded-xl p-gutter-xl flex flex-col justify-between gap-gutter-lg"}>
          <div className={"flex flex-col gap-gutter-md"}>
            <h3 className={"font-title text-title-lg text-on-surface"}>
              {"Miễn phí"}
            </h3>
            <span className={"font-headline text-headline-lg text-on-surface tabular-nums"}>
              {"0₫"}
            </span>
            <ul className={"flex flex-col gap-gutter-sm font-body text-body-md text-on-surface-muted"}>
              <li className={"flex items-center gap-2"}>
                <span className={"material-symbols-outlined text-[18px] text-primary"} aria-hidden={"true"}>
                  {"check_circle"}
                </span>
                {" Lập lịch trình thủ công không giới hạn"}
              </li>
              <li className={"flex items-center gap-2"}>
                <span className={"material-symbols-outlined text-[18px] text-primary"} aria-hidden={"true"}>
                  {"check_circle"}
                </span>
                {" Quản lý ngân sách & chia tiền nhóm"}
              </li>
              <li className={"flex items-center gap-2"}>
                <span className={"material-symbols-outlined text-[18px] text-primary"} aria-hidden={"true"}>
                  {"check_circle"}
                </span>
                {" 3 lượt tạo lịch trình AI"}
              </li>
            </ul>
          </div>
          <Link href={"/register"} className={"w-full inline-flex items-center justify-center py-3 rounded-md bg-surface border border-border text-on-surface hover:border-primary font-label text-label-lg"}>
            {"Bắt đầu miễn phí"}
          </Link>
        </div>
        <div className={"bg-surface border-2 border-primary rounded-xl p-gutter-xl flex flex-col justify-between gap-gutter-lg shadow-sm"}>
          <div className={"flex flex-col gap-gutter-md"}>
            <div className={"flex items-center justify-between gap-2"}>
              <h3 className={"font-title text-title-lg text-on-surface"}>
                {"Trip Pass"}
              </h3>
              <span className={"px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-md"}>
                {"Phổ biến"}
              </span>
            </div>
            <div className={"flex items-baseline gap-1"}>
              <span className={"font-headline text-headline-lg text-primary tabular-nums"}>
                {"29.000₫"}
              </span>
              <span className={"font-body text-body-md text-on-surface-muted"}>
                {"/ chuyến"}
              </span>
            </div>
            <ul className={"flex flex-col gap-gutter-sm font-body text-body-md text-on-surface-muted"}>
              <li className={"flex items-center gap-2"}>
                <span className={"material-symbols-outlined text-[18px] text-primary"} aria-hidden={"true"}>
                  {"check_circle"}
                </span>
                {" Thêm 25 lượt AI cho chuyến đi"}
              </li>
              <li className={"flex items-center gap-2"}>
                <span className={"material-symbols-outlined text-[18px] text-primary"} aria-hidden={"true"}>
                  {"check_circle"}
                </span>
                {" Tối ưu lộ trình di chuyển"}
              </li>
              <li className={"flex items-center gap-2"}>
                <span className={"material-symbols-outlined text-[18px] text-primary"} aria-hidden={"true"}>
                  {"check_circle"}
                </span>
                {" Báo cáo chi phí & Xuất PDF"}
              </li>
            </ul>
          </div>
          <Link href={"/pricing"} className={"w-full inline-flex items-center justify-center py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
            {"Chọn Trip Pass"}
          </Link>
        </div>
        <div className={"bg-background border border-border rounded-xl p-gutter-xl flex flex-col justify-between gap-gutter-lg"}>
          <div className={"flex flex-col gap-gutter-md"}>
            <h3 className={"font-title text-title-lg text-on-surface"}>
              {"Premium"}
            </h3>
            <div className={"flex items-baseline gap-1"}>
              <span className={"font-headline text-headline-lg text-on-surface tabular-nums"}>
                {"59.000₫"}
              </span>
              <span className={"font-body text-body-md text-on-surface-muted"}>
                {"/ tháng"}
              </span>
            </div>
            <ul className={"flex flex-col gap-gutter-sm font-body text-body-md text-on-surface-muted"}>
              <li className={"flex items-center gap-2"}>
                <span className={"material-symbols-outlined text-[18px] text-primary"} aria-hidden={"true"}>
                  {"check_circle"}
                </span>
                {" 100 lượt AI mỗi tháng"}
              </li>
              <li className={"flex items-center gap-2"}>
                <span className={"material-symbols-outlined text-[18px] text-primary"} aria-hidden={"true"}>
                  {"check_circle"}
                </span>
                {" Quản lý nhiều chuyến đi song song"}
              </li>
              <li className={"flex items-center gap-2"}>
                <span className={"material-symbols-outlined text-[18px] text-primary"} aria-hidden={"true"}>
                  {"check_circle"}
                </span>
                {" Phân tích chi tiêu nâng cao"}
              </li>
            </ul>
          </div>
          <Link href={"/pricing"} className={"w-full inline-flex items-center justify-center py-3 rounded-md bg-surface border border-border text-on-surface hover:border-primary font-label text-label-lg"}>
            {"Nâng cấp Premium"}
          </Link>
        </div>
      </div>
    </div>
  </section>
  <section className={"max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-section"}>
    <h2 className={"font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface mb-gutter-xl"} data-design-text-token={"headline-lg"}>
      {"\n        Câu hỏi thường gặp\n      "}
    </h2>
    <div className={"grid grid-cols-1 md:grid-cols-2 gap-gutter-lg"}>
      <div className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-xs"}>
        <h3 className={"font-title text-title-md text-on-surface"}>
          {"TripMate AI có trực tiếp bán phòng khách sạn hay vé máy bay không?"}
        </h3>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Không. TripMate AI hỗ trợ bạn tìm kiếm, lưu chỗ ở vào lịch trình và chuyển hướng an toàn sang Booking.com, Agoda hoặc Traveloka để đặt phòng và thanh toán."}
        </p>
      </div>
      <div className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-xs"}>
        <h3 className={"font-title text-title-md text-on-surface"}>
          {"Tôi có thể chỉnh sửa lịch trình do AI tạo ra không?"}
        </h3>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Có. Bạn có thể thay đổi thời gian, thêm điểm mới, xóa hoặc sắp xếp lại thứ tự các hoạt động trước và sau khi lưu vào chuyến đi."}
        </p>
      </div>
    </div>
  </section>
</main>





    </div>
  );
}
