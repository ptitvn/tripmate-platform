import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"mob-02"}>

<header className={"sticky top-0 z-20 h-14 bg-surface border-b border-border px-4 flex items-center justify-between"}>
  <Link href={"/screens/mob-10"} className={"flex items-center gap-2"}>
    <span className={"w-8 h-8 rounded-md bg-primary text-on-primary flex items-center justify-center"}>
      <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
        {"explore"}
      </span>
    </span>
    <span className={"font-headline text-title-md text-on-surface"}>
      {"Khám phá"}
    </span>
  </Link>
  <Link href={"/screens/mob-05"} className={"px-3 py-1.5 rounded-md bg-secondary text-on-secondary font-label text-label-sm inline-flex items-center gap-1"}>
    <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
      {"map"}
    </span>
    <span>
      {"Bản đồ"}
    </span>
  </Link>
</header>

<main className={"flex-1 p-4 flex flex-col gap-4"}>
  <div className={"flex gap-2"}>
    <input type={"search"} aria-label={"Tìm điểm đến"} placeholder={"Tìm Đà Lạt, Phú Quốc, Hội An..."} className={"flex-1 rounded-md border border-border bg-surface px-3 py-2.5 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} />
    <button type={"button"} aria-label={"Mở bộ lọc"} className={"w-11 h-11 rounded-md border border-border bg-surface flex items-center justify-center text-on-surface shrink-0"} data-demo-action={"placeholder"}>
      <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
        {"tune"}
      </span>
    </button>
  </div>
  <div className={"flex gap-2 overflow-x-auto pb-1"}>
    <span className={"px-3 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-sm shrink-0"}>
      {"Tất cả"}
    </span>
    <span className={"px-3 py-1.5 rounded-full bg-surface border border-border font-label text-label-sm shrink-0"}>
      {"Biển đảo"}
    </span>
    <span className={"px-3 py-1.5 rounded-full bg-surface border border-border font-label text-label-sm shrink-0"}>
      {"Cao nguyên"}
    </span>
    <span className={"px-3 py-1.5 rounded-full bg-surface border border-border font-label text-label-sm shrink-0"}>
      {"Di sản"}
    </span>
    <span className={"px-3 py-1.5 rounded-full bg-surface border border-border font-label text-label-sm shrink-0"}>
      {"Ẩm thực"}
    </span>
  </div>
  <section className={"flex flex-col gap-3"}>
    <Link href={"/screens/mob-03"} className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đà Lạt"} className={"w-full h-44 object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"p-3.5 flex flex-col gap-1"}>
        <div className={"flex items-center justify-between"}>
          <h2 className={"font-title text-title-md text-on-surface"}>
            {"Đà Lạt • Lâm Đồng"}
          </h2>
          <span className={"font-mono text-label-sm text-accent-text"}>
            {"4.8 ★"}
          </span>
        </div>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Săn mây, rừng thông, cà phê chill & ẩm thực đêm."}
        </p>
      </div>
    </Link>
    <Link href={"/screens/mob-04"} className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrAgWRnRW6e8BzgSc-kjmjT2WwyXhYuPTxjYft95XEXSypntPfPsRcyk8niuw1NGM00LDWlcJfu1QBRuajzyXbVA7Id2yIg06SOjSSChlk4B2b4LmkbSCjX6UcztDMJbVdpmbKPoNWZljOawx56ZzCUEKBwMEk9KXhBTA3MCClN3xHHhaOLjQAs5BmemPujl2Bf6qB3hkr3OLRcbt2QlTKCo-_4IQH7lwOwsa_IS0AakmlhVsg"} alt={"Phố cổ Hội An"} className={"w-full h-44 object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"p-3.5 flex flex-col gap-1"}>
        <div className={"flex items-center justify-between"}>
          <h2 className={"font-title text-title-md text-on-surface"}>
            {"Phố cổ Hội An • Quảng Nam"}
          </h2>
          <span className={"font-mono text-label-sm text-accent-text"}>
            {"4.9 ★"}
          </span>
        </div>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Phố đèn lồng, sông Hoài và ẩm thực đặc sản miền Trung."}
        </p>
      </div>
    </Link>
    <Link href={"/screens/mob-03"} className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrA_fuKEAGyiw5BWY8FhNNvlnoyuJex4nhnQkVhcYLDmqR4YSbj7kQNGXBBeoeGt9MrFxAQx6osnJZxt4ED4Iue0YRatDpYyPdmJer3u3OhPkVTyjQx9NTupPWk46adQurD4qTU_I2_vCGAdNxgy5mHi8T-zHGBS_frcN7j144CxEi1MEjdG6I6BHuAdIGcX8-urLYcXAQFDUWmAkPVYK4GIz6EtABF2Qf4K25sKM5CDvWf1bfkc"} alt={"Hà Giang"} className={"w-full h-44 object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"p-3.5 flex flex-col gap-1"}>
        <div className={"flex items-center justify-between"}>
          <h2 className={"font-title text-title-md text-on-surface"}>
            {"Cao nguyên đá Hà Giang"}
          </h2>
          <span className={"font-mono text-label-sm text-accent-text"}>
            {"4.9 ★"}
          </span>
        </div>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Đèo Mã Pí Lèng, sông Nho Quế và bản làng vùng cao."}
        </p>
      </div>
    </Link>
  </section>
</main>

    </div>
  );
}
