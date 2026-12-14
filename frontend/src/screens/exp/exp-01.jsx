
export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"exp-01"}>



<main className={"flex-1 max-w-[1160px] w-full mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-xl"}>
  <section className={"relative h-72 sm:h-80 rounded-xl overflow-hidden"}>
    <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Cẩm nang du lịch Đà Lạt"} className={"w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
    <div className={"absolute inset-0 bg-gradient-to-t from-on-surface/90 via-on-surface/75 to-on-surface/35"}></div>
    <div className={"absolute bottom-6 left-6 right-6"}>
      <span className={"px-2.5 py-1 rounded-full bg-surface text-on-surface font-label text-label-sm"}>
        {"Cẩm nang tỉnh thành • Lâm Đồng"}
      </span>
      <h1 className={"font-headline text-headline-lg-mobile sm:text-headline-lg text-surface mt-2"}>
        {"Đà Lạt — Thành phố ngàn hoa & sương mù"}
      </h1>
      <p className={"font-body text-body-md sm:text-body-lg text-surface mt-1"}>
        {"Thời điểm lý tưởng: Tháng 11 – Tháng 4 • Phù hợp cặp đôi, nhóm bạn và gia đình"}
      </p>
    </div>
  </section>
  <div className={"grid grid-cols-1 md:grid-cols-3 gap-gutter-lg"}>
    <article className={"bg-surface border border-border rounded-xl p-gutter-lg"}>
      <h2 className={"font-title text-title-lg text-on-surface mb-2"}>
        {"Thời tiết & Di chuyển"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Nhiệt độ trung bình 15–24°C. Có thể bay đến sân bay Liên Khương hoặc đi xe giường nằm từ TP.HCM (6–7 giờ)."}
      </p>
    </article>
    <article className={"bg-surface border border-border rounded-xl p-gutter-lg"}>
      <h2 className={"font-title text-title-lg text-on-surface mb-2"}>
        {"Khu vực lưu trú gợi ý"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Phường 1 thuận tiện dạo chợ đêm; Phường 3 & Phường 4 yên tĩnh với nhiều homestay rừng thông."}
      </p>
    </article>
    <article className={"bg-surface border border-border rounded-xl p-gutter-lg"}>
      <h2 className={"font-title text-title-lg text-on-surface mb-2"}>
        {"Ẩm thực đặc trưng"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Bánh mì xíu mại, bánh căn, lẩu gà lá é, sữa đậu nành nóng và các món nướng vào buổi tối."}
      </p>
    </article>
  </div>
</main>

    </div>
  );
}
