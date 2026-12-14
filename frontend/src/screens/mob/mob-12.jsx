import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"mob-12"}>

<header className={"sticky top-0 z-20 h-14 bg-surface border-b border-border px-4 flex items-center justify-between"}>
  <Link href={"/screens/mob-11"} aria-label={"Đóng"} className={"w-9 h-9 rounded-md border border-border flex items-center justify-center"}>
    <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
      {"close"}
    </span>
  </Link>
  <span className={"font-title text-title-md"}>
    {"Tạo chuyến đi • Bước 1/4"}
  </span>
  <span className={"font-mono text-label-sm text-primary"}>
    {"25%"}
  </span>
</header>

<main className={"flex-1 p-4 flex flex-col gap-4 pb-20"}>
  <div className={"h-1.5 w-full rounded-full bg-border overflow-hidden"}>
    <div className={"h-full w-1/4 bg-primary"}></div>
  </div>
  <h1 className={"font-headline text-headline-md text-on-surface"}>
    {"Bạn muốn đi đâu?"}
  </h1>
  <input type={"search"} aria-label={"Tìm điểm đến"} placeholder={"Nhập thành phố hoặc tỉnh thành..."} className={"rounded-md border border-border bg-surface px-3 py-2.5 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} />
  <div className={"grid grid-cols-2 gap-3"}>
    <button type={"button"} className={"text-left bg-surface border-2 border-primary rounded-xl overflow-hidden"} data-demo-action={"placeholder"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đà Lạt"} className={"w-full h-24 object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"p-2.5 font-title text-title-md text-primary"}>
        {"Đà Lạt"}
      </div>
    </button>
    <button type={"button"} className={"text-left bg-surface border border-border rounded-xl overflow-hidden"} data-demo-action={"placeholder"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrC6dFO2g00WzzHkDkwv_2LL6d-hEDpk8TAfrWDrzeEq_x82VYo5Cz7DqmffF0E6n_6jgiRvSHyGPwmOBJnAJZNYYNncimGRLCL4nNgjmAKSltGJ1x-a3FsJCCjmYvTu0pmv3TBTIYZ1EBzQ17awXCw5dd2xnHXq4xVrrZ5GjtNx11ZmGqDYXm_7w4W0wRo4o0LZUZ2VF6wGRT3FoaqBMlmwxktdY4DBo-z5qqFGBO_OV6rCrWiX"} alt={"Phú Quốc"} className={"w-full h-24 object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"p-2.5 font-title text-title-md"}>
        {"Phú Quốc"}
      </div>
    </button>
    <button type={"button"} className={"text-left bg-surface border border-border rounded-xl overflow-hidden"} data-demo-action={"placeholder"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCWeok-rMCmXSFW01UWkz2BjKPxRWRpCPlk2DVPFSeJf1PHh9nHGhbcNUoITWddReyEyffRM6MKRyL1APq4GFOCzbqVUt55LNpg1vYKL45Oq4xTdaXpoFG6OQZDOZ8UcgMBc1haV9FWvQQxDaBB5p9rcInh_c2-2A73kRbBv31duKFZnyaiLrKhfE5uczzTZLmoEdP3mPDHA_lc_5Tb3ahL3ePyy4_QuuznS5YyNM-i06ax11s"} alt={"Đà Nẵng"} className={"w-full h-24 object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"p-2.5 font-title text-title-md"}>
        {"Đà Nẵng"}
      </div>
    </button>
    <button type={"button"} className={"text-left bg-surface border border-border rounded-xl overflow-hidden"} data-demo-action={"placeholder"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrA_fuKEAGyiw5BWY8FhNNvlnoyuJex4nhnQkVhcYLDmqR4YSbj7kQNGXBBeoeGt9MrFxAQx6osnJZxt4ED4Iue0YRatDpYyPdmJer3u3OhPkVTyjQx9NTupPWk46adQurD4qTU_I2_vCGAdNxgy5mHi8T-zHGBS_frcN7j144CxEi1MEjdG6I6BHuAdIGcX8-urLYcXAQFDUWmAkPVYK4GIz6EtABF2Qf4K25sKM5CDvWf1bfkc"} alt={"Hà Giang"} className={"w-full h-24 object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"p-2.5 font-title text-title-md"}>
        {"Hà Giang"}
      </div>
    </button>
  </div>
</main>

<div className={"sticky bottom-0 bg-surface border-t border-border p-3"}>
  <Link href={"/screens/mob-13"} className={"block w-full py-3 rounded-md bg-primary text-on-primary text-center font-label text-label-lg"}>
    {"Tiếp tục: Chọn ngày đi →"}
  </Link>
</div>

    </div>
  );
}
