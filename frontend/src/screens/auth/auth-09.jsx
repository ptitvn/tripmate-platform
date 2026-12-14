import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"auth-09"}>

<header className={"bg-surface border-b border-border"}>
  <div className={"max-w-[960px] mx-auto px-gutter-md h-16 flex items-center justify-between"}>
    <div className={"flex items-center gap-2.5"}>
      <span className={"w-8 h-8 rounded-md bg-primary text-on-primary flex items-center justify-center"}>
        <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
          {"explore"}
        </span>
      </span>
      <span className={"font-headline text-title-md text-on-surface"}>
        {"TripMate AI"}
      </span>
    </div>
    <Link href={"/dashboard"} className={"font-label text-label-lg text-on-surface-muted hover:text-on-surface"}>
      {"Bỏ qua bước này"}
    </Link>
  </div>
</header>

<main className={"flex-1 max-w-[960px] w-full mx-auto px-gutter-md py-gutter-xl flex flex-col gap-gutter-xl"}>
  <div className={"flex flex-col gap-2 text-center max-w-xl mx-auto"}>
    <span className={"self-center px-3 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-md"}>
      {"Cá nhân hóa trải nghiệm"}
    </span>
    <h1 className={"font-headline text-headline-lg-mobile lg:text-headline-md text-on-surface"}>
      {"Chào Minh Anh! Gu du lịch của bạn là gì?"}
    </h1>
    <p className={"font-body text-body-md text-on-surface-muted"}>
      {"Chọn sở thích và điểm đến mơ ước để TripMate AI gợi ý lịch trình chuẩn xác hơn."}
    </p>
  </div>
  <section className={"bg-surface border border-border rounded-xl p-gutter-xl flex flex-col gap-gutter-lg"}>
    <div className={"flex flex-col gap-gutter-sm"}>
      <h2 className={"font-title text-title-md text-on-surface"}>
        {"1. Bạn thường đi du lịch cùng ai?"}
      </h2>
      <div className={"grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm"}>
        <button type={"button"} className={"p-3 rounded-lg bg-secondary border-2 border-primary text-on-secondary font-label text-label-lg"} data-demo-action={"placeholder"}>
          {"Nhóm bạn"}
        </button>
        <button type={"button"} className={"p-3 rounded-lg bg-background border border-border text-on-surface hover:border-primary font-label text-label-lg"} data-demo-action={"placeholder"}>
          {"Cặp đôi"}
        </button>
        <button type={"button"} className={"p-3 rounded-lg bg-background border border-border text-on-surface hover:border-primary font-label text-label-lg"} data-demo-action={"placeholder"}>
          {"Solo (Một mình)"}
        </button>
        <button type={"button"} className={"p-3 rounded-lg bg-background border border-border text-on-surface hover:border-primary font-label text-label-lg"} data-demo-action={"placeholder"}>
          {"Gia đình"}
        </button>
      </div>
    </div>
    <div className={"flex flex-col gap-gutter-sm"}>
      <h2 className={"font-title text-title-md text-on-surface"}>
        {"2. Hoạt động yêu thích"}
      </h2>
      <div className={"flex flex-wrap gap-2"}>
        <button type={"button"} className={"px-3.5 py-2 rounded-full bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Săn mây & Thiên nhiên"}
        </button>
        <button type={"button"} className={"px-3.5 py-2 rounded-full bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Ẩm thực đường phố"}
        </button>
        <button type={"button"} className={"px-3.5 py-2 rounded-full bg-background border border-border text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Biển đảo nghỉ dưỡng"}
        </button>
        <button type={"button"} className={"px-3.5 py-2 rounded-full bg-background border border-border text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Phố cổ & Văn hóa"}
        </button>
        <button type={"button"} className={"px-3.5 py-2 rounded-full bg-background border border-border text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Cà phê đẹp"}
        </button>
      </div>
    </div>
    <div className={"flex flex-col gap-gutter-sm"}>
      <h2 className={"font-title text-title-md text-on-surface"}>
        {"3. Điểm đến muốn ghé thăm sắp tới"}
      </h2>
      <div className={"grid grid-cols-2 sm:grid-cols-3 gap-gutter-md"}>
        <div className={"rounded-lg border-2 border-primary overflow-hidden bg-surface"}>
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đà Lạt"} className={"w-full h-24 object-cover"} loading={"lazy"} decoding={"async"} />
          <p className={"p-2.5 font-label text-label-lg text-primary"}>
            {"Đà Lạt"}
          </p>
        </div>
        <div className={"rounded-lg border border-border overflow-hidden bg-surface"}>
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrA_fuKEAGyiw5BWY8FhNNvlnoyuJex4nhnQkVhcYLDmqR4YSbj7kQNGXBBeoeGt9MrFxAQx6osnJZxt4ED4Iue0YRatDpYyPdmJer3u3OhPkVTyjQx9NTupPWk46adQurD4qTU_I2_vCGAdNxgy5mHi8T-zHGBS_frcN7j144CxEi1MEjdG6I6BHuAdIGcX8-urLYcXAQFDUWmAkPVYK4GIz6EtABF2Qf4K25sKM5CDvWf1bfkc"} alt={"Hà Giang"} className={"w-full h-24 object-cover"} loading={"lazy"} decoding={"async"} />
          <p className={"p-2.5 font-label text-label-lg text-on-surface"}>
            {"Hà Giang"}
          </p>
        </div>
        <div className={"rounded-lg border border-border overflow-hidden bg-surface"}>
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrAgWRnRW6e8BzgSc-kjmjT2WwyXhYuPTxjYft95XEXSypntPfPsRcyk8niuw1NGM00LDWlcJfu1QBRuajzyXbVA7Id2yIg06SOjSSChlk4B2b4LmkbSCjX6UcztDMJbVdpmbKPoNWZljOawx56ZzCUEKBwMEk9KXhBTA3MCClN3xHHhaOLjQAs5BmemPujl2Bf6qB3hkr3OLRcbt2QlTKCo-_4IQH7lwOwsa_IS0AakmlhVsg"} alt={"Hội An"} className={"w-full h-24 object-cover"} loading={"lazy"} decoding={"async"} />
          <p className={"p-2.5 font-label text-label-lg text-on-surface"}>
            {"Hội An"}
          </p>
        </div>
      </div>
    </div>
    <div className={"pt-gutter-md border-t border-border flex items-center justify-end gap-gutter-sm"}>
      <Link href={"/trips/new"} className={"px-gutter-lg py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
        {"\n          Hoàn tất & Tạo chuyến đi đầu tiên\n        "}
      </Link>
    </div>
  </section>
</main>

    </div>
  );
}
