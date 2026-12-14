import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"mob-11"}>

<header className={"sticky top-0 z-20 h-14 bg-surface border-b border-border px-4 flex items-center justify-between"}>
  <Link href={"/screens/mob-10"} aria-label={"Quay lại"} className={"w-9 h-9 rounded-md border border-border flex items-center justify-center"}>
    <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
      {"arrow_back"}
    </span>
  </Link>
  <h1 className={"font-title text-title-md"}>
    {"Chuyến đi của tôi"}
  </h1>
  <Link href={"/screens/mob-12"} aria-label={"Tạo chuyến đi"} className={"w-9 h-9 rounded-md bg-primary text-on-primary flex items-center justify-center"}>
    <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
      {"add"}
    </span>
  </Link>
</header>

<main className={"flex-1 p-4 flex flex-col gap-4"}>
  <div className={"flex gap-2 overflow-x-auto pb-1"}>
    <span className={"px-3 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-sm shrink-0"}>
      {"Sắp tới (2)"}
    </span>
    <span className={"px-3 py-1.5 rounded-full bg-surface border border-border font-label text-label-sm shrink-0"}>
      {"Bản nháp (1)"}
    </span>
    <span className={"px-3 py-1.5 rounded-full bg-surface border border-border font-label text-label-sm shrink-0"}>
      {"Đã hoàn thành (3)"}
    </span>
  </div>
  <Link href={"/screens/mob-13"} className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
    <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đà Lạt"} className={"w-full h-36 object-cover"} loading={"lazy"} decoding={"async"} />
    <div className={"p-3.5 flex flex-col gap-1.5"}>
      <div className={"flex justify-between items-center"}>
        <h2 className={"font-title text-title-md"}>
          {"Đà Lạt Săn Mây 4N3Đ"}
        </h2>
        <span className={"font-mono text-label-sm text-primary"}>
          {"12tr₫"}
        </span>
      </div>
      <span className={"font-mono text-label-sm text-on-surface-muted"}>
        {"20/12 – 23/12/2026 • 4 thành viên"}
      </span>
    </div>
  </Link>
  <Link href={"/screens/mob-13"} className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
    <img src={"https://lh3.googleusercontent.com/aida/ALJJyrC6dFO2g00WzzHkDkwv_2LL6d-hEDpk8TAfrWDrzeEq_x82VYo5Cz7DqmffF0E6n_6jgiRvSHyGPwmOBJnAJZNYYNncimGRLCL4nNgjmAKSltGJ1x-a3FsJCCjmYvTu0pmv3TBTIYZ1EBzQ17awXCw5dd2xnHXq4xVrrZ5GjtNx11ZmGqDYXm_7w4W0wRo4o0LZUZ2VF6wGRT3FoaqBMlmwxktdY4DBo-z5qqFGBO_OV6rCrWiX"} alt={"Phú Quốc"} className={"w-full h-36 object-cover"} loading={"lazy"} decoding={"async"} />
    <div className={"p-3.5 flex flex-col gap-1.5"}>
      <div className={"flex justify-between items-center"}>
        <h2 className={"font-title text-title-md"}>
          {"Phú Quốc Nghỉ Dưỡng 4N3Đ"}
        </h2>
        <span className={"font-mono text-label-sm text-primary"}>
          {"18tr₫"}
        </span>
      </div>
      <span className={"font-mono text-label-sm text-on-surface-muted"}>
        {"10/01 – 13/01/2027 • 2 thành viên"}
      </span>
    </div>
  </Link>
</main>

    </div>
  );
}
