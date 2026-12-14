import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"trip-10"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1200px] w-full mx-auto"}>
    <nav aria-label={"Điều hướng trong chuyến đi"} className={"flex items-center gap-2 overflow-x-auto pb-1 border-b border-border"}>
      <Link href={"/trips/overview"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Tổng quan"}
      </Link>
      <Link href={"/itinerary"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Lịch trình"}
      </Link>
      <Link href={"/screens/trip-10"} aria-current={"page"} className={"px-3.5 py-2 rounded-md bg-secondary text-on-secondary font-label text-label-lg shrink-0"}>
        {"Địa điểm đã lưu"}
      </Link>
      <Link href={"/screens/stay-07"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Chỗ ở"}
      </Link>
      <Link href={"/budget"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Ngân sách"}
      </Link>
      <Link href={"/checklist"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Chuẩn bị"}
      </Link>
      <Link href={"/screens/trip-13"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Tài liệu"}
      </Link>
      <Link href={"/screens/trip-14"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Cài đặt"}
      </Link>
    </nav>
    <div className={"flex flex-wrap items-center justify-between gap-gutter-md"}>
      <div>
        <h1 className={"font-headline text-headline-sm text-on-surface"}>
          {"Địa điểm đã lưu cho chuyến đi (8)"}
        </h1>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Gắn nhanh các địa điểm vào từng ngày trong lịch trình hoặc xem vị trí trên bản đồ."}
        </p>
      </div>
      <div className={"flex flex-wrap gap-2"}>
        <button type={"button"} className={"px-3 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Tất cả (8)"}
        </button>
        <button type={"button"} className={"px-3 py-1.5 rounded-full bg-surface border border-border text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Tham quan (3)"}
        </button>
        <button type={"button"} className={"px-3 py-1.5 rounded-full bg-surface border border-border text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Cà phê (3)"}
        </button>
        <button type={"button"} className={"px-3 py-1.5 rounded-full bg-surface border border-border text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Ăn uống (2)"}
        </button>
      </div>
    </div>
    <section className={"grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-lg items-stretch"}>
      <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col h-full"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đồi chè Cầu Đất"} className={"w-full h-44 object-cover"} loading={"lazy"} decoding={"async"} />
        <div className={"p-gutter-md flex-1 flex flex-col gap-3"}>
          <div className={"flex items-center justify-between gap-2"}>
            <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-md"}>
              {"Tham quan"}
            </span>
            <span className={"font-label text-label-md text-accent-text flex items-center gap-1 tabular-nums"}>
              <span className={"material-symbols-outlined text-[16px]"} style={{"fontVariationSettings": "\"FILL\" 1"}} aria-hidden={"true"}>
                {"star"}
              </span>
              {"\n                4.8\n              "}
            </span>
          </div>
          <div>
            <h2 className={"font-title text-title-md text-on-surface"}>
              {"Đồi chè Cầu Đất"}
            </h2>
            <p className={"font-body text-body-md text-on-surface-muted"}>
              {"Xuân Trường, Đà Lạt • Mở cửa 05:00 – 18:00"}
            </p>
          </div>
          <div className={"mt-auto pt-3 border-t border-border flex items-center justify-between gap-2"}>
            <span className={"font-label text-label-md text-primary"}>
              {"Đã thêm vào Ngày 1"}
            </span>
            <Link href={"/map"} className={"font-label text-label-md text-on-surface-muted hover:text-on-surface"}>
              {"Xem bản đồ"}
            </Link>
          </div>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col h-full"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrClXwE8btIa0jFQ5AXMyu12cFhzCB2FUkcJwLTcVUh6o487KCpSfB5h5zg8CIjbpqQc5_cxfbdzO98LDS02U_KtlFGDKBF8SAfvGRJledW0gYkr4qrBbz2T2GfQ5IKe0JxzliH13ZabrctkK_tpnIpJ8WTi0CHfJtMcVjQKfiSTadGLws6tuxYn16IDUQU2NcO4yA-fcjjKeADA4wVzkccUDXgR5C9UYfY6JN8YNU2rHtCPqZ28jRsKB_iK-c35Ew"} alt={"Thung lũng Vàng"} className={"w-full h-44 object-cover"} loading={"lazy"} decoding={"async"} />
        <div className={"p-gutter-md flex-1 flex flex-col gap-3"}>
          <div className={"flex items-center justify-between gap-2"}>
            <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-md"}>
              {"Check-in"}
            </span>
            <span className={"font-label text-label-md text-accent-text flex items-center gap-1 tabular-nums"}>
              <span className={"material-symbols-outlined text-[16px]"} style={{"fontVariationSettings": "\"FILL\" 1"}} aria-hidden={"true"}>
                {"star"}
              </span>
              {"\n                4.6\n              "}
            </span>
          </div>
          <div>
            <h2 className={"font-title text-title-md text-on-surface"}>
              {"Rừng thông Thung Lũng Vàng"}
            </h2>
            <p className={"font-body text-body-md text-on-surface-muted"}>
              {"Lạc Dương • Vé dự kiến 70.000₫ / người"}
            </p>
          </div>
          <div className={"mt-auto pt-3 border-t border-border flex items-center justify-between gap-2"}>
            <button type={"button"} className={"px-3 py-1.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"} data-demo-action={"placeholder"}>
              {"+ Thêm vào lịch trình"}
            </button>
            <Link href={"/map"} className={"font-label text-label-md text-on-surface-muted hover:text-on-surface"}>
              {"Xem bản đồ"}
            </Link>
          </div>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col h-full"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrAgWRnRW6e8BzgSc-kjmjT2WwyXhYuPTxjYft95XEXSypntPfPsRcyk8niuw1NGM00LDWlcJfu1QBRuajzyXbVA7Id2yIg06SOjSSChlk4B2b4LmkbSCjX6UcztDMJbVdpmbKPoNWZljOawx56ZzCUEKBwMEk9KXhBTA3MCClN3xHHhaOLjQAs5BmemPujl2Bf6qB3hkr3OLRcbt2QlTKCo-_4IQH7lwOwsa_IS0AakmlhVsg"} alt={"Tiệm Cà Phê Túi Mơ To"} className={"w-full h-44 object-cover"} loading={"lazy"} decoding={"async"} />
        <div className={"p-gutter-md flex-1 flex flex-col gap-3"}>
          <div className={"flex items-center justify-between gap-2"}>
            <span className={"px-2.5 py-0.5 rounded-full bg-accent-container text-on-accent-container font-label text-label-md"}>
              {"Cà phê"}
            </span>
            <span className={"font-label text-label-md text-accent-text flex items-center gap-1 tabular-nums"}>
              <span className={"material-symbols-outlined text-[16px]"} style={{"fontVariationSettings": "\"FILL\" 1"}} aria-hidden={"true"}>
                {"star"}
              </span>
              {"\n                4.7\n              "}
            </span>
          </div>
          <div>
            <h2 className={"font-title text-title-md text-on-surface"}>
              {"Tiệm Cà Phê Túi Mơ To"}
            </h2>
            <p className={"font-body text-body-md text-on-surface-muted"}>
              {"Hẻm 31 Sào Nam • Mở cửa 07:45 – 21:30"}
            </p>
          </div>
          <div className={"mt-auto pt-3 border-t border-border flex items-center justify-between gap-2"}>
            <span className={"font-label text-label-md text-primary"}>
              {"Đã thêm vào Ngày 1"}
            </span>
            <Link href={"/map"} className={"font-label text-label-md text-on-surface-muted hover:text-on-surface"}>
              {"Xem bản đồ"}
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
