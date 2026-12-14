import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"user-01"}>



<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl max-w-[1200px] w-full mx-auto flex flex-col gap-gutter-xl"}>
    <section className={"bg-surface border border-border rounded-xl p-gutter-lg lg:p-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-center"}>
      <div className={"lg:col-span-7 flex flex-col gap-gutter-md"}>
        <span className={"self-start px-3 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-md"}>
          {"Tài khoản mới • Miễn phí 3 lượt AI"}
        </span>
        <h1 className={"font-headline text-headline-lg-mobile lg:text-headline-md text-on-surface text-balance"}>
          {"Chào Minh Anh! Bắt đầu chuyến đi đầu tiên cùng TripMate AI"}
        </h1>
        <p className={"font-body text-body-lg text-on-surface-muted text-pretty"}>
          {"Bạn chưa có chuyến đi nào. Hãy chọn điểm đến yêu thích, tạo lịch trình bằng AI trong 30 giây hoặc tham khảo các hành trình có sẵn từ cộng đồng."}
        </p>
        <div className={"flex flex-wrap items-center gap-gutter-sm pt-1"}>
          <Link href={"/trips/new"} className={"inline-flex items-center gap-2 px-gutter-lg py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
            <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
              {"add"}
            </span>
            <span>
              {"Tạo chuyến đi đầu tiên"}
            </span>
          </Link>
          <Link href={"/ai-planner"} className={"inline-flex items-center gap-2 px-gutter-lg py-3 rounded-md bg-secondary text-on-secondary hover:bg-primary-container font-label text-label-lg"}>
            <span className={"material-symbols-outlined text-[18px] text-primary"} aria-hidden={"true"}>
              {"auto_awesome"}
            </span>
            <span>
              {"Thử AI Travel Planner"}
            </span>
          </Link>
        </div>
      </div>
      <div className={"lg:col-span-5 h-56 lg:h-64 rounded-xl overflow-hidden border border-border"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrClXwE8btIa0jFQ5AXMyu12cFhzCB2FUkcJwLTcVUh6o487KCpSfB5h5zg8CIjbpqQc5_cxfbdzO98LDS02U_KtlFGDKBF8SAfvGRJledW0gYkr4qrBbz2T2GfQ5IKe0JxzliH13ZabrctkK_tpnIpJ8WTi0CHfJtMcVjQKfiSTadGLws6tuxYn16IDUQU2NcO4yA-fcjjKeADA4wVzkccUDXgR5C9UYfY6JN8YNU2rHtCPqZ28jRsKB_iK-c35Ew"} alt={"Khám phá Việt Nam"} className={"w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
      </div>
    </section>
    <section className={"flex flex-col gap-gutter-md"}>
      <h2 className={"font-title text-title-lg text-on-surface"}>
        {"3 bước làm quen nhanh"}
      </h2>
      <div className={"grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch"}>
        <div className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-3 h-full"}>
          <span className={"w-10 h-10 rounded-lg bg-success-container text-on-success-container flex items-center justify-center"}>
            <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
              {"check_circle"}
            </span>
          </span>
          <h3 className={"font-title text-title-md text-on-surface"}>
            {"1. Thiết lập sở thích"}
          </h3>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Bạn đã chọn phong cách Du lịch khám phá & Cà phê săn mây."}
          </p>
        </div>
        <Link href={"/explore"} className={"bg-surface border border-border hover:border-primary rounded-xl p-gutter-lg flex flex-col gap-3 h-full"}>
          <span className={"w-10 h-10 rounded-lg bg-secondary text-primary flex items-center justify-center"}>
            <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
              {"favorite"}
            </span>
          </span>
          <h3 className={"font-title text-title-md text-on-surface"}>
            {"2. Lưu 3 điểm đến yêu thích"}
          </h3>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Khám phá Đà Lạt, Hà Giang, Hội An và lưu những quán ăn ngon."}
          </p>
        </Link>
        <Link href={"/trips/new"} className={"bg-surface border border-border hover:border-primary rounded-xl p-gutter-lg flex flex-col gap-3 h-full"}>
          <span className={"w-10 h-10 rounded-lg bg-secondary text-primary flex items-center justify-center"}>
            <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
              {"group_add"}
            </span>
          </span>
          <h3 className={"font-title text-title-md text-on-surface"}>
            {"3. Tạo chuyến đi & mời bạn"}
          </h3>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Gửi link mời bạn bè để cùng vote lịch trình và chia tiền nhóm."}
          </p>
        </Link>
      </div>
    </section>
    <section className={"flex flex-col gap-gutter-md"}>
      <div className={"flex items-center justify-between"}>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Gợi ý điểm đến cho chuyến đi đầu tiên"}
        </h2>
        <Link href={"/explore"} className={"font-label text-label-lg text-primary hover:text-primary-hover"}>
          {"Xem tất cả"}
        </Link>
      </div>
      <div className={"grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch"}>
        <Link href={"/explore/destination"} className={"bg-surface border border-border hover:border-primary rounded-xl overflow-hidden flex flex-col h-full"}>
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đà Lạt"} className={"w-full h-40 object-cover"} loading={"lazy"} decoding={"async"} />
          <div className={"p-gutter-md flex flex-col gap-1"}>
            <h3 className={"font-title text-title-md text-on-surface"}>
              {"Đà Lạt 4N3Đ"}
            </h3>
            <p className={"font-body text-body-md text-on-surface-muted tabular-nums"}>
              {"Ngân sách gợi ý ~4.500.000₫ / người"}
            </p>
          </div>
        </Link>
        <Link href={"/explore/destination"} className={"bg-surface border border-border hover:border-primary rounded-xl overflow-hidden flex flex-col h-full"}>
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCWeok-rMCmXSFW01UWkz2BjKPxRWRpCPlk2DVPFSeJf1PHh9nHGhbcNUoITWddReyEyffRM6MKRyL1APq4GFOCzbqVUt55LNpg1vYKL45Oq4xTdaXpoFG6OQZDOZ8UcgMBc1haV9FWvQQxDaBB5p9rcInh_c2-2A73kRbBv31duKFZnyaiLrKhfE5uczzTZLmoEdP3mPDHA_lc_5Tb3ahL3ePyy4_QuuznS5YyNM-i06ax11s"} alt={"Đà Nẵng"} className={"w-full h-40 object-cover"} loading={"lazy"} decoding={"async"} />
          <div className={"p-gutter-md flex flex-col gap-1"}>
            <h3 className={"font-title text-title-md text-on-surface"}>
              {"Đà Nẵng – Hội An 3N2Đ"}
            </h3>
            <p className={"font-body text-body-md text-on-surface-muted tabular-nums"}>
              {"Ngân sách gợi ý ~3.800.000₫ / người"}
            </p>
          </div>
        </Link>
        <Link href={"/explore/destination"} className={"bg-surface border border-border hover:border-primary rounded-xl overflow-hidden flex flex-col h-full"}>
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrA_fuKEAGyiw5BWY8FhNNvlnoyuJex4nhnQkVhcYLDmqR4YSbj7kQNGXBBeoeGt9MrFxAQx6osnJZxt4ED4Iue0YRatDpYyPdmJer3u3OhPkVTyjQx9NTupPWk46adQurD4qTU_I2_vCGAdNxgy5mHi8T-zHGBS_frcN7j144CxEi1MEjdG6I6BHuAdIGcX8-urLYcXAQFDUWmAkPVYK4GIz6EtABF2Qf4K25sKM5CDvWf1bfkc"} alt={"Hà Giang"} className={"w-full h-40 object-cover"} loading={"lazy"} decoding={"async"} />
          <div className={"p-gutter-md flex flex-col gap-1"}>
            <h3 className={"font-title text-title-md text-on-surface"}>
              {"Hà Giang Loop 3N2Đ"}
            </h3>
            <p className={"font-body text-body-md text-on-surface-muted tabular-nums"}>
              {"Ngân sách gợi ý ~3.200.000₫ / người"}
            </p>
          </div>
        </Link>
      </div>
    </section>
  </main>
</div>

    </div>
  );
}
