import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"ai-p01"}>



<main className={"flex-1 max-w-[1280px] w-full mx-auto p-6 lg:p-10 flex flex-col gap-10"}>
  <section className={"grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-surface border border-border rounded-xl overflow-hidden"}>
    <div className={"lg:col-span-7 p-8 lg:p-12 flex flex-col gap-5"}>
      <span className={"self-start px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-md"}>
        {"Cố vấn du lịch cá nhân hóa bằng AI"}
      </span>
      <h1 className={"font-display text-display-lg-mobile lg:text-display-lg text-on-surface"}>
        {"Bạn muốn một chuyến đi như thế nào?"}
      </h1>
      <p className={"font-body text-body-lg text-on-surface-muted"}>
        {"TripMate AI sẽ tìm hiểu sở thích của bạn và thiết kế nhiều hành trình phù hợp để bạn lựa chọn."}
      </p>
      <div className={"flex flex-wrap items-center gap-3 pt-2"}>
        <Link href={"/screens/ai-p02"} className={"inline-flex items-center gap-2 px-6 py-3.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"auto_awesome"}
          </span>
          <span>
            {"Bắt đầu thiết kế cá nhân hóa"}
          </span>
        </Link>
        <Link href={"/screens/ai-p02"} className={"inline-flex items-center gap-2 px-5 py-3.5 rounded-md border border-border bg-surface text-on-surface hover:border-primary font-label text-label-lg"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"bolt"}
          </span>
          <span>
            {"Chế độ lập nhanh"}
          </span>
        </Link>
      </div>
      <div className={"mt-2 p-4 rounded-xl bg-background border border-border flex flex-wrap items-center justify-between gap-4"}>
        <div className={"flex items-center gap-2.5"}>
          <span className={"material-symbols-outlined text-primary text-[20px]"} aria-hidden={"true"}>
            {"info"}
          </span>
          <span className={"font-body text-body-md text-on-surface"}>
            {"Chi phí dự kiến: "}
            <strong className={"font-mono tabular-nums"}>
              {"3 AI credits"}
            </strong>
            {" cho 3 phương án lịch trình khác biệt"}
          </span>
        </div>
        <Link href={"/screens/ai-p18"} className={"font-label text-label-md text-primary hover:underline"}>
          {"Xem bảng phí credit →"}
        </Link>
      </div>
    </div>
    <div className={"lg:col-span-5 h-72 lg:h-[460px] relative"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrClXwE8btIa0jFQ5AXMyu12cFhzCB2FUkcJwLTcVUh6o487KCpSfB5h5zg8CIjbpqQc5_cxfbdzO98LDS02U_KtlFGDKBF8SAfvGRJledW0gYkr4qrBbz2T2GfQ5IKe0JxzliH13ZabrctkK_tpnIpJ8WTi0CHfJtMcVjQKfiSTadGLws6tuxYn16IDUQU2NcO4yA-fcjjKeADA4wVzkccUDXgR5C9UYfY6JN8YNU2rHtCPqZ28jRsKB_iK-c35Ew"} alt={"Cảnh quan thiên nhiên Việt Nam"} className={"w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"absolute bottom-4 left-4 right-4 bg-surface border border-border rounded-xl p-4 flex items-center justify-between gap-3"}>
        <div>
          <span className={"font-label text-label-sm text-primary"}>
            {"Đề xuất nổi bật"}
          </span>
          <p className={"font-title text-title-md text-on-surface"}>
            {"3 phương án riêng biệt cho mỗi chuyến đi"}
          </p>
        </div>
        <span className={"px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-sm shrink-0"}>
          {"So sánh & Kết hợp"}
        </span>
      </div>
    </div>
  </section>
  <section className={"grid grid-cols-1 lg:grid-cols-12 gap-8"}>
    <div className={"lg:col-span-7 flex flex-col gap-4"}>
      <div className={"flex items-center justify-between"}>
        <h2 className={"font-headline text-headline-sm text-on-surface"}>
          {"Lịch trình mẫu theo gu trải nghiệm"}
        </h2>
        <span className={"font-label text-label-md text-on-surface-muted"}>
          {"Minh họa kết quả từ AI"}
        </span>
      </div>
      <div className={"grid grid-cols-1 sm:grid-cols-3 gap-4"}>
        <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đà Lạt chữa lành"} className={"w-full h-36 object-cover"} loading={"lazy"} decoding={"async"} />
          <div className={"p-4 flex flex-col gap-1.5"}>
            <span className={"font-label text-label-sm text-primary"}>
              {"Phương án A · Chữa lành"}
            </span>
            <h3 className={"font-title text-title-md"}>
              {"Đà Lạt 4N3Đ chậm rãi"}
            </h3>
            <p className={"font-mono text-label-md text-on-surface-muted tabular-nums"}>
              {"~3.200.000₫ / người"}
            </p>
          </div>
        </article>
        <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrA_fuKEAGyiw5BWY8FhNNvlnoyuJex4nhnQkVhcYLDmqR4YSbj7kQNGXBBeoeGt9MrFxAQx6osnJZxt4ED4Iue0YRatDpYyPdmJer3u3OhPkVTyjQx9NTupPWk46adQurD4qTU_I2_vCGAdNxgy5mHi8T-zHGBS_frcN7j144CxEi1MEjdG6I6BHuAdIGcX8-urLYcXAQFDUWmAkPVYK4GIz6EtABF2Qf4K25sKM5CDvWf1bfkc"} alt={"Hà Giang khám phá"} className={"w-full h-36 object-cover"} loading={"lazy"} decoding={"async"} />
          <div className={"p-4 flex flex-col gap-1.5"}>
            <span className={"font-label text-label-sm text-primary"}>
              {"Phương án B · Khám phá"}
            </span>
            <h3 className={"font-title text-title-md"}>
              {"Hà Giang Loop 4N3Đ"}
            </h3>
            <p className={"font-mono text-label-md text-on-surface-muted tabular-nums"}>
              {"~3.850.000₫ / người"}
            </p>
          </div>
        </article>
        <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrAgWRnRW6e8BzgSc-kjmjT2WwyXhYuPTxjYft95XEXSypntPfPsRcyk8niuw1NGM00LDWlcJfu1QBRuajzyXbVA7Id2yIg06SOjSSChlk4B2b4LmkbSCjX6UcztDMJbVdpmbKPoNWZljOawx56ZzCUEKBwMEk9KXhBTA3MCClN3xHHhaOLjQAs5BmemPujl2Bf6qB3hkr3OLRcbt2QlTKCo-_4IQH7lwOwsa_IS0AakmlhVsg"} alt={"Hội An ẩm thực"} className={"w-full h-36 object-cover"} loading={"lazy"} decoding={"async"} />
          <div className={"p-4 flex flex-col gap-1.5"}>
            <span className={"font-label text-label-sm text-primary"}>
              {"Phương án C · Ẩm thực"}
            </span>
            <h3 className={"font-title text-title-md"}>
              {"Đà Nẵng – Hội An 3N2Đ"}
            </h3>
            <p className={"font-mono text-label-md text-on-surface-muted tabular-nums"}>
              {"~2.950.000₫ / người"}
            </p>
          </div>
        </article>
      </div>
    </div>
    <aside className={"lg:col-span-5 bg-surface border border-border rounded-xl p-6 flex flex-col gap-4"}>
      <div className={"flex items-center justify-between"}>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Lịch trình AI đã tạo gần đây"}
        </h2>
        <Link href={"/screens/ai-05"} className={"font-label text-label-md text-primary hover:underline"}>
          {"Xem tất cả"}
        </Link>
      </div>
      <div className={"divide-y divide-border"}>
        <Link href={"/screens/ai-p11"} className={"py-3 flex items-center justify-between gap-3 hover:text-primary"}>
          <div>
            <p className={"font-title text-title-md"}>
              {"Đà Lạt 4N3Đ · Nhóm 4 bạn trẻ"}
            </p>
            <p className={"font-body text-body-md text-on-surface-muted"}>
              {"3 phương án đề xuất · Đã chọn Phương án A"}
            </p>
          </div>
          <span className={"font-mono text-label-sm text-on-surface-muted shrink-0"}>
            {"08/12"}
          </span>
        </Link>
        <Link href={"/screens/ai-p11"} className={"py-3 flex items-center justify-between gap-3 hover:text-primary"}>
          <div>
            <p className={"font-title text-title-md"}>
              {"Phú Quốc 3N2Đ · Cặp đôi nghỉ dưỡng"}
            </p>
            <p className={"font-body text-body-md text-on-surface-muted"}>
              {"3 phương án đề xuất · Bản nháp"}
            </p>
          </div>
          <span className={"font-mono text-label-sm text-on-surface-muted shrink-0"}>
            {"02/12"}
          </span>
        </Link>
      </div>
    </aside>
  </section>
</main>

    </div>
  );
}
