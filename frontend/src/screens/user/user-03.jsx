import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"user-03"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl max-w-[1200px] w-full mx-auto flex flex-col gap-gutter-lg"}>
    <div className={"flex flex-wrap items-center justify-between gap-gutter-md"}>
      <div className={"flex flex-wrap items-center gap-2"}>
        <button type={"button"} className={"px-3.5 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Tất cả (4)"}
        </button>
        <button type={"button"} className={"px-3.5 py-1.5 rounded-full bg-surface border border-border text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Sắp tới (2)"}
        </button>
        <button type={"button"} className={"px-3.5 py-1.5 rounded-full bg-surface border border-border text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Bản nháp (1)"}
        </button>
        <button type={"button"} className={"px-3.5 py-1.5 rounded-full bg-surface border border-border text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Đã hoàn thành (1)"}
        </button>
      </div>
      <div className={"inline-flex items-center gap-1 p-1 rounded-lg bg-surface border border-border"}>
        <Link href={"/trips"} aria-current={"page"} aria-label={"Xem dạng lưới"} className={"inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-secondary text-on-secondary font-label text-label-md"}>
          <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
            {"grid_view"}
          </span>
          <span>
            {"Lưới"}
          </span>
        </Link>
        <Link href={"/trips/list"} aria-label={"Xem dạng danh sách"} className={"inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md"}>
          <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
            {"view_list"}
          </span>
          <span>
            {"Danh sách"}
          </span>
        </Link>
      </div>
    </div>
    <section className={"grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-lg items-stretch"}>
      <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col h-full hover:border-primary"}>
        <div className={"relative h-44"}>
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đà Lạt 4N3Đ"} className={"w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
          <span className={"absolute top-3 left-3 px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-md"}>
            {"Sắp tới • 9 ngày"}
          </span>
        </div>
        <div className={"p-gutter-md flex-1 flex flex-col gap-3"}>
          <div>
            <h2 className={"font-title text-title-md text-on-surface"}>
              {"Đà Lạt 4N3Đ cùng nhóm Đại học"}
            </h2>
            <p className={"font-body text-body-md text-on-surface-muted tabular-nums"}>
              {"18/12 – 21/12/2026 • 4 thành viên"}
            </p>
          </div>
          <div className={"flex flex-col gap-1"}>
            <div className={"flex justify-between font-label text-label-md"}>
              <span className={"text-on-surface-muted"}>
                {"Ngân sách đã chi"}
              </span>
              <span className={"font-mono text-primary tabular-nums"}>
                {"4.85M / 8.5M"}
              </span>
            </div>
            <div className={"h-2 rounded-full bg-background overflow-hidden"}>
              <div className={"h-full bg-primary w-[57%]"}></div>
            </div>
          </div>
          <div className={"mt-auto pt-3 border-t border-border flex items-center justify-between"}>
            <Link href={"/trips/overview"} className={"font-label text-label-md text-primary hover:text-primary-hover"}>
              {"Mở không gian chuyến đi →"}
            </Link>
            <Link href={"/itinerary"} className={"font-label text-label-md text-on-surface-muted hover:text-on-surface"}>
              {"Lịch trình"}
            </Link>
          </div>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col h-full hover:border-primary"}>
        <div className={"relative h-44"}>
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrA_fuKEAGyiw5BWY8FhNNvlnoyuJex4nhnQkVhcYLDmqR4YSbj7kQNGXBBeoeGt9MrFxAQx6osnJZxt4ED4Iue0YRatDpYyPdmJer3u3OhPkVTyjQx9NTupPWk46adQurD4qTU_I2_vCGAdNxgy5mHi8T-zHGBS_frcN7j144CxEi1MEjdG6I6BHuAdIGcX8-urLYcXAQFDUWmAkPVYK4GIz6EtABF2Qf4K25sKM5CDvWf1bfkc"} alt={"Hà Giang"} className={"w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
          <span className={"absolute top-3 left-3 px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-md"}>
            {"Sắp tới • Tháng 1"}
          </span>
        </div>
        <div className={"p-gutter-md flex-1 flex flex-col gap-3"}>
          <div>
            <h2 className={"font-title text-title-md text-on-surface"}>
              {"Hà Giang Loop 3N2Đ"}
            </h2>
            <p className={"font-body text-body-md text-on-surface-muted tabular-nums"}>
              {"15/01 – 17/01/2027 • 2 thành viên"}
            </p>
          </div>
          <div className={"flex flex-col gap-1"}>
            <div className={"flex justify-between font-label text-label-md"}>
              <span className={"text-on-surface-muted"}>
                {"Dự kiến ngân sách"}
              </span>
              <span className={"font-mono text-on-surface tabular-nums"}>
                {"6.400.000₫"}
              </span>
            </div>
            <div className={"h-2 rounded-full bg-background overflow-hidden"}>
              <div className={"h-full bg-accent w-[25%]"}></div>
            </div>
          </div>
          <div className={"mt-auto pt-3 border-t border-border flex items-center justify-between"}>
            <Link href={"/trips/overview"} className={"font-label text-label-md text-primary hover:text-primary-hover"}>
              {"Mở không gian chuyến đi →"}
            </Link>
            <Link href={"/itinerary"} className={"font-label text-label-md text-on-surface-muted hover:text-on-surface"}>
              {"Lịch trình"}
            </Link>
          </div>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col h-full hover:border-primary"}>
        <div className={"relative h-44"}>
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrAgWRnRW6e8BzgSc-kjmjT2WwyXhYuPTxjYft95XEXSypntPfPsRcyk8niuw1NGM00LDWlcJfu1QBRuajzyXbVA7Id2yIg06SOjSSChlk4B2b4LmkbSCjX6UcztDMJbVdpmbKPoNWZljOawx56ZzCUEKBwMEk9KXhBTA3MCClN3xHHhaOLjQAs5BmemPujl2Bf6qB3hkr3OLRcbt2QlTKCo-_4IQH7lwOwsa_IS0AakmlhVsg"} alt={"Hội An"} className={"w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
          <span className={"absolute top-3 left-3 px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-md"}>
            {"Bản nháp"}
          </span>
        </div>
        <div className={"p-gutter-md flex-1 flex flex-col gap-3"}>
          <div>
            <h2 className={"font-title text-title-md text-on-surface"}>
              {"Đà Nẵng – Hội An Tết 2027"}
            </h2>
            <p className={"font-body text-body-md text-on-surface-muted"}>
              {"Chưa chốt ngày • Gia đình 5 người"}
            </p>
          </div>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Đang chờ chốt lịch trình AI và đặt vé máy bay khứ hồi."}
          </p>
          <div className={"mt-auto pt-3 border-t border-border flex items-center justify-between"}>
            <Link href={"/ai-planner"} className={"font-label text-label-md text-primary hover:text-primary-hover"}>
              {"Hoàn thiện bằng AI →"}
            </Link>
          </div>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col h-full hover:border-primary"}>
        <div className={"relative h-44"}>
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrC6dFO2g00WzzHkDkwv_2LL6d-hEDpk8TAfrWDrzeEq_x82VYo5Cz7DqmffF0E6n_6jgiRvSHyGPwmOBJnAJZNYYNncimGRLCL4nNgjmAKSltGJ1x-a3FsJCCjmYvTu0pmv3TBTIYZ1EBzQ17awXCw5dd2xnHXq4xVrrZ5GjtNx11ZmGqDYXm_7w4W0wRo4o0LZUZ2VF6wGRT3FoaqBMlmwxktdY4DBo-z5qqFGBO_OV6rCrWiX"} alt={"Phú Quốc"} className={"w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
          <span className={"absolute top-3 left-3 px-2.5 py-1 rounded-full bg-surface text-on-surface font-label text-label-md"}>
            {"Đã hoàn thành"}
          </span>
        </div>
        <div className={"p-gutter-md flex-1 flex flex-col gap-3"}>
          <div>
            <h2 className={"font-title text-title-md text-on-surface"}>
              {"Phú Quốc nghỉ dưỡng hè"}
            </h2>
            <p className={"font-body text-body-md text-on-surface-muted tabular-nums"}>
              {"10/07 – 13/07/2026 • 6 thành viên"}
            </p>
          </div>
          <p className={"font-mono text-mono-md text-on-surface tabular-nums"}>
            {"Tổng chi: 22.800.000₫ (Đã tất toán)"}
          </p>
          <div className={"mt-auto pt-3 border-t border-border flex items-center justify-between"}>
            <Link href={"/trips/overview"} className={"font-label text-label-md text-primary hover:text-primary-hover"}>
              {"Xem kỷ niệm & báo cáo →"}
            </Link>
          </div>
        </div>
      </article>
    </section>
  </main>
</div>

    </div>
  );
}
