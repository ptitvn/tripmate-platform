
export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"map-04"}>



<main className={"flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-[calc(1024px-4rem)]"} data-stitch-vh={"min-h-[calc(1024px-4rem)]===min-h-[calc(100vh-4rem)]"}>
  <section className={"lg:col-span-5 bg-surface border-r border-border p-gutter-md flex flex-col gap-3"}>
    <h1 className={"font-title text-title-lg text-on-surface"}>
      {"Nhà hàng & Cà phê quanh Hồ Xuân Hương"}
    </h1>
    <article className={"p-3 rounded-xl border border-border bg-surface flex gap-3"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrAgWRnRW6e8BzgSc-kjmjT2WwyXhYuPTxjYft95XEXSypntPfPsRcyk8niuw1NGM00LDWlcJfu1QBRuajzyXbVA7Id2yIg06SOjSSChlk4B2b4LmkbSCjX6UcztDMJbVdpmbKPoNWZljOawx56ZzCUEKBwMEk9KXhBTA3MCClN3xHHhaOLjQAs5BmemPujl2Bf6qB3hkr3OLRcbt2QlTKCo-_4IQH7lwOwsa_IS0AakmlhVsg"} alt={"Lẩu gà lá é Tao Ngộ"} className={"w-20 h-20 rounded-lg object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
      <div className={"flex-1 min-w-0"}>
        <span className={"font-label text-label-sm text-primary"}>
          {"Đặc sản Đà Lạt • Cách 1,2 km"}
        </span>
        <h2 className={"font-title text-title-md text-on-surface"}>
          {"Lẩu gà lá é Tao Ngộ"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Đường 3 Tháng 4 • Ước tính 150.000₫–220.000₫/người"}
        </p>
      </div>
    </article>
    <article className={"p-3 rounded-xl border border-border bg-surface flex gap-3"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Tiệm cà phê Bình Minh Ơi"} className={"w-20 h-20 rounded-lg object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
      <div className={"flex-1 min-w-0"}>
        <span className={"font-label text-label-sm text-primary"}>
          {"Cà phê sáng • Cách 1,8 km"}
        </span>
        <h2 className={"font-title text-title-md text-on-surface"}>
          {"Tiệm cà phê Bình Minh Ơi"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Hoàng Hoa Thám • Đồ uống & bánh ngọt"}
        </p>
      </div>
    </article>
  </section>
  <section aria-label={"Bản đồ quán ăn"} className={"lg:col-span-7 relative bg-background min-h-[400px] p-gutter-md flex items-center justify-center gap-3"} style={{"backgroundImage": "linear-gradient(to right, #E2E8F0 1px, transparent 1px), linear-gradient(to bottom, #E2E8F0 1px, transparent 1px)", "backgroundSize": "48px 48px"}}>
    <span className={"px-3 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-md"}>
      {"Lẩu gà Tao Ngộ"}
    </span>
    <span className={"px-3 py-1.5 rounded-full bg-surface border border-border text-on-surface font-label text-label-md"}>
      {"Cà phê Bình Minh Ơi"}
    </span>
  </section>
</main>

    </div>
  );
}
