
export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"map-05"}>



<main className={"flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-[calc(1024px-4rem)]"} data-stitch-vh={"min-h-[calc(1024px-4rem)]===min-h-[calc(100vh-4rem)]"}>
  <section className={"lg:col-span-5 bg-surface border-r border-border p-gutter-md flex flex-col gap-3"}>
    <h1 className={"font-title text-title-lg text-on-surface"}>
      {"Chỗ ở gần trung tâm Đà Lạt"}
    </h1>
    <p className={"font-body text-body-md text-on-surface-muted"}>
      {"Xem vị trí lưu trú trên bản đồ và chuyển sang Booking.com hoặc Agoda để kiểm tra phòng trống thực tế."}
    </p>
    <article className={"p-3 rounded-xl border border-border bg-surface flex gap-3"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"LengKeng Homestay"} className={"w-20 h-20 rounded-lg object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
      <div className={"flex-1 min-w-0"}>
        <span className={"font-label text-label-sm text-primary"}>
          {"Homestay • Phường 3"}
        </span>
        <h2 className={"font-title text-title-md text-on-surface"}>
          {"LengKeng Homestay"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Kiểm tra giá & đặt phòng trên Booking.com"}
        </p>
      </div>
    </article>
    <article className={"p-3 rounded-xl border border-border bg-surface flex gap-3"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrD2uCg0WLAQS3rKhwcUst-MPIMaGO9x2sw05nxC1-1ZRcBQABo8a4rFlHh3IRZ2IimmoKS1tdulY9lD3BxsiZmS1i-bczD0HIXBh9jL9omk61_yh67Mj_SB8AbZoBpuz8JpQuMiKFv5sqIk1pr0khL4hBlknrBvEz2deP0ITdBg4lFb24X9DIuYBDdW3tu1z1dmFXWw1E3bEHRG37_WlmvKOisESPlBmq6FwXCwLHA3Uco7puAzvg"} alt={"Ana Mandara Villas"} className={"w-20 h-20 rounded-lg object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
      <div className={"flex-1 min-w-0"}>
        <span className={"font-label text-label-sm text-primary"}>
          {"Biệt thự • Lê Lai"}
        </span>
        <h2 className={"font-title text-title-md text-on-surface"}>
          {"Ana Mandara Villas Dalat"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Kiểm tra giá & đặt phòng trên Agoda"}
        </p>
      </div>
    </article>
  </section>
  <section aria-label={"Bản đồ chỗ ở"} className={"lg:col-span-7 relative bg-background min-h-[400px] p-gutter-md flex items-center justify-center gap-3"} style={{"backgroundImage": "linear-gradient(to right, #E2E8F0 1px, transparent 1px), linear-gradient(to bottom, #E2E8F0 1px, transparent 1px)", "backgroundSize": "48px 48px"}}>
    <span className={"px-3 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-md"}>
      {"LengKeng Homestay"}
    </span>
    <span className={"px-3 py-1.5 rounded-full bg-surface border border-border text-on-surface font-label text-label-md"}>
      {"Ana Mandara Villas"}
    </span>
  </section>
</main>

    </div>
  );
}
