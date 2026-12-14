import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"user-05"}>



<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl max-w-[1200px] w-full mx-auto flex flex-col gap-gutter-lg"}>
    <div className={"flex flex-wrap items-center justify-between gap-gutter-md"}>
      <div>
        <h1 className={"font-headline text-headline-sm text-on-surface"}>
          {"Bộ sưu tập địa điểm yêu thích (6)"}
        </h1>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Lưu nhanh các điểm đến, quán ăn và homestay bạn muốn ghé trong các chuyến đi tới."}
        </p>
      </div>
      <div className={"flex flex-wrap gap-2"}>
        <button type={"button"} className={"px-3.5 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Tất cả (6)"}
        </button>
        <button type={"button"} className={"px-3.5 py-1.5 rounded-full bg-surface border border-border text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Lâm Đồng (2)"}
        </button>
        <button type={"button"} className={"px-3.5 py-1.5 rounded-full bg-surface border border-border text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Miền Bắc (2)"}
        </button>
        <button type={"button"} className={"px-3.5 py-1.5 rounded-full bg-surface border border-border text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Biển đảo (2)"}
        </button>
      </div>
    </div>
    <section className={"grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-lg items-stretch"}>
      <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col h-full"}>
        <div className={"relative h-44"}>
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đồi chè Cầu Đất"} className={"w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
          <button type={"button"} aria-label={"Bỏ yêu thích"} className={"absolute top-3 right-3 w-9 h-9 rounded-full bg-surface text-error flex items-center justify-center shadow-sm"} data-demo-action={"placeholder"}>
            <span className={"material-symbols-outlined text-[20px]"} style={{"fontVariationSettings": "\"FILL\" 1"}} aria-hidden={"true"}>
              {"favorite"}
            </span>
          </button>
        </div>
        <div className={"p-gutter-md flex-1 flex flex-col gap-2"}>
          <span className={"font-label text-label-md text-primary"}>
            {"Đà Lạt • Săn mây"}
          </span>
          <h2 className={"font-title text-title-md text-on-surface"}>
            {"Đồi chè Cầu Đất Farm"}
          </h2>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"4.9 ★ (328) • Thích hợp đi từ 05:30 sáng."}
          </p>
          <div className={"mt-auto pt-3 border-t border-border flex items-center justify-between"}>
            <Link href={"/itinerary"} className={"font-label text-label-md text-primary hover:text-primary-hover"}>
              {"+ Thêm vào chuyến đi"}
            </Link>
            <Link href={"/explore/destination"} className={"font-label text-label-md text-on-surface-muted hover:text-on-surface"}>
              {"Chi tiết"}
            </Link>
          </div>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col h-full"}>
        <div className={"relative h-44"}>
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrA_fuKEAGyiw5BWY8FhNNvlnoyuJex4nhnQkVhcYLDmqR4YSbj7kQNGXBBeoeGt9MrFxAQx6osnJZxt4ED4Iue0YRatDpYyPdmJer3u3OhPkVTyjQx9NTupPWk46adQurD4qTU_I2_vCGAdNxgy5mHi8T-zHGBS_frcN7j144CxEi1MEjdG6I6BHuAdIGcX8-urLYcXAQFDUWmAkPVYK4GIz6EtABF2Qf4K25sKM5CDvWf1bfkc"} alt={"Đèo Mã Pí Lèng"} className={"w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
          <button type={"button"} aria-label={"Bỏ yêu thích"} className={"absolute top-3 right-3 w-9 h-9 rounded-full bg-surface text-error flex items-center justify-center shadow-sm"} data-demo-action={"placeholder"}>
            <span className={"material-symbols-outlined text-[20px]"} style={{"fontVariationSettings": "\"FILL\" 1"}} aria-hidden={"true"}>
              {"favorite"}
            </span>
          </button>
        </div>
        <div className={"p-gutter-md flex-1 flex flex-col gap-2"}>
          <span className={"font-label text-label-md text-primary"}>
            {"Hà Giang • Phượt cảnh đẹp"}
          </span>
          <h2 className={"font-title text-title-md text-on-surface"}>
            {"Hẻm Tu Sản & Sông Nho Quế"}
          </h2>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"4.9 ★ (890) • Mùa đẹp nhất: Tháng 10 – Tháng 3."}
          </p>
          <div className={"mt-auto pt-3 border-t border-border flex items-center justify-between"}>
            <Link href={"/trips/new"} className={"font-label text-label-md text-primary hover:text-primary-hover"}>
              {"+ Tạo chuyến đi mới"}
            </Link>
            <Link href={"/explore/destination"} className={"font-label text-label-md text-on-surface-muted hover:text-on-surface"}>
              {"Chi tiết"}
            </Link>
          </div>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col h-full"}>
        <div className={"relative h-44"}>
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrD2uCg0WLAQS3rKhwcUst-MPIMaGO9x2sw05nxC1-1ZRcBQABo8a4rFlHh3IRZ2IimmoKS1tdulY9lD3BxsiZmS1i-bczD0HIXBh9jL9omk61_yh67Mj_SB8AbZoBpuz8JpQuMiKFv5sqIk1pr0khL4hBlknrBvEz2deP0ITdBg4lFb24X9DIuYBDdW3tu1z1dmFXWw1E3bEHRG37_WlmvKOisESPlBmq6FwXCwLHA3Uco7puAzvg"} alt={"Vịnh Nha Trang"} className={"w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
          <button type={"button"} aria-label={"Bỏ yêu thích"} className={"absolute top-3 right-3 w-9 h-9 rounded-full bg-surface text-error flex items-center justify-center shadow-sm"} data-demo-action={"placeholder"}>
            <span className={"material-symbols-outlined text-[20px]"} style={{"fontVariationSettings": "\"FILL\" 1"}} aria-hidden={"true"}>
              {"favorite"}
            </span>
          </button>
        </div>
        <div className={"p-gutter-md flex-1 flex flex-col gap-2"}>
          <span className={"font-label text-label-md text-primary"}>
            {"Khánh Hòa • Biển đảo"}
          </span>
          <h2 className={"font-title text-title-md text-on-surface"}>
            {"Đảo Hòn Mun – Vịnh Nha Trang"}
          </h2>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"4.7 ★ (512) • Lặn ngắm san hô & chèo SUP."}
          </p>
          <div className={"mt-auto pt-3 border-t border-border flex items-center justify-between"}>
            <Link href={"/trips/new"} className={"font-label text-label-md text-primary hover:text-primary-hover"}>
              {"+ Tạo chuyến đi mới"}
            </Link>
            <Link href={"/explore/destination"} className={"font-label text-label-md text-on-surface-muted hover:text-on-surface"}>
              {"Chi tiết"}
            </Link>
          </div>
        </div>
      </article>
    </section>
  </main>
</div>

    </div>
  );
}
