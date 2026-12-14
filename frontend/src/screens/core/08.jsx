import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"08"}>





<main className={"flex-1 max-w-[1280px] w-full mx-auto px-gutter-md lg:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl"}>
  <section className={"flex flex-col gap-gutter-md"}>
    <div className={"flex flex-col gap-1"}>
      <h1 className={"font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface"}>
        {"\n          Tìm chỗ ở qua đối tác uy tín\n        "}
      </h1>
      <p className={"font-body text-body-lg text-on-surface-muted"}>
        {"\n          Nhập thông tin lưu trú để mở tìm kiếm trực tiếp trên Booking.com, Agoda, Traveloka hoặc Google Maps, sau đó lưu lại vào chuyến đi của bạn.\n        "}
      </p>
    </div>
    <div className={"bg-secondary border border-border rounded-xl p-gutter-md flex items-start gap-3"}>
      <span className={"material-symbols-outlined text-[20px] text-primary shrink-0 mt-0.5"} aria-hidden={"true"}>
        {"info"}
      </span>
      <p className={"font-body text-body-md text-on-secondary"}>
        <strong>
          {"Lưu ý minh bạch:"}
        </strong>
        {" TripMate AI không trực tiếp bán phòng hay thu tiền đặt phòng. Việc kiểm tra phòng trống, giá theo thời gian thực và thanh toán được thực hiện hoàn toàn trên trang web của đối tác.\n        "}
      </p>
    </div>
    <form className={"bg-surface border border-border rounded-xl p-gutter-lg grid grid-cols-1 md:grid-cols-12 gap-gutter-md items-end"} data-next-route={"/screens/stay-02"}>
      <div className={"md:col-span-4"}>
        <label className={"flex flex-col gap-1.5"}>
          <span className={"font-label text-label-md text-on-surface"}>
            {"Điểm đến"}
          </span>
          <input type={"text"} className={"w-full px-3 py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Đà Lạt, Lâm Đồng"} />
        </label>
      </div>
      <div className={"md:col-span-2"}>
        <label className={"flex flex-col gap-1.5"}>
          <span className={"font-label text-label-md text-on-surface"}>
            {"Nhận phòng"}
          </span>
          <input type={"text"} className={"w-full px-3 py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"18/12/2026"} />
        </label>
      </div>
      <div className={"md:col-span-2"}>
        <label className={"flex flex-col gap-1.5"}>
          <span className={"font-label text-label-md text-on-surface"}>
            {"Trả phòng"}
          </span>
          <input type={"text"} className={"w-full px-3 py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"21/12/2026"} />
        </label>
      </div>
      <div className={"md:col-span-2"}>
        <label className={"flex flex-col gap-1.5"}>
          <span className={"font-label text-label-md text-on-surface"}>
            {"Khách & Phòng"}
          </span>
          <select className={"w-full px-3 py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
            <option>
              {"4 khách • 2 phòng"}
            </option>
            <option>
              {"2 khách • 1 phòng"}
            </option>
            <option>
              {"1 khách • 1 phòng"}
            </option>
          </select>
        </label>
      </div>
      <div className={"md:col-span-2"}>
        <button type={"button"} className={"w-full py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"} data-demo-action={"placeholder"}>
          {"\n            Cập nhật tìm kiếm\n          "}
        </button>
      </div>
    </form>
    <div className={"flex flex-wrap items-center gap-gutter-sm"}>
      <button type={"button"} className={"px-4 py-2 rounded-full bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
        {"Tất cả loại hình"}
      </button>
      <button type={"button"} className={"px-4 py-2 rounded-full bg-surface border border-border text-on-surface hover:border-primary font-label text-label-md"} data-demo-action={"placeholder"}>
        {"Khách sạn"}
      </button>
      <button type={"button"} className={"px-4 py-2 rounded-full bg-surface border border-border text-on-surface hover:border-primary font-label text-label-md"} data-demo-action={"placeholder"}>
        {"Resort"}
      </button>
      <button type={"button"} className={"px-4 py-2 rounded-full bg-surface border border-border text-on-surface hover:border-primary font-label text-label-md"} data-demo-action={"placeholder"}>
        {"Homestay"}
      </button>
      <button type={"button"} className={"px-4 py-2 rounded-full bg-surface border border-border text-on-surface hover:border-primary font-label text-label-md"} data-demo-action={"placeholder"}>
        {"Căn hộ"}
      </button>
    </div>
  </section>
  <section className={"grid grid-cols-1 md:grid-cols-2 gap-gutter-lg"}>
    <article data-component-id={"card-action"} data-component-type={"card"} data-component-variant={"action"} className={"bg-surface border border-border rounded-xl p-gutter-xl flex flex-col justify-between gap-gutter-md"}>
      <div className={"flex flex-col gap-gutter-sm"}>
        <div className={"flex items-center justify-between"}>
          <h2 className={"font-headline text-headline-sm text-on-surface"}>
            {"Booking.com"}
          </h2>
          <span className={"px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-md"}>
            {"Đối tác chuyển hướng"}
          </span>
        </div>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"\n            Mở kết quả tìm kiếm khách sạn và homestay tại Đà Lạt cho 4 khách (18/12 – 21/12/2026) trực tiếp trên Booking.com.\n          "}
        </p>
      </div>
      <div className={"pt-gutter-md border-t border-border flex items-center justify-between gap-2"}>
        <span className={"font-body text-body-md text-on-surface-muted"}>
          {"Thanh toán tại Booking.com"}
        </span>
        <Link href={"/screens/stay-04"} className={"inline-flex items-center gap-1.5 px-gutter-md py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
          <span>
            {"Tìm trên Booking.com"}
          </span>
          <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
            {"open_in_new"}
          </span>
        </Link>
      </div>
    </article>
    <article data-component-id={"card-action"} data-component-type={"card"} data-component-variant={"action"} className={"bg-surface border border-border rounded-xl p-gutter-xl flex flex-col justify-between gap-gutter-md"}>
      <div className={"flex flex-col gap-gutter-sm"}>
        <div className={"flex items-center justify-between"}>
          <h2 className={"font-headline text-headline-sm text-on-surface"}>
            {"Agoda"}
          </h2>
          <span className={"px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-md"}>
            {"Đối tác chuyển hướng"}
          </span>
        </div>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"\n            Xem danh sách resort, biệt thự và khách sạn tại khu vực trung tâm Đà Lạt với bộ lọc hủy miễn phí trên Agoda.\n          "}
        </p>
      </div>
      <div className={"pt-gutter-md border-t border-border flex items-center justify-between gap-2"}>
        <span className={"font-body text-body-md text-on-surface-muted"}>
          {"Thanh toán tại Agoda"}
        </span>
        <Link href={"/screens/stay-04"} className={"inline-flex items-center gap-1.5 px-gutter-md py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
          <span>
            {"Tìm trên Agoda"}
          </span>
          <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
            {"open_in_new"}
          </span>
        </Link>
      </div>
    </article>
    <article data-component-id={"card-action"} data-component-type={"card"} data-component-variant={"action"} className={"bg-surface border border-border rounded-xl p-gutter-xl flex flex-col justify-between gap-gutter-md"}>
      <div className={"flex flex-col gap-gutter-sm"}>
        <div className={"flex items-center justify-between"}>
          <h2 className={"font-headline text-headline-sm text-on-surface"}>
            {"Traveloka"}
          </h2>
          <span className={"px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-md"}>
            {"Đối tác chuyển hướng"}
          </span>
        </div>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"\n            Khám phá homestay và khách sạn phù hợp cho nhóm bạn hoặc gia đình tại Đà Lạt trên nền tảng Traveloka.\n          "}
        </p>
      </div>
      <div className={"pt-gutter-md border-t border-border flex items-center justify-between gap-2"}>
        <span className={"font-body text-body-md text-on-surface-muted"}>
          {"Thanh toán tại Traveloka"}
        </span>
        <Link href={"/screens/stay-04"} className={"inline-flex items-center gap-1.5 px-gutter-md py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
          <span>
            {"Tìm trên Traveloka"}
          </span>
          <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
            {"open_in_new"}
          </span>
        </Link>
      </div>
    </article>
    <article data-component-id={"card-action"} data-component-type={"card"} data-component-variant={"action"} className={"bg-surface border border-border rounded-xl p-gutter-xl flex flex-col justify-between gap-gutter-md"}>
      <div className={"flex flex-col gap-gutter-sm"}>
        <div className={"flex items-center justify-between"}>
          <h2 className={"font-headline text-headline-sm text-on-surface"}>
            {"Google Maps"}
          </h2>
          <span className={"px-2.5 py-1 rounded-full bg-background border border-border text-on-surface-muted font-label text-label-md"}>
            {"Khám phá vị trí"}
          </span>
        </div>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"\n            Xem vị trí các khu lưu trú gần Đồi chè Cầu Đất hoặc Hồ Xuân Hương để chọn nơi ở thuận tiện cho lịch trình di chuyển.\n          "}
        </p>
      </div>
      <div className={"pt-gutter-md border-t border-border flex items-center justify-between gap-2"}>
        <span className={"font-body text-body-md text-on-surface-muted"}>
          {"Đối chiếu khoảng cách"}
        </span>
        <Link href={"/map"} className={"inline-flex items-center gap-1.5 px-gutter-md py-2.5 rounded-md bg-secondary text-on-secondary hover:bg-primary-container font-label text-label-lg"}>
          <span>
            {"Mở Google Maps"}
          </span>
          <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
            {"map"}
          </span>
        </Link>
      </div>
    </article>
  </section>
  <section className={"flex flex-col gap-gutter-md"}>
    <div className={"flex flex-wrap items-center justify-between gap-2"}>
      <div>
        <h2 className={"font-headline text-headline-sm text-on-surface"}>
          {"Khu vực lưu trú gợi ý tại Đà Lạt"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Tham khảo khu vực phù hợp với lịch trình của bạn, sau đó kiểm tra giá thực tế trên đối tác."}
        </p>
      </div>
    </div>
    <div className={"grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch"}>
      <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col h-full"}>
        <div className={"relative h-44"}>
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Khu vực Đồi thông Phường 3"} className={"w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
          <span className={"absolute top-3 left-3 px-2.5 py-1 rounded-full bg-surface text-on-surface font-label text-label-md"}>
            {"Yên tĩnh • Săn mây"}
          </span>
        </div>
        <div className={"p-gutter-md flex-1 flex flex-col gap-2"}>
          <h3 className={"font-title text-title-md text-on-surface"}>
            {"Đồi thông Phường 3 & 10"}
          </h3>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Homestay & villa view rừng thông, cách trung tâm 3.5 km. Phù hợp nhóm 4–6 người."}
          </p>
          <p className={"font-mono text-mono-md text-primary tabular-nums mt-auto pt-2"}>
            {"Tham khảo ~750k – 1.4tr / đêm"}
          </p>
          <div className={"pt-2 border-t border-border flex items-center justify-between"}>
            <Link href={"/screens/stay-04"} className={"font-label text-label-md text-primary hover:text-primary-hover"}>
              {"Tìm trên Booking.com →"}
            </Link>
            <Link href={"/screens/stay-07"} className={"font-label text-label-md text-on-surface-muted hover:text-on-surface"}>
              {"Ghim khu vực"}
            </Link>
          </div>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col h-full"}>
        <div className={"relative h-44"}>
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrClXwE8btIa0jFQ5AXMyu12cFhzCB2FUkcJwLTcVUh6o487KCpSfB5h5zg8CIjbpqQc5_cxfbdzO98LDS02U_KtlFGDKBF8SAfvGRJledW0gYkr4qrBbz2T2GfQ5IKe0JxzliH13ZabrctkK_tpnIpJ8WTi0CHfJtMcVjQKfiSTadGLws6tuxYn16IDUQU2NcO4yA-fcjjKeADA4wVzkccUDXgR5C9UYfY6JN8YNU2rHtCPqZ28jRsKB_iK-c35Ew"} alt={"Trung tâm Hồ Xuân Hương"} className={"w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
          <span className={"absolute top-3 left-3 px-2.5 py-1 rounded-full bg-surface text-on-surface font-label text-label-md"}>
            {"Tiện đi bộ"}
          </span>
        </div>
        <div className={"p-gutter-md flex-1 flex flex-col gap-2"}>
          <h3 className={"font-title text-title-md text-on-surface"}>
            {"Trung tâm Hồ Xuân Hương"}
          </h3>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Gần chợ đêm, quảng trường Lâm Viên và nhiều quán ăn địa phương mở khuya."}
          </p>
          <p className={"font-mono text-mono-md text-primary tabular-nums mt-auto pt-2"}>
            {"Tham khảo ~600k – 1.1tr / đêm"}
          </p>
          <div className={"pt-2 border-t border-border flex items-center justify-between"}>
            <Link href={"/screens/stay-04"} className={"font-label text-label-md text-primary hover:text-primary-hover"}>
              {"Tìm trên Agoda →"}
            </Link>
            <Link href={"/screens/stay-07"} className={"font-label text-label-md text-on-surface-muted hover:text-on-surface"}>
              {"Ghim khu vực"}
            </Link>
          </div>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col h-full"}>
        <div className={"relative h-44"}>
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrAgWRnRW6e8BzgSc-kjmjT2WwyXhYuPTxjYft95XEXSypntPfPsRcyk8niuw1NGM00LDWlcJfu1QBRuajzyXbVA7Id2yIg06SOjSSChlk4B2b4LmkbSCjX6UcztDMJbVdpmbKPoNWZljOawx56ZzCUEKBwMEk9KXhBTA3MCClN3xHHhaOLjQAs5BmemPujl2Bf6qB3hkr3OLRcbt2QlTKCo-_4IQH7lwOwsa_IS0AakmlhVsg"} alt={"Khu vực Hồ Tuyền Lâm"} className={"w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
          <span className={"absolute top-3 left-3 px-2.5 py-1 rounded-full bg-surface text-on-surface font-label text-label-md"}>
            {"Nghỉ dưỡng"}
          </span>
        </div>
        <div className={"p-gutter-md flex-1 flex flex-col gap-2"}>
          <h3 className={"font-title text-title-md text-on-surface"}>
            {"Khu vực Hồ Tuyền Lâm"}
          </h3>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Tập trung resort sinh thái ven hồ, không khí trong lành, phù hợp cặp đôi và gia đình."}
          </p>
          <p className={"font-mono text-mono-md text-primary tabular-nums mt-auto pt-2"}>
            {"Tham khảo ~1.5tr – 3.2tr / đêm"}
          </p>
          <div className={"pt-2 border-t border-border flex items-center justify-between"}>
            <Link href={"/screens/stay-04"} className={"font-label text-label-md text-primary hover:text-primary-hover"}>
              {"Tìm trên Traveloka →"}
            </Link>
            <Link href={"/screens/stay-07"} className={"font-label text-label-md text-on-surface-muted hover:text-on-surface"}>
              {"Ghim khu vực"}
            </Link>
          </div>
        </div>
      </article>
    </div>
  </section>
  <section className={"bg-surface border border-border rounded-xl p-gutter-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg"}>
    <div className={"flex flex-col gap-1"}>
      <h2 className={"font-title text-title-lg text-on-surface"}>
        {"Đã đặt xong phòng trên trang đối tác?"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Lưu tên khách sạn, địa chỉ và chi phí dự kiến vào chuyến đi Đà Lạt 4N3Đ để nhóm bạn cùng theo dõi."}
      </p>
    </div>
    <Link href={"/screens/stay-07"} className={"inline-flex items-center gap-2 px-gutter-lg py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg shrink-0"}>
      <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
        {"bookmark_add"}
      </span>
      <span>
        {"Lưu chỗ ở vào chuyến đi"}
      </span>
    </Link>
  </section>
</main>
</div>
  );
}
