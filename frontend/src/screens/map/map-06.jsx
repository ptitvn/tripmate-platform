
export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"map-06"}>



<main className={"flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-[calc(1024px-4rem)]"} data-stitch-vh={"min-h-[calc(1024px-4rem)]===min-h-[calc(100vh-4rem)]"}>
  <section className={"lg:col-span-5 bg-surface border-r border-border p-gutter-md flex flex-col gap-3"}>
    <h1 className={"font-title text-title-lg text-on-surface"}>
      {"Điểm tham quan & Giải trí tại Đà Lạt"}
    </h1>
    <article className={"p-3 rounded-xl border border-border bg-surface flex gap-3"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrClXwE8btIa0jFQ5AXMyu12cFhzCB2FUkcJwLTcVUh6o487KCpSfB5h5zg8CIjbpqQc5_cxfbdzO98LDS02U_KtlFGDKBF8SAfvGRJledW0gYkr4qrBbz2T2GfQ5IKe0JxzliH13ZabrctkK_tpnIpJ8WTi0CHfJtMcVjQKfiSTadGLws6tuxYn16IDUQU2NcO4yA-fcjjKeADA4wVzkccUDXgR5C9UYfY6JN8YNU2rHtCPqZ28jRsKB_iK-c35Ew"} alt={"Hồ Tuyền Lâm"} className={"w-20 h-20 rounded-lg object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
      <div className={"flex-1 min-w-0"}>
        <span className={"font-label text-label-sm text-primary"}>
          {"Thiên nhiên • Chèo SUP"}
        </span>
        <h2 className={"font-title text-title-md text-on-surface"}>
          {"Hồ Tuyền Lâm"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Cách trung tâm 6 km • Phù hợp buổi sáng & chiều"}
        </p>
      </div>
    </article>
    <article className={"p-3 rounded-xl border border-border bg-surface flex gap-3"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đồi chè Cầu Đất"} className={"w-20 h-20 rounded-lg object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
      <div className={"flex-1 min-w-0"}>
        <span className={"font-label text-label-sm text-primary"}>
          {"Săn mây • Bình minh"}
        </span>
        <h2 className={"font-title text-title-md text-on-surface"}>
          {"Đồi chè Cầu Đất"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Xuân Trường, Đà Lạt • Tham quan ngoài trời"}
        </p>
      </div>
    </article>
  </section>
  <section aria-label={"Bản đồ điểm tham quan"} className={"lg:col-span-7 relative bg-background min-h-[400px] p-gutter-md flex items-center justify-center gap-3"} style={{"backgroundImage": "linear-gradient(to right, #E2E8F0 1px, transparent 1px), linear-gradient(to bottom, #E2E8F0 1px, transparent 1px)", "backgroundSize": "48px 48px"}}>
    <span className={"px-3 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-md"}>
      {"Hồ Tuyền Lâm"}
    </span>
    <span className={"px-3 py-1.5 rounded-full bg-surface border border-border text-on-surface font-label text-label-md"}>
      {"Đồi chè Cầu Đất"}
    </span>
  </section>
</main>

    </div>
  );
}
