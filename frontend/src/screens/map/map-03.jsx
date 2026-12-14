import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"map-03"}>



<main className={"flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-[calc(1024px-4rem)]"} data-stitch-vh={"min-h-[calc(1024px-4rem)]===min-h-[calc(100vh-4rem)]"}>
  <section className={"lg:col-span-5 bg-surface border-r border-border flex flex-col"}>
    <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Hồ Xuân Hương Đà Lạt"} className={"w-full h-52 object-cover"} loading={"lazy"} decoding={"async"} />
    <div className={"p-gutter-lg flex flex-col gap-4"}>
      <div>
        <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
          {"Điểm tham quan nổi bật"}
        </span>
        <h1 className={"font-headline text-headline-sm text-on-surface mt-2"}>
          {"Hồ Xuân Hương, Đà Lạt"}
        </h1>
        <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
          {"Phường 1, TP. Đà Lạt, Lâm Đồng • Không gian dạo bộ và đạp vịt ven hồ."}
        </p>
      </div>
      <div className={"grid grid-cols-2 gap-2.5"}>
        <Link href={"/screens/map-08"} className={"inline-flex items-center justify-center gap-1.5 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"}>
          <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
            {"add_circle"}
          </span>
          <span>
            {"Thêm vào chuyến đi"}
          </span>
        </Link>
        <button type={"button"} className={"inline-flex items-center justify-center gap-1.5 py-2.5 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
            {"favorite_border"}
          </span>
          <span>
            {"Lưu yêu thích"}
          </span>
        </button>
        <Link href={"/trips/new"} className={"inline-flex items-center justify-center gap-1.5 py-2.5 rounded-md bg-secondary text-on-secondary font-label text-label-md"}>
          <span>
            {"Tạo chuyến đi mới"}
          </span>
        </Link>
        <a href={"https://maps.google.com"} target={"_blank"} rel={"noopener"} className={"inline-flex items-center justify-center gap-1.5 py-2.5 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"}>
          <span>
            {"Chỉ đường ngoài"}
          </span>
          <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
            {"open_in_new"}
          </span>
        </a>
      </div>
      <div className={"p-3.5 rounded-lg bg-background border border-border"}>
        <p className={"font-label text-label-md text-on-surface mb-1"}>
          {"Khám phá lân cận"}
        </p>
        <div className={"flex flex-wrap gap-2"}>
          <Link href={"/screens/map-04"} className={"px-3 py-1.5 rounded-md bg-surface border border-border font-label text-label-sm text-on-surface"}>
            {"Quán ăn gần đây"}
          </Link>
          <Link href={"/screens/map-05"} className={"px-3 py-1.5 rounded-md bg-surface border border-border font-label text-label-sm text-on-surface"}>
            {"Chỗ ở gần đây"}
          </Link>
          <Link href={"/screens/map-06"} className={"px-3 py-1.5 rounded-md bg-surface border border-border font-label text-label-sm text-on-surface"}>
            {"Điểm tham quan"}
          </Link>
        </div>
      </div>
    </div>
  </section>
  <section aria-label={"Bản đồ vị trí đã chọn"} className={"lg:col-span-7 relative bg-background min-h-[400px] p-gutter-md flex items-center justify-center"} style={{"backgroundImage": "linear-gradient(to right, #E2E8F0 1px, transparent 1px), linear-gradient(to bottom, #E2E8F0 1px, transparent 1px)", "backgroundSize": "48px 48px"}}>
    <div className={"bg-surface border border-border rounded-xl p-3 shadow-sm max-w-[260px]"}>
      <p className={"font-title text-title-md text-on-surface"}>
        {"Hồ Xuân Hương"}
      </p>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Đang được ghim trên bản đồ"}
      </p>
    </div>
  </section>
</main>

    </div>
  );
}
