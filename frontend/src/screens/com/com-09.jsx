import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"com-09"}>



<main className={"flex-1 max-w-[1040px] w-full mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg"}>
  <section className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md"}>
    <div className={"flex items-center gap-4"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrD4NLQHt559AeNUSxi78X2x-Nhz9_bmIBgGvjxLmt8dE5RxJChnaluPfkD5U3n8b4lDgUCmu6itJPdlo-FfOBZTzxfNqCkkbbxibibDs2oWw0wM2Qc3ulk16hgmgbvuBRiKd639Pm_0KQPnIRKarJkE5XFi-sSNbrh63O1Kzvao2qX0AjeJ5iau1MBHUA38kTFL7Tfs3bmOTMqHqxfXmC8bW1ep00SUHP4CtDWs3mP0TWN946k"} alt={"Minh Anh"} className={"w-20 h-20 rounded-full object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
      <div>
        <h1 className={"font-headline text-headline-lg-mobile sm:text-headline-md text-on-surface"}>
          {"Minh Anh"}
        </h1>
        <p className={"font-body text-body-md text-on-surface-muted mt-0.5"}>
          {"Thích săn mây Tây Nguyên, cà phê specialty và các cung đường xe máy tiết kiệm."}
        </p>
        <div className={"flex flex-wrap items-center gap-4 mt-2 font-mono text-label-md text-on-surface tabular-nums"}>
          <span>
            {"14 lịch trình"}
          </span>
          <span>
            {"1.280 lượt sao chép"}
          </span>
          <span>
            {"420 người theo dõi"}
          </span>
        </div>
      </div>
    </div>
    <Link href={"/login"} className={"px-4 py-2 rounded-md bg-secondary text-on-secondary font-label text-label-md shrink-0"}>
      {"Theo dõi"}
    </Link>
  </section>
  <section className={"grid grid-cols-1 md:grid-cols-2 gap-gutter-lg"}>
    <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đà Lạt 4N3Đ"} className={"w-full h-44 object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"p-gutter-md flex flex-col gap-2"}>
        <div className={"flex justify-between font-label text-label-sm"}>
          <span className={"text-primary"}>
            {"4N3Đ • Đà Lạt"}
          </span>
          <span className={"font-mono tabular-nums"}>
            {"~3.800.000₫"}
          </span>
        </div>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          <Link href={"/screens/com-03"} className={"hover:text-primary"}>
            {"Đà Lạt săn mây & Cà phê đồi thông cho nhóm 4 người"}
          </Link>
        </h2>
      </div>
    </article>
    <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCWeok-rMCmXSFW01UWkz2BjKPxRWRpCPlk2DVPFSeJf1PHh9nHGhbcNUoITWddReyEyffRM6MKRyL1APq4GFOCzbqVUt55LNpg1vYKL45Oq4xTdaXpoFG6OQZDOZ8UcgMBc1haV9FWvQQxDaBB5p9rcInh_c2-2A73kRbBv31duKFZnyaiLrKhfE5uczzTZLmoEdP3mPDHA_lc_5Tb3ahL3ePyy4_QuuznS5YyNM-i06ax11s"} alt={"Đà Nẵng 3N2Đ"} className={"w-full h-44 object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"p-gutter-md flex flex-col gap-2"}>
        <div className={"flex justify-between font-label text-label-sm"}>
          <span className={"text-primary"}>
            {"3N2Đ • Đà Nẵng"}
          </span>
          <span className={"font-mono tabular-nums"}>
            {"~4.100.000₫"}
          </span>
        </div>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          <Link href={"/screens/com-03"} className={"hover:text-primary"}>
            {"Bản đồ ẩm thực Đà Nẵng & Đèo Hải Vân 3N2Đ"}
          </Link>
        </h2>
      </div>
    </article>
  </section>
</main>

    </div>
  );
}
