import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"exp-03"}>



<main className={"flex-1 max-w-[1200px] w-full mx-auto p-gutter-md lg:p-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start"}>
  <aside className={"lg:col-span-3 bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-4"}>
    <h2 className={"font-title text-title-md text-on-surface"}>
      {"Bộ lọc điểm đến"}
    </h2>
    <div>
      <label htmlFor={"exp-03-f-region"} className={"block font-label text-label-md text-on-surface mb-1"}>
        {"Vùng miền"}
      </label>
      <select id={"exp-03-f-region"} className={"w-full px-3 py-2 rounded-md bg-background border border-border font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Tất cả vùng miền"}>
        <option>
          {"Tất cả vùng miền"}
        </option>
        <option>
          {"Miền Bắc"}
        </option>
        <option>
          {"Miền Trung & Tây Nguyên"}
        </option>
        <option>
          {"Miền Nam & Đảo"}
        </option>
      </select>
    </div>
    <div>
      <label htmlFor={"exp-03-f-budget"} className={"block font-label text-label-md text-on-surface mb-1"}>
        {"Ngân sách tham khảo / ngày"}
      </label>
      <select id={"exp-03-f-budget"} className={"w-full px-3 py-2 rounded-md bg-background border border-border font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Dưới 1.500.000₫ / ngày"}>
        <option>
          {"Dưới 1.500.000₫ / ngày"}
        </option>
        <option>
          {"1.500.000₫ – 3.000.000₫ / ngày"}
        </option>
        <option>
          {"Trên 3.000.000₫ / ngày"}
        </option>
      </select>
    </div>
    <button type={"button"} className={"w-full py-2 rounded-md bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
      {"Áp dụng bộ lọc"}
    </button>
  </aside>
  <section className={"lg:col-span-9 flex flex-col gap-4"}>
    <h1 className={"font-headline text-headline-sm text-on-surface"}>
      {"Khám phá 3 điểm đến phù hợp"}
    </h1>
    <div className={"grid grid-cols-1 md:grid-cols-3 gap-gutter-md"}>
      <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đà Lạt"} className={"w-full h-40 object-cover"} loading={"lazy"} decoding={"async"} />
        <div className={"p-gutter-md flex-1 flex flex-col justify-between gap-2"}>
          <div>
            <h2 className={"font-title text-title-md text-on-surface"}>
              {"Đà Lạt, Lâm Đồng"}
            </h2>
            <p className={"font-body text-body-md text-on-surface-muted"}>
              {"Khí hậu mát mẻ • Săn mây & Ẩm thực"}
            </p>
          </div>
          <Link href={"/screens/exp-01"} className={"font-label text-label-md text-primary hover:underline"}>
            {"Xem cẩm nang →"}
          </Link>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrAgWRnRW6e8BzgSc-kjmjT2WwyXhYuPTxjYft95XEXSypntPfPsRcyk8niuw1NGM00LDWlcJfu1QBRuajzyXbVA7Id2yIg06SOjSSChlk4B2b4LmkbSCjX6UcztDMJbVdpmbKPoNWZljOawx56ZzCUEKBwMEk9KXhBTA3MCClN3xHHhaOLjQAs5BmemPujl2Bf6qB3hkr3OLRcbt2QlTKCo-_4IQH7lwOwsa_IS0AakmlhVsg"} alt={"Hội An"} className={"w-full h-40 object-cover"} loading={"lazy"} decoding={"async"} />
        <div className={"p-gutter-md flex-1 flex flex-col justify-between gap-2"}>
          <div>
            <h2 className={"font-title text-title-md text-on-surface"}>
              {"Phố cổ Hội An"}
            </h2>
            <p className={"font-body text-body-md text-on-surface-muted"}>
              {"Di sản văn hoá • Đèn lồng & Bờ biển"}
            </p>
          </div>
          <Link href={"/screens/exp-01"} className={"font-label text-label-md text-primary hover:underline"}>
            {"Xem cẩm nang →"}
          </Link>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrC6dFO2g00WzzHkDkwv_2LL6d-hEDpk8TAfrWDrzeEq_x82VYo5Cz7DqmffF0E6n_6jgiRvSHyGPwmOBJnAJZNYYNncimGRLCL4nNgjmAKSltGJ1x-a3FsJCCjmYvTu0pmv3TBTIYZ1EBzQ17awXCw5dd2xnHXq4xVrrZ5GjtNx11ZmGqDYXm_7w4W0wRo4o0LZUZ2VF6wGRT3FoaqBMlmwxktdY4DBo-z5qqFGBO_OV6rCrWiX"} alt={"Phú Quốc"} className={"w-full h-40 object-cover"} loading={"lazy"} decoding={"async"} />
        <div className={"p-gutter-md flex-1 flex flex-col justify-between gap-2"}>
          <div>
            <h2 className={"font-title text-title-md text-on-surface"}>
              {"Đảo Phú Quốc"}
            </h2>
            <p className={"font-body text-body-md text-on-surface-muted"}>
              {"Biển đảo • Nghỉ dưỡng & Lặn ngắm san hô"}
            </p>
          </div>
          <Link href={"/screens/exp-01"} className={"font-label text-label-md text-primary hover:underline"}>
            {"Xem cẩm nang →"}
          </Link>
        </div>
      </article>
    </div>
  </section>
</main>

    </div>
  );
}
