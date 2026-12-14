import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"map-02"}>



<main className={"flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-[calc(1024px-4rem)]"} data-stitch-vh={"min-h-[calc(1024px-4rem)]===min-h-[calc(100vh-4rem)]"}>
  <section className={"lg:col-span-5 bg-surface border-r border-border p-gutter-md flex flex-col gap-3"}>
    <div className={"flex items-center justify-between"}>
      <h1 className={"font-title text-title-lg text-on-surface"}>
        {"Kết quả tại Đà Lạt (4)"}
      </h1>
      <span className={"font-label text-label-sm text-on-surface-muted"}>
        {"Sắp xếp theo độ phù hợp"}
      </span>
    </div>
    <article className={"p-3 rounded-xl border-2 border-primary bg-surface-subtle flex gap-3"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Hồ Xuân Hương"} className={"w-20 h-20 rounded-lg object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
      <div className={"flex-1 min-w-0"}>
        <h2 className={"font-title text-title-md text-on-surface"}>
          {"Hồ Xuân Hương"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Phường 1, TP. Đà Lạt • Điểm dạo bộ"}
        </p>
        <div className={"flex items-center gap-2 mt-2"}>
          <Link href={"/screens/map-03"} className={"font-label text-label-md text-primary hover:underline"}>
            {"Xem chi tiết"}
          </Link>
          <Link href={"/screens/map-08"} className={"font-label text-label-md text-on-surface hover:underline"}>
            {"Thêm vào chuyến đi"}
          </Link>
        </div>
      </div>
    </article>
    <article className={"p-3 rounded-xl border border-border bg-surface flex gap-3"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrClXwE8btIa0jFQ5AXMyu12cFhzCB2FUkcJwLTcVUh6o487KCpSfB5h5zg8CIjbpqQc5_cxfbdzO98LDS02U_KtlFGDKBF8SAfvGRJledW0gYkr4qrBbz2T2GfQ5IKe0JxzliH13ZabrctkK_tpnIpJ8WTi0CHfJtMcVjQKfiSTadGLws6tuxYn16IDUQU2NcO4yA-fcjjKeADA4wVzkccUDXgR5C9UYfY6JN8YNU2rHtCPqZ28jRsKB_iK-c35Ew"} alt={"Hồ Tuyền Lâm"} className={"w-20 h-20 rounded-lg object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
      <div className={"flex-1 min-w-0"}>
        <h2 className={"font-title text-title-md text-on-surface"}>
          {"Hồ Tuyền Lâm"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Phường 4, TP. Đà Lạt • Thiên nhiên"}
        </p>
        <div className={"flex items-center gap-2 mt-2"}>
          <Link href={"/screens/map-03"} className={"font-label text-label-md text-primary hover:underline"}>
            {"Xem chi tiết"}
          </Link>
        </div>
      </div>
    </article>
    <article className={"p-3 rounded-xl border border-border bg-surface flex gap-3"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrAgWRnRW6e8BzgSc-kjmjT2WwyXhYuPTxjYft95XEXSypntPfPsRcyk8niuw1NGM00LDWlcJfu1QBRuajzyXbVA7Id2yIg06SOjSSChlk4B2b4LmkbSCjX6UcztDMJbVdpmbKPoNWZljOawx56ZzCUEKBwMEk9KXhBTA3MCClN3xHHhaOLjQAs5BmemPujl2Bf6qB3hkr3OLRcbt2QlTKCo-_4IQH7lwOwsa_IS0AakmlhVsg"} alt={"Chợ đêm Đà Lạt"} className={"w-20 h-20 rounded-lg object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
      <div className={"flex-1 min-w-0"}>
        <h2 className={"font-title text-title-md text-on-surface"}>
          {"Chợ đêm Đà Lạt"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Đường Nguyễn Thị Minh Khai • Ẩm thực"}
        </p>
        <div className={"flex items-center gap-2 mt-2"}>
          <Link href={"/screens/map-03"} className={"font-label text-label-md text-primary hover:underline"}>
            {"Xem chi tiết"}
          </Link>
        </div>
      </div>
    </article>
  </section>
  <section aria-label={"Bản đồ kết quả"} className={"lg:col-span-7 relative bg-background min-h-[420px] p-gutter-md flex flex-col justify-between"} style={{"backgroundImage": "linear-gradient(to right, #E2E8F0 1px, transparent 1px), linear-gradient(to bottom, #E2E8F0 1px, transparent 1px)", "backgroundSize": "48px 48px"}}>
    <div className={"flex justify-between items-center"}>
      <span className={"px-3 py-1.5 rounded-full bg-surface border border-border font-label text-label-md text-on-surface"}>
        {"Đang hiển thị 4 điểm trên bản đồ"}
      </span>
    </div>
    <div className={"flex flex-wrap gap-4 items-center justify-center my-auto"}>
      <span className={"px-3 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-md"}>
        {"1. Hồ Xuân Hương"}
      </span>
      <span className={"px-3 py-1.5 rounded-full bg-surface border border-border text-on-surface font-label text-label-md"}>
        {"2. Hồ Tuyền Lâm"}
      </span>
      <span className={"px-3 py-1.5 rounded-full bg-surface border border-border text-on-surface font-label text-label-md"}>
        {"3. Chợ đêm"}
      </span>
    </div>
  </section>
</main>

    </div>
  );
}
