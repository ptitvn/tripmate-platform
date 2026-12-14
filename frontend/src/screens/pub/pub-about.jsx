import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"pub-about"}>



<main className={"flex-1"}>
  <section className={"bg-surface border-b border-border py-14 lg:py-20"}>
    <div className={"max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"}>
      <div className={"lg:col-span-7 flex flex-col gap-4"}>
        <span className={"self-start px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-md"}>
          {"Về TripMate AI"}
        </span>
        <h1 className={"font-headline text-display-lg-mobile lg:text-headline-lg text-on-surface text-balance"}>
          {"Đồng hành cùng mọi chuyến đi của người Việt, từ ý tưởng đến khi trở về."}
        </h1>
        <p className={"font-body text-body-lg text-on-surface-muted"}>
          {"TripMate AI kết hợp trí tuệ nhân tạo am hiểu văn hóa – ẩm thực Việt Nam với công cụ quản lý lịch trình, chia tiền nhóm và chuẩn bị hành lý minh bạch trên một không gian duy nhất."}
        </p>
        <div className={"flex flex-wrap gap-3 pt-2"}>
          <Link href={"/register"} className={"px-6 py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
            {"Bắt đầu miễn phí"}
          </Link>
          <Link href={"/contact"} className={"px-6 py-3 rounded-md border border-border bg-surface text-on-surface hover:border-primary font-label text-label-lg"}>
            {"Liên hệ đội ngũ"}
          </Link>
        </div>
      </div>
      <div className={"lg:col-span-5"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrClXwE8btIa0jFQ5AXMyu12cFhzCB2FUkcJwLTcVUh6o487KCpSfB5h5zg8CIjbpqQc5_cxfbdzO98LDS02U_KtlFGDKBF8SAfvGRJledW0gYkr4qrBbz2T2GfQ5IKe0JxzliH13ZabrctkK_tpnIpJ8WTi0CHfJtMcVjQKfiSTadGLws6tuxYn16IDUQU2NcO4yA-fcjjKeADA4wVzkccUDXgR5C9UYfY6JN8YNU2rHtCPqZ28jRsKB_iK-c35Ew"} alt={"Cảnh quan thiên nhiên Việt Nam"} className={"w-full h-72 object-cover rounded-xl border border-border"} loading={"lazy"} decoding={"async"} />
      </div>
    </div>
  </section>
  <section className={"max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-14"}>
    <h2 className={"font-headline text-headline-md text-on-surface mb-8"}>
      {"Giá trị cốt lõi của TripMate AI"}
    </h2>
    <div className={"grid grid-cols-1 md:grid-cols-3 gap-6"}>
      <article className={"bg-surface border border-border rounded-xl p-6 flex flex-col gap-3"}>
        <span className={"w-10 h-10 rounded-lg bg-primary-container text-primary flex items-center justify-center"}>
          <span className={"material-symbols-outlined text-[22px]"} aria-hidden={"true"}>
            {"psychology"}
          </span>
        </span>
        <h3 className={"font-title text-title-lg"}>
          {"Cá nhân hóa thực sự"}
        </h3>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Lắng nghe nhịp độ, sở thích ăn uống và thành phần nhóm trước khi đề xuất nhiều phương án lịch trình phù hợp."}
        </p>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-6 flex flex-col gap-3"}>
        <span className={"w-10 h-10 rounded-lg bg-primary-container text-primary flex items-center justify-center"}>
          <span className={"material-symbols-outlined text-[22px]"} aria-hidden={"true"}>
            {"verified_user"}
          </span>
        </span>
        <h3 className={"font-title text-title-lg"}>
          {"Minh bạch chi phí & đặt chỗ"}
        </h3>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Mọi chi phí đều được ghi nhãn ước tính rõ ràng. Đặt phòng luôn chuyển hướng an toàn sang Booking.com, Agoda hoặc Traveloka."}
        </p>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-6 flex flex-col gap-3"}>
        <span className={"w-10 h-10 rounded-lg bg-primary-container text-primary flex items-center justify-center"}>
          <span className={"material-symbols-outlined text-[22px]"} aria-hidden={"true"}>
            {"groups"}
          </span>
        </span>
        <h3 className={"font-title text-title-lg"}>
          {"Cộng tác nhóm gọn gàng"}
        </h3>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Bình chọn điểm đến, chia tiền công bằng, phân công hành lý và theo dõi tiến độ chuẩn bị cùng bạn bè trên web."}
        </p>
      </article>
    </div>
  </section>
</main>



    </div>
  );
}
