import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"check-03"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1200px] w-full mx-auto"}>
    <nav aria-label={"Phân hệ Chuẩn bị"} className={"flex items-center gap-2 overflow-x-auto pb-1"}>
      <Link href={"/checklist"} className={"px-3.5 py-2 rounded-full bg-surface border border-border text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Tổng quan"}
      </Link>
      <Link href={"/screens/check-02"} className={"px-3.5 py-2 rounded-full bg-surface border border-border text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Theo danh mục (10)"}
      </Link>
      <Link href={"/screens/check-03"} aria-current={"page"} className={"px-3.5 py-2 rounded-full bg-secondary text-on-secondary border border-primary/20 font-label text-label-md shrink-0"}>
        {"Mẫu hành lý"}
      </Link>
      <Link href={"/screens/check-04"} className={"px-3.5 py-2 rounded-full bg-surface border border-border text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Tạo tuỳ chỉnh"}
      </Link>
      <Link href={"/screens/check-05"} className={"px-3.5 py-2 rounded-full bg-surface border border-border text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Phân công nhóm"}
      </Link>
      <Link href={"/screens/check-06"} className={"px-3.5 py-2 rounded-full bg-surface border border-border text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Lộ trình trước đi"}
      </Link>
    </nav>
    <div className={"flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"}>
      <div>
        <h1 className={"font-headline text-headline-lg-mobile sm:text-headline-md text-on-surface"}>
          {"Mẫu danh sách chuẩn bị tái sử dụng"}
        </h1>
        <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
          {"Áp dụng nhanh bộ hành lý tiêu chuẩn theo loại hình chuyến đi, sau đó tuỳ chỉnh cho nhóm của bạn."}
        </p>
      </div>
      <Link href={"/screens/check-04"} className={"inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg shrink-0"}>
        <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
          {"add"}
        </span>
        <span>
          {"Tạo mẫu tuỳ chỉnh"}
        </span>
      </Link>
    </div>
    <section className={"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch"}>
      <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrC6dFO2g00WzzHkDkwv_2LL6d-hEDpk8TAfrWDrzeEq_x82VYo5Cz7DqmffF0E6n_6jgiRvSHyGPwmOBJnAJZNYYNncimGRLCL4nNgjmAKSltGJ1x-a3FsJCCjmYvTu0pmv3TBTIYZ1EBzQ17awXCw5dd2xnHXq4xVrrZ5GjtNx11ZmGqDYXm_7w4W0wRo4o0LZUZ2VF6wGRT3FoaqBMlmwxktdY4DBo-z5qqFGBO_OV6rCrWiX"} alt={"Mẫu hành lý du lịch biển"} className={"w-full h-40 object-cover"} loading={"lazy"} decoding={"async"} />
        <div className={"p-gutter-md flex-1 flex flex-col justify-between gap-3"}>
          <div className={"flex flex-col gap-2"}>
            <div className={"flex items-center justify-between gap-2"}>
              <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
                {"Du lịch biển"}
              </span>
              <span className={"font-mono text-label-md text-primary tabular-nums"}>
                {"36 mục"}
              </span>
            </div>
            <h2 className={"font-title text-title-lg text-on-surface"}>
              {"Nghỉ dưỡng biển & Đảo"}
            </h2>
            <p className={"font-body text-body-md text-on-surface-muted"}>
              {"Đồ dùng đi biển, kem chống nắng SPF 50+, kính bơi, túi chống nước điện thoại, đồ bơi và thuốc say tàu."}
            </p>
          </div>
          <div className={"flex items-center gap-2 pt-2"}>
            <Link href={"/screens/check-02"} className={"flex-1 text-center px-3.5 py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"}>
              {"Áp dụng mẫu này"}
            </Link>
          </div>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrA_fuKEAGyiw5BWY8FhNNvlnoyuJex4nhnQkVhcYLDmqR4YSbj7kQNGXBBeoeGt9MrFxAQx6osnJZxt4ED4Iue0YRatDpYyPdmJer3u3OhPkVTyjQx9NTupPWk46adQurD4qTU_I2_vCGAdNxgy5mHi8T-zHGBS_frcN7j144CxEi1MEjdG6I6BHuAdIGcX8-urLYcXAQFDUWmAkPVYK4GIz6EtABF2Qf4K25sKM5CDvWf1bfkc"} alt={"Mẫu hành lý leo núi"} className={"w-full h-40 object-cover"} loading={"lazy"} decoding={"async"} />
        <div className={"p-gutter-md flex-1 flex flex-col justify-between gap-3"}>
          <div className={"flex flex-col gap-2"}>
            <div className={"flex items-center justify-between gap-2"}>
              <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
                {"Leo núi & Trekking"}
              </span>
              <span className={"font-mono text-label-md text-primary tabular-nums"}>
                {"42 mục"}
              </span>
            </div>
            <h2 className={"font-title text-title-lg text-on-surface"}>
              {"Trekking vùng cao & Săn mây"}
            </h2>
            <p className={"font-body text-body-md text-on-surface-muted"}>
              {"Đồ dùng leo núi, giày trekking chống trượt, đèn pin đội đầu, áo giữ nhiệt, gậy leo núi và bộ sơ cứu."}
            </p>
          </div>
          <div className={"flex items-center gap-2 pt-2"}>
            <Link href={"/screens/check-02"} className={"flex-1 text-center px-3.5 py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"}>
              {"Áp dụng mẫu này"}
            </Link>
          </div>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrClXwE8btIa0jFQ5AXMyu12cFhzCB2FUkcJwLTcVUh6o487KCpSfB5h5zg8CIjbpqQc5_cxfbdzO98LDS02U_KtlFGDKBF8SAfvGRJledW0gYkr4qrBbz2T2GfQ5IKe0JxzliH13ZabrctkK_tpnIpJ8WTi0CHfJtMcVjQKfiSTadGLws6tuxYn16IDUQU2NcO4yA-fcjjKeADA4wVzkccUDXgR5C9UYfY6JN8YNU2rHtCPqZ28jRsKB_iK-c35Ew"} alt={"Mẫu hành lý du lịch nước ngoài"} className={"w-full h-40 object-cover"} loading={"lazy"} decoding={"async"} />
        <div className={"p-gutter-md flex-1 flex flex-col justify-between gap-3"}>
          <div className={"flex flex-col gap-2"}>
            <div className={"flex items-center justify-between gap-2"}>
              <span className={"px-2.5 py-0.5 rounded-full bg-accent-container text-on-accent-container font-label text-label-sm"}>
                {"Du lịch nước ngoài"}
              </span>
              <span className={"font-mono text-label-md text-primary tabular-nums"}>
                {"48 mục"}
              </span>
            </div>
            <h2 className={"font-title text-title-lg text-on-surface"}>
              {"Xuất ngoại & Bay quốc tế"}
            </h2>
            <p className={"font-body text-body-md text-on-surface-muted"}>
              {"Hộ chiếu còn hạn >6 tháng, visa, eSIM quốc tế, bảo hiểm du lịch, thẻ thanh toán ngoại tệ và ổ cắm đa năng."}
            </p>
          </div>
          <div className={"flex items-center gap-2 pt-2"}>
            <Link href={"/screens/check-02"} className={"flex-1 text-center px-3.5 py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"}>
              {"Áp dụng mẫu này"}
            </Link>
          </div>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrAgWRnRW6e8BzgSc-kjmjT2WwyXhYuPTxjYft95XEXSypntPfPsRcyk8niuw1NGM00LDWlcJfu1QBRuajzyXbVA7Id2yIg06SOjSSChlk4B2b4LmkbSCjX6UcztDMJbVdpmbKPoNWZljOawx56ZzCUEKBwMEk9KXhBTA3MCClN3xHHhaOLjQAs5BmemPujl2Bf6qB3hkr3OLRcbt2QlTKCo-_4IQH7lwOwsa_IS0AakmlhVsg"} alt={"Mẫu hành lý du lịch gia đình"} className={"w-full h-40 object-cover"} loading={"lazy"} decoding={"async"} />
        <div className={"p-gutter-md flex-1 flex flex-col justify-between gap-3"}>
          <div className={"flex flex-col gap-2"}>
            <div className={"flex items-center justify-between gap-2"}>
              <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
                {"Du lịch gia đình"}
              </span>
              <span className={"font-mono text-label-md text-primary tabular-nums"}>
                {"44 mục"}
              </span>
            </div>
            <h2 className={"font-title text-title-lg text-on-surface"}>
              {"Gia đình có trẻ nhỏ & người lớn"}
            </h2>
            <p className={"font-body text-body-md text-on-surface-muted"}>
              {"Giấy khai sinh bản sao, túi thuốc gia đình, đồ ăn nhẹ, xe đẩy gấp gọn và giấy tờ đặt phòng liền kề."}
            </p>
          </div>
          <div className={"flex items-center gap-2 pt-2"}>
            <Link href={"/screens/check-02"} className={"flex-1 text-center px-3.5 py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"}>
              {"Áp dụng mẫu này"}
            </Link>
          </div>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Mẫu hành lý du lịch nhóm bạn"} className={"w-full h-40 object-cover"} loading={"lazy"} decoding={"async"} />
        <div className={"p-gutter-md flex-1 flex flex-col justify-between gap-3"}>
          <div className={"flex flex-col gap-2"}>
            <div className={"flex items-center justify-between gap-2"}>
              <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
                {"Du lịch nhóm bạn"}
              </span>
              <span className={"font-mono text-label-md text-primary tabular-nums"}>
                {"38 mục"}
              </span>
            </div>
            <h2 className={"font-title text-title-lg text-on-surface"}>
              {"Nhóm bạn thân & Chia việc"}
            </h2>
            <p className={"font-body text-body-md text-on-surface-muted"}>
              {"Phân công đồ dùng chung, loa bluetooth, bộ bài giải trí, ổ chia điện và kiểm tra phương tiện di chuyển."}
            </p>
          </div>
          <div className={"flex items-center gap-2 pt-2"}>
            <Link href={"/screens/check-02"} className={"flex-1 text-center px-3.5 py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"}>
              {"Áp dụng mẫu này"}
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
