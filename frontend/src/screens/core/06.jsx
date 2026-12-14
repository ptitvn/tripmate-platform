import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"06"}>
<main className={"flex-1 max-w-[1280px] w-full mx-auto px-gutter-md lg:px-gutter-lg py-gutter-lg flex flex-col gap-gutter-xl"}>
  <div className={"flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"}>
    <nav aria-label={"Breadcrumb"} className={"flex items-center gap-2 font-body text-body-md text-on-surface-muted"}>
      <Link href={"/explore"} className={"hover:text-on-surface"}>
        {"Khám phá"}
      </Link>
      <span aria-hidden={"true"}>
        {"/"}
      </span>
      <Link href={"/explore"} className={"hover:text-on-surface"}>
        {"Lâm Đồng"}
      </Link>
      <span aria-hidden={"true"}>
        {"/"}
      </span>
      <span className={"text-on-surface font-label text-label-lg"}>
        {"Đồi chè Cầu Đất"}
      </span>
    </nav>
    <button type={"button"} className={"inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-md bg-surface border border-border text-on-surface hover:border-primary font-label text-label-lg self-start"} data-demo-action={"placeholder"}>
      <span className={"material-symbols-outlined text-[18px] text-primary"} aria-hidden={"true"}>
        {"favorite"}
      </span>
      <span>
        {"Lưu vào yêu thích"}
      </span>
    </button>
  </div>
  <section className={"grid grid-cols-1 md:grid-cols-12 gap-gutter-sm rounded-xl overflow-hidden"}>
    <div className={"md:col-span-6 h-72 md:h-96 bg-secondary"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Toàn cảnh đồi chè Cầu Đất Đà Lạt lúc bình minh"} className={"w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
    </div>
    <div className={"md:col-span-6 grid grid-cols-2 gap-gutter-sm"}>
      <div className={"h-36 md:h-[188px] bg-secondary"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrClXwE8btIa0jFQ5AXMyu12cFhzCB2FUkcJwLTcVUh6o487KCpSfB5h5zg8CIjbpqQc5_cxfbdzO98LDS02U_KtlFGDKBF8SAfvGRJledW0gYkr4qrBbz2T2GfQ5IKe0JxzliH13ZabrctkK_tpnIpJ8WTi0CHfJtMcVjQKfiSTadGLws6tuxYn16IDUQU2NcO4yA-fcjjKeADA4wVzkccUDXgR5C9UYfY6JN8YNU2rHtCPqZ28jRsKB_iK-c35Ew"} alt={"Thung lũng sương mù buổi sáng"} className={"w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
      </div>
      <div className={"h-36 md:h-[188px] bg-secondary"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrA_fuKEAGyiw5BWY8FhNNvlnoyuJex4nhnQkVhcYLDmqR4YSbj7kQNGXBBeoeGt9MrFxAQx6osnJZxt4ED4Iue0YRatDpYyPdmJer3u3OhPkVTyjQx9NTupPWk46adQurD4qTU_I2_vCGAdNxgy5mHi8T-zHGBS_frcN7j144CxEi1MEjdG6I6BHuAdIGcX8-urLYcXAQFDUWmAkPVYK4GIz6EtABF2Qf4K25sKM5CDvWf1bfkc"} alt={"Cao nguyên xanh mát"} className={"w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
      </div>
      <div className={"h-36 md:h-[188px] bg-secondary"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrAgWRnRW6e8BzgSc-kjmjT2WwyXhYuPTxjYft95XEXSypntPfPsRcyk8niuw1NGM00LDWlcJfu1QBRuajzyXbVA7Id2yIg06SOjSSChlk4B2b4LmkbSCjX6UcztDMJbVdpmbKPoNWZljOawx56ZzCUEKBwMEk9KXhBTA3MCClN3xHHhaOLjQAs5BmemPujl2Bf6qB3hkr3OLRcbt2QlTKCo-_4IQH7lwOwsa_IS0AakmlhVsg"} alt={"Không gian văn hóa bản địa"} className={"w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
      </div>
      <div className={"h-36 md:h-[188px] bg-secondary relative"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCWeok-rMCmXSFW01UWkz2BjKPxRWRpCPlk2DVPFSeJf1PHh9nHGhbcNUoITWddReyEyffRM6MKRyL1APq4GFOCzbqVUt55LNpg1vYKL45Oq4xTdaXpoFG6OQZDOZ8UcgMBc1haV9FWvQQxDaBB5p9rcInh_c2-2A73kRbBv31duKFZnyaiLrKhfE5uczzTZLmoEdP3mPDHA_lc_5Tb3ahL3ePyy4_QuuznS5YyNM-i06ax11s"} alt={"Cảnh quan thiên nhiên Việt Nam"} className={"w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
        <Link href={"/screens/exp-02"} className={"absolute bottom-3 right-3 px-3 py-1.5 rounded-md bg-surface text-on-surface hover:border-primary font-label text-label-md border border-border shadow-sm"}>
          {"\n            Xem tất cả 12 ảnh\n          "}
        </Link>
      </div>
    </div>
  </section>
  <div className={"grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start"}>
    <div className={"lg:col-span-8 flex flex-col gap-gutter-xl"}>
      <section className={"flex flex-col gap-gutter-sm"}>
        <div className={"flex flex-wrap items-center gap-gutter-sm"}>
          <span className={"px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-md"}>
            {"Thiên nhiên & Săn mây"}
          </span>
          <span className={"inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-accent-container text-on-accent-container font-label text-label-md tabular-nums"}>
            <span className={"material-symbols-outlined text-[14px]"} aria-hidden={"true"}>
              {"star"}
            </span>
            {" 4.9 (328 đánh giá)\n            "}
          </span>
        </div>
        <h1 className={"font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface"} data-design-text-token={"headline-lg"}>
          {"\n            Đồi chè Cầu Đất — Đà Lạt\n          "}
        </h1>
        <p className={"font-body text-body-md text-on-surface-muted flex items-center gap-1.5"}>
          <span className={"material-symbols-outlined text-[18px] text-primary"} aria-hidden={"true"}>
            {"location_on"}
          </span>
          {"\n            Thôn Cầu Đất, xã Xuân Trường, TP. Đà Lạt, Lâm Đồng\n          "}
        </p>
        <p className={"font-body text-body-lg text-on-surface pt-gutter-sm text-pretty"} data-design-text-token={"body-lg"}>
          {"\n            Nằm ở độ cao khoảng 1.650m so với mực nước biển, Đồi chè Cầu Đất nổi tiếng với những luống chè xanh mướt trải dài, thảm mây bồng bềnh lúc bình minh và không khí trong lành đặc trưng của cao nguyên Lâm Viên.\n          "}
        </p>
      </section>
      <section className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
        <div className={"flex flex-wrap items-center justify-between gap-2"}>
          <h2 className={"font-headline text-headline-sm text-on-surface"}>
            {"Thông tin tham quan"}
          </h2>
          <span className={"px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-md"}>
            {"\n              Thông tin tham khảo • Cần kiểm tra lại\n            "}
          </span>
        </div>
        <div className={"grid grid-cols-1 sm:grid-cols-3 gap-gutter-md"}>
          <div className={"p-gutter-md rounded-lg bg-background border border-border flex flex-col gap-1"}>
            <span className={"font-label text-label-md text-on-surface-muted"}>
              {"Giờ mở cửa (ước tính)"}
            </span>
            <span className={"font-title text-title-md text-on-surface tabular-nums"}>
              {"05:30 – 17:30"}
            </span>
          </div>
          <div className={"p-gutter-md rounded-lg bg-background border border-border flex flex-col gap-1"}>
            <span className={"font-label text-label-md text-on-surface-muted"}>
              {"Giá vé ước tính"}
            </span>
            <span className={"font-title text-title-md text-on-surface"}>
              {"Miễn phí (khu đồi chè)"}
            </span>
          </div>
          <div className={"p-gutter-md rounded-lg bg-background border border-border flex flex-col gap-1"}>
            <span className={"font-label text-label-md text-on-surface-muted"}>
              {"Thời điểm lý tưởng"}
            </span>
            <span className={"font-title text-title-md text-on-surface"}>
              {"Tháng 11 – Tháng 3"}
            </span>
          </div>
        </div>
      </section>
      <section className={"flex flex-col gap-gutter-md"}>
        <h2 className={"font-headline text-headline-sm text-on-surface"}>
          {"Hoạt động gợi ý"}
        </h2>
        <div className={"grid grid-cols-1 sm:grid-cols-2 gap-gutter-md"}>
          <div className={"bg-surface border border-border rounded-lg p-gutter-md flex items-start gap-gutter-sm"}>
            <span className={"w-9 h-9 rounded-md bg-secondary text-primary flex items-center justify-center shrink-0"}>
              <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
                {"wb_twilight"}
              </span>
            </span>
            <div>
              <h3 className={"font-title text-title-md text-on-surface"}>
                {"Săn mây lúc 05:30 – 06:30"}
              </h3>
              <p className={"font-body text-body-md text-on-surface-muted"}>
                {"Khung giờ đẹp nhất để ngắm biển mây và ánh nắng đầu ngày."}
              </p>
            </div>
          </div>
          <div className={"bg-surface border border-border rounded-lg p-gutter-md flex items-start gap-gutter-sm"}>
            <span className={"w-9 h-9 rounded-md bg-secondary text-primary flex items-center justify-center shrink-0"}>
              <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
                {"local_cafe"}
              </span>
            </span>
            <div>
              <h3 className={"font-title text-title-md text-on-surface"}>
                {"Thưởng thức trà & cà phê"}
              </h3>
              <p className={"font-body text-body-md text-on-surface-muted"}>
                {"Trải nghiệm không gian quán cà phê container nhìn ra đồi chè."}
              </p>
            </div>
          </div>
        </div>
      </section>
      <section className={"flex flex-col gap-gutter-md"}>
        <h2 className={"font-headline text-headline-sm text-on-surface"}>
          {"Đánh giá từ cộng đồng"}
        </h2>
        <div className={"bg-surface border border-border rounded-lg p-gutter-lg flex flex-col gap-gutter-sm"}>
          <div className={"flex items-center justify-between gap-2"}>
            <div className={"flex items-center gap-2.5"}>
              <img src={"https://lh3.googleusercontent.com/aida/ALJJyrD4NLQHt559AeNUSxi78X2x-Nhz9_bmIBgGvjxLmt8dE5RxJChnaluPfkD5U3n8b4lDgUCmu6itJPdlo-FfOBZTzxfNqCkkbbxibibDs2oWw0wM2Qc3ulk16hgmgbvuBRiKd639Pm_0KQPnIRKarJkE5XFi-sSNbrh63O1Kzvao2qX0AjeJ5iau1MBHUA38kTFL7Tfs3bmOTMqHqxfXmC8bW1ep00SUHP4CtDWs3mP0TWN946k"} alt={"Minh Anh"} className={"w-9 h-9 rounded-full object-cover"} loading={"lazy"} decoding={"async"} />
              <div>
                <p className={"font-label text-label-lg text-on-surface"}>
                  {"Minh Anh"}
                </p>
                <p className={"font-body text-body-md text-on-surface-muted"}>
                  {"Đi cùng nhóm bạn • Tháng 11/2026"}
                </p>
              </div>
            </div>
            <span className={"inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent-container text-on-accent-container font-label text-label-md"}>
              {"5.0"}
            </span>
          </div>
          <p className={"font-body text-body-md text-on-surface"}>
            {"Đường đi từ trung tâm Đà Lạt mất khoảng 40 phút xe máy. Nên mang áo ấm vì sáng sớm khá lạnh nhưng cảnh săn mây rất xứng đáng."}
          </p>
        </div>
      </section>
    </div>
    <aside className={"lg:col-span-4 flex flex-col gap-gutter-lg lg:sticky lg:top-24"}>
      <div className={"bg-surface border border-border rounded-xl p-gutter-lg shadow-sm flex flex-col gap-gutter-md"}>
        <div className={"flex items-center justify-between"}>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            {"Thêm vào hành trình"}
          </h2>
          <span className={"font-mono text-mono-md text-primary"}>
            {"2–3 giờ"}
          </span>
        </div>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"\n            Lưu địa điểm này vào chuyến đi có sẵn hoặc để AI tự động sắp xếp lịch trình Đà Lạt quanh khu vực Cầu Đất.\n          "}
        </p>
        <div className={"flex flex-col gap-gutter-sm"}>
          <Link href={"/itinerary"} className={"w-full inline-flex items-center justify-center gap-2 py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
            <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
              {"add_circle"}
            </span>
            <span>
              {"Thêm vào chuyến đi"}
            </span>
          </Link>
          <Link href={"/ai-planner"} className={"w-full inline-flex items-center justify-center gap-2 py-3 rounded-md bg-secondary text-on-secondary hover:bg-primary-container font-label text-label-lg"}>
            <span className={"material-symbols-outlined text-[18px] text-primary"} aria-hidden={"true"}>
              {"auto_awesome"}
            </span>
            <span>
              {"Tạo chuyến đi bằng AI"}
            </span>
          </Link>
        </div>
      </div>
      <div className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Vị trí trên Google Maps"}
        </h2>
        <div className={"h-44 rounded-lg bg-secondary border border-border flex flex-col items-center justify-center gap-2 text-on-secondary p-4 text-center"}>
          <span className={"material-symbols-outlined text-[32px] text-primary"} aria-hidden={"true"}>
            {"map"}
          </span>
          <p className={"font-label text-label-lg"}>
            {"11.8742° N, 108.5678° E"}
          </p>
          <p className={"font-body text-body-md text-on-secondary"}>
            {"Cách trung tâm Đà Lạt ~23 km"}
          </p>
        </div>
        <Link href={"/map"} className={"w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-md bg-surface border border-border text-on-surface hover:border-primary font-label text-label-lg"}>
          <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
            {"directions"}
          </span>
          <span>
            {"Mở trên bản đồ du lịch"}
          </span>
        </Link>
      </div>
    </aside>
  </div>
</main>
</div>
  );
}
