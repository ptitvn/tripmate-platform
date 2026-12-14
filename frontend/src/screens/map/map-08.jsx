import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"map-08"}>



<main className={"flex-1 flex items-center justify-center p-gutter-md lg:p-gutter-xl"}>
  <section aria-label={"Hộp thoại thêm địa điểm vào lịch trình"} className={"w-full max-w-[540px] bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md shadow-sm"}>
    <div className={"flex items-center gap-3 pb-3 border-b border-border"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Hồ Xuân Hương"} className={"w-16 h-16 rounded-lg object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
      <div>
        <span className={"font-label text-label-sm text-primary"}>
          {"Địa điểm đã chọn"}
        </span>
        <h1 className={"font-title text-title-lg text-on-surface"}>
          {"Hồ Xuân Hương, Đà Lạt"}
        </h1>
      </div>
    </div>
    <form className={"flex flex-col gap-4"} data-demo-action={"form"}>
      <div>
        <label htmlFor={"map-08-sel-trip"} className={"block font-label text-label-md text-on-surface mb-1.5"}>
          {"Chọn chuyến đi"}
        </label>
        <select id={"map-08-sel-trip"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Đà Lạt 4N3Đ — Săn mây & Ẩm thực"}>
          <option>
            {"Đà Lạt 4N3Đ — Săn mây & Ẩm thực"}
          </option>
          <option>
            {"Phú Quốc 3N2Đ — Nghỉ dưỡng"}
          </option>
        </select>
      </div>
      <div className={"grid grid-cols-1 sm:grid-cols-2 gap-3"}>
        <div>
          <label htmlFor={"map-08-sel-day"} className={"block font-label text-label-md text-on-surface mb-1.5"}>
            {"Ngày trong lịch trình"}
          </label>
          <select id={"map-08-sel-day"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Ngày 1 (18/12)"}>
            <option>
              {"Ngày 1 (18/12)"}
            </option>
            <option>
              {"Ngày 2 (19/12)"}
            </option>
            <option>
              {"Ngày 3 (20/12)"}
            </option>
            <option>
              {"Ngày 4 (21/12)"}
            </option>
          </select>
        </div>
        <div>
          <label htmlFor={"map-08-sel-time"} className={"block font-label text-label-md text-on-surface mb-1.5"}>
            {"Khung giờ dự kiến"}
          </label>
          <input id={"map-08-sel-time"} type={"time"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border font-mono text-mono-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"09:00"} />
        </div>
      </div>
      <div>
        <label htmlFor={"map-08-sel-note"} className={"block font-label text-label-md text-on-surface mb-1.5"}>
          {"Ghi chú (tuỳ chọn)"}
        </label>
        <input id={"map-08-sel-note"} type={"text"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Đi dạo quanh hồ và uống cà phê sáng"} />
      </div>
      <div className={"flex items-center justify-end gap-3 pt-2"}>
        <Link href={"/screens/map-03"} className={"px-4 py-2.5 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"}>
          {"Huỷ"}
        </Link>
        <Link href={"/itinerary"} className={"px-5 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
          {"Thêm vào lịch trình"}
        </Link>
      </div>
    </form>
  </section>
</main>

    </div>
  );
}
