import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"com-07"}>



<main className={"flex-1 max-w-[960px] w-full mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg"}>
  <div className={"p-gutter-md rounded-xl bg-secondary border border-primary/20 flex items-center justify-between gap-3"}>
    <p className={"font-body text-body-md text-on-secondary"}>
      {"Đã ẩn thành công: "}
      <strong>
        {"14 khoản chi riêng tư"}
      </strong>
      {", "}
      <strong>
        {"4 thông tin thành viên"}
      </strong>
      {" và "}
      <strong>
        {"2 mã đặt chỗ"}
      </strong>
      {". Nội dung dưới đây là bản mọi người sẽ thấy."}
    </p>
  </div>
  <article className={"bg-surface border border-border rounded-xl overflow-hidden"}>
    <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đà Lạt 4N3Đ"} className={"w-full h-56 object-cover"} loading={"lazy"} decoding={"async"} />
    <div className={"p-gutter-lg flex flex-col gap-gutter-md"}>
      <div className={"flex flex-wrap items-center gap-2"}>
        <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
          {"4 ngày 3 đêm"}
        </span>
        <span className={"px-2.5 py-0.5 rounded-full bg-accent-container text-on-accent-container font-mono text-label-sm tabular-nums"}>
          {"Ước tính ~3.800.000₫/người"}
        </span>
      </div>
      <h1 className={"font-headline text-headline-lg-mobile sm:text-headline-md text-on-surface"}>
        {"Đà Lạt săn mây & Cà phê đồi thông 4N3Đ (Chi phí tiết kiệm)"}
      </h1>
      <div className={"flex flex-col gap-2 pt-2"}>
        <h2 className={"font-title text-title-md text-on-surface"}>
          {"Tóm tắt các ngày được công khai"}
        </h2>
        <div className={"p-3 rounded-lg bg-background border border-border font-body text-body-md"}>
          <strong>
            {"Ngày 1:"}
          </strong>
          {" Trung tâm Đà Lạt – Bánh mì xíu mại Hoàng Diệu – Cà phê Túi Mơ To – Lẩu gà lá é"}
        </div>
        <div className={"p-3 rounded-lg bg-background border border-border font-body text-body-md"}>
          <strong>
            {"Ngày 2:"}
          </strong>
          {" Đồi chè Cầu Đất săn mây – Thác Datanla – Chợ đêm Đà Lạt"}
        </div>
      </div>
      <div className={"flex items-center justify-end gap-2 pt-3 border-t border-border"}>
        <Link href={"/screens/com-06"} className={"px-4 py-2 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"}>
          {"Chỉnh sửa thêm"}
        </Link>
        <Link href={"/screens/com-03"} className={"px-5 py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
          {"Xác nhận xuất bản"}
        </Link>
      </div>
    </div>
  </article>
</main>

    </div>
  );
}
