import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"mob-01"}>

<header className={"sticky top-0 z-20 h-14 bg-surface border-b border-border px-4 flex items-center justify-between"}>
  <Link href={"/screens/mob-01"} className={"flex items-center gap-2"}>
    <span className={"w-8 h-8 rounded-md bg-primary text-on-primary flex items-center justify-center"}>
      <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
        {"explore"}
      </span>
    </span>
    <span className={"font-headline text-title-md text-on-surface"}>
      {"TripMate AI"}
    </span>
  </Link>
  <div className={"flex items-center gap-2"}>
    <Link href={"/login"} className={"px-3 py-1.5 rounded-md border border-border text-on-surface font-label text-label-sm"}>
      {"Đăng nhập"}
    </Link>
    <button type={"button"} aria-label={"Mở menu điều hướng"} className={"w-10 h-10 rounded-md border border-border flex items-center justify-center text-on-surface"} data-demo-action={"placeholder"}>
      <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
        {"menu"}
      </span>
    </button>
  </div>
</header>

<main className={"flex-1 flex flex-col gap-6 pb-8"}>
  <section className={"relative overflow-hidden bg-on-surface text-on-primary"}>
    <img src={"https://lh3.googleusercontent.com/aida/ALJJyrClXwE8btIa0jFQ5AXMyu12cFhzCB2FUkcJwLTcVUh6o487KCpSfB5h5zg8CIjbpqQc5_cxfbdzO98LDS02U_KtlFGDKBF8SAfvGRJledW0gYkr4qrBbz2T2GfQ5IKe0JxzliH13ZabrctkK_tpnIpJ8WTi0CHfJtMcVjQKfiSTadGLws6tuxYn16IDUQU2NcO4yA-fcjjKeADA4wVzkccUDXgR5C9UYfY6JN8YNU2rHtCPqZ28jRsKB_iK-c35Ew"} alt={"Cảnh quan Việt Nam"} className={"w-full h-56 object-cover opacity-50"} loading={"lazy"} decoding={"async"} />
    <div className={"p-4 flex flex-col gap-3"}>
      <span className={"self-start px-2.5 py-0.5 rounded-full bg-primary text-on-primary font-label text-label-sm"}>
        {"Trợ lý du lịch AI cho người Việt"}
      </span>
      <h1 className={"font-headline text-headline-lg-mobile text-on-primary"}>
        {"Lên lịch trình du lịch thông minh chỉ trong 30 giây"}
      </h1>
      <p className={"font-body text-body-md text-on-primary/85"}>
        {"Tạo lịch trình AI theo ngân sách, xem bản đồ lộ trình và chia tiền nhóm minh bạch."}
      </p>
      <div className={"flex flex-col gap-2.5 pt-1"}>
        <Link href={"/screens/mob-15"} className={"w-full py-3 rounded-md bg-primary text-on-primary text-center font-label text-label-lg"}>
          {"Tạo lịch trình AI miễn phí"}
        </Link>
        <Link href={"/screens/mob-02"} className={"w-full py-3 rounded-md bg-surface text-on-surface text-center font-label text-label-lg"}>
          {"Khám phá điểm đến"}
        </Link>
      </div>
    </div>
  </section>
  <section className={"px-4 flex flex-col gap-3"}>
    <div className={"flex items-center justify-between"}>
      <h2 className={"font-title text-title-lg text-on-surface"}>
        {"Điểm đến nổi bật"}
      </h2>
      <Link href={"/screens/mob-02"} className={"font-label text-label-sm text-primary"}>
        {"Xem tất cả →"}
      </Link>
    </div>
    <div className={"flex gap-3 overflow-x-auto pb-2"}>
      <Link href={"/screens/mob-03"} className={"w-56 shrink-0 bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đà Lạt"} className={"w-full h-32 object-cover"} loading={"lazy"} decoding={"async"} />
        <div className={"p-3 flex flex-col gap-0.5"}>
          <span className={"font-title text-title-md text-on-surface"}>
            {"Đà Lạt"}
          </span>
          <span className={"font-label text-label-sm text-on-surface-muted"}>
            {"Từ 2,8tr₫ • 3N2Đ"}
          </span>
        </div>
      </Link>
      <Link href={"/screens/mob-03"} className={"w-56 shrink-0 bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrC6dFO2g00WzzHkDkwv_2LL6d-hEDpk8TAfrWDrzeEq_x82VYo5Cz7DqmffF0E6n_6jgiRvSHyGPwmOBJnAJZNYYNncimGRLCL4nNgjmAKSltGJ1x-a3FsJCCjmYvTu0pmv3TBTIYZ1EBzQ17awXCw5dd2xnHXq4xVrrZ5GjtNx11ZmGqDYXm_7w4W0wRo4o0LZUZ2VF6wGRT3FoaqBMlmwxktdY4DBo-z5qqFGBO_OV6rCrWiX"} alt={"Phú Quốc"} className={"w-full h-32 object-cover"} loading={"lazy"} decoding={"async"} />
        <div className={"p-3 flex flex-col gap-0.5"}>
          <span className={"font-title text-title-md text-on-surface"}>
            {"Phú Quốc"}
          </span>
          <span className={"font-label text-label-sm text-on-surface-muted"}>
            {"Từ 4,5tr₫ • 4N3Đ"}
          </span>
        </div>
      </Link>
    </div>
  </section>
  <section className={"px-4 flex flex-col gap-3"}>
    <h2 className={"font-title text-title-lg text-on-surface"}>
      {"Mọi thứ cho chuyến đi nhóm"}
    </h2>
    <div className={"grid grid-cols-1 gap-3"}>
      <article className={"bg-surface border border-border rounded-xl p-4 flex items-start gap-3"}>
        <span className={"w-10 h-10 rounded-lg bg-primary-container text-primary flex items-center justify-center shrink-0"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"auto_awesome"}
          </span>
        </span>
        <div>
          <h3 className={"font-title text-title-md text-on-surface"}>
            {"Lịch trình AI cá nhân hóa"}
          </h3>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Tối ưu giờ giấc di chuyển, ăn uống và chi phí theo sở thích."}
          </p>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-4 flex items-start gap-3"}>
        <span className={"w-10 h-10 rounded-lg bg-secondary text-on-secondary flex items-center justify-center shrink-0"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"payments"}
          </span>
        </span>
        <div>
          <h3 className={"font-title text-title-md text-on-surface"}>
            {"Chia tiền nhóm thông minh"}
          </h3>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Ghi chi tiêu theo ngày và gợi ý tất toán ít giao dịch nhất."}
          </p>
        </div>
      </article>
    </div>
  </section>
</main>

    </div>
  );
}
