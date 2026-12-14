import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"com-02"}>



<main className={"flex-1 max-w-[1240px] w-full mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg"}>
  <div>
    <h1 className={"font-headline text-headline-lg-mobile sm:text-headline-md text-on-surface"}>
      {"Khám phá lịch trình du lịch công khai"}
    </h1>
    <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
      {"Lọc theo điểm đến, số ngày, ngân sách ước tính và phong cách chuyến đi."}
    </p>
  </div>
  <section className={"bg-surface border border-border rounded-xl p-gutter-md grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-sm"}>
    <input type={"search"} placeholder={"Tìm điểm đến, tiêu đề..."} className={"px-3.5 py-2 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} />
    <select aria-label={"Thời lượng"} className={"px-3.5 py-2 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
      <option>
        {"Mọi thời lượng"}
      </option>
      <option>
        {"2 ngày 1 đêm"}
      </option>
      <option>
        {"3 ngày 2 đêm"}
      </option>
      <option>
        {"4 ngày 3 đêm"}
      </option>
      <option>
        {"5 ngày trở lên"}
      </option>
    </select>
    <select aria-label={"Ngân sách ước tính"} className={"px-3.5 py-2 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
      <option>
        {"Mọi ngân sách"}
      </option>
      <option>
        {"Dưới 3.000.000₫"}
      </option>
      <option>
        {"3.000.000₫ - 6.000.000₫"}
      </option>
      <option>
        {"Trên 6.000.000₫"}
      </option>
    </select>
    <select aria-label={"Phong cách"} className={"px-3.5 py-2 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
      <option>
        {"Tất cả phong cách"}
      </option>
      <option>
        {"Nghỉ dưỡng"}
      </option>
      <option>
        {"Khám phá & Phượt"}
      </option>
      <option>
        {"Ẩm thực"}
      </option>
      <option>
        {"Gia đình"}
      </option>
    </select>
    <select aria-label={"Sắp xếp"} className={"px-3.5 py-2 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
      <option>
        {"Nhiều lượt sao chép nhất"}
      </option>
      <option>
        {"Mới nhất"}
      </option>
      <option>
        {"Được thích nhiều nhất"}
      </option>
    </select>
  </section>
  <section className={"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch"}>
    <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đà Lạt 4N3Đ"} className={"w-full h-44 object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"p-gutter-md flex-1 flex flex-col justify-between gap-3"}>
        <div className={"flex flex-col gap-2"}>
          <div className={"flex items-center justify-between"}>
            <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
              {"4N3Đ • Nhóm bạn"}
            </span>
            <span className={"font-mono text-label-md text-primary tabular-nums"}>
              {"~3.800.000₫"}
            </span>
          </div>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            <Link href={"/screens/com-03"} className={"hover:text-primary"}>
              {"Đà Lạt săn mây & Cà phê đồi thông"}
            </Link>
          </h2>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Tác giả: Minh Anh • 12 điểm đến"}
          </p>
        </div>
        <Link href={"/screens/com-03"} className={"w-full text-center px-3.5 py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"}>
          {"Xem chi tiết & Sao chép"}
        </Link>
      </div>
    </article>
    <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrD2uCg0WLAQS3rKhwcUst-MPIMaGO9x2sw05nxC1-1ZRcBQABo8a4rFlHh3IRZ2IimmoKS1tdulY9lD3BxsiZmS1i-bczD0HIXBh9jL9omk61_yh67Mj_SB8AbZoBpuz8JpQuMiKFv5sqIk1pr0khL4hBlknrBvEz2deP0ITdBg4lFb24X9DIuYBDdW3tu1z1dmFXWw1E3bEHRG37_WlmvKOisESPlBmq6FwXCwLHA3Uco7puAzvg"} alt={"Nha Trang 3N2Đ"} className={"w-full h-44 object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"p-gutter-md flex-1 flex flex-col justify-between gap-3"}>
        <div className={"flex flex-col gap-2"}>
          <div className={"flex items-center justify-between"}>
            <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
              {"3N2Đ • Cặp đôi"}
            </span>
            <span className={"font-mono text-label-md text-primary tabular-nums"}>
              {"~4.600.000₫"}
            </span>
          </div>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            <Link href={"/screens/com-03"} className={"hover:text-primary"}>
              {"Nha Trang lặn ngắm san hô & Tắm bùn"}
            </Link>
          </h2>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Tác giả: Thảo Vy • 9 điểm đến"}
          </p>
        </div>
        <Link href={"/screens/com-03"} className={"w-full text-center px-3.5 py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"}>
          {"Xem chi tiết & Sao chép"}
        </Link>
      </div>
    </article>
    <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCWeok-rMCmXSFW01UWkz2BjKPxRWRpCPlk2DVPFSeJf1PHh9nHGhbcNUoITWddReyEyffRM6MKRyL1APq4GFOCzbqVUt55LNpg1vYKL45Oq4xTdaXpoFG6OQZDOZ8UcgMBc1haV9FWvQQxDaBB5p9rcInh_c2-2A73kRbBv31duKFZnyaiLrKhfE5uczzTZLmoEdP3mPDHA_lc_5Tb3ahL3ePyy4_QuuznS5YyNM-i06ax11s"} alt={"Đà Nẵng - Hội An 4N3Đ"} className={"w-full h-44 object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"p-gutter-md flex-1 flex flex-col justify-between gap-3"}>
        <div className={"flex flex-col gap-2"}>
          <div className={"flex items-center justify-between"}>
            <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
              {"4N3Đ • Gia đình"}
            </span>
            <span className={"font-mono text-label-md text-primary tabular-nums"}>
              {"~5.200.000₫"}
            </span>
          </div>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            <Link href={"/screens/com-03"} className={"hover:text-primary"}>
              {"Đà Nẵng – Hội An – Bà Nà Hills trọn vẹn"}
            </Link>
          </h2>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Tác giả: Hoàng Nam • 14 điểm đến"}
          </p>
        </div>
        <Link href={"/screens/com-03"} className={"w-full text-center px-3.5 py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"}>
          {"Xem chi tiết & Sao chép"}
        </Link>
      </div>
    </article>
  </section>
</main>

    </div>
  );
}
