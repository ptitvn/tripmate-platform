
export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"adm-11"}>



<main className={"flex-1 max-w-[1120px] w-full mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg"}>
  <div>
    <h1 className={"font-headline text-headline-lg-mobile sm:text-headline-md text-on-surface"}>
      {"Thư viện hình ảnh & Media"}
    </h1>
    <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
      {"Kiểm duyệt ảnh bìa điểm đến, tối ưu dung lượng và gắn thẻ bản quyền."}
    </p>
  </div>
  <section className={"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md"}>
    <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đà Lạt"} className={"w-full h-36 object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"p-3 flex items-center justify-between font-label text-label-sm"}>
        <span>
          {"dest_dalat.jpg"}
        </span>
        <span className={"text-primary"}>
          {"Đã duyệt"}
        </span>
      </div>
    </article>
    <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrAgWRnRW6e8BzgSc-kjmjT2WwyXhYuPTxjYft95XEXSypntPfPsRcyk8niuw1NGM00LDWlcJfu1QBRuajzyXbVA7Id2yIg06SOjSSChlk4B2b4LmkbSCjX6UcztDMJbVdpmbKPoNWZljOawx56ZzCUEKBwMEk9KXhBTA3MCClN3xHHhaOLjQAs5BmemPujl2Bf6qB3hkr3OLRcbt2QlTKCo-_4IQH7lwOwsa_IS0AakmlhVsg"} alt={"Hội An"} className={"w-full h-36 object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"p-3 flex items-center justify-between font-label text-label-sm"}>
        <span>
          {"dest_hoian.jpg"}
        </span>
        <span className={"text-primary"}>
          {"Đã duyệt"}
        </span>
      </div>
    </article>
    <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrA_fuKEAGyiw5BWY8FhNNvlnoyuJex4nhnQkVhcYLDmqR4YSbj7kQNGXBBeoeGt9MrFxAQx6osnJZxt4ED4Iue0YRatDpYyPdmJer3u3OhPkVTyjQx9NTupPWk46adQurD4qTU_I2_vCGAdNxgy5mHi8T-zHGBS_frcN7j144CxEi1MEjdG6I6BHuAdIGcX8-urLYcXAQFDUWmAkPVYK4GIz6EtABF2Qf4K25sKM5CDvWf1bfkc"} alt={"Hà Giang"} className={"w-full h-36 object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"p-3 flex items-center justify-between font-label text-label-sm"}>
        <span>
          {"dest_hagiang.jpg"}
        </span>
        <span className={"text-primary"}>
          {"Đã duyệt"}
        </span>
      </div>
    </article>
    <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrC6dFO2g00WzzHkDkwv_2LL6d-hEDpk8TAfrWDrzeEq_x82VYo5Cz7DqmffF0E6n_6jgiRvSHyGPwmOBJnAJZNYYNncimGRLCL4nNgjmAKSltGJ1x-a3FsJCCjmYvTu0pmv3TBTIYZ1EBzQ17awXCw5dd2xnHXq4xVrrZ5GjtNx11ZmGqDYXm_7w4W0wRo4o0LZUZ2VF6wGRT3FoaqBMlmwxktdY4DBo-z5qqFGBO_OV6rCrWiX"} alt={"Phú Quốc"} className={"w-full h-36 object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"p-3 flex items-center justify-between font-label text-label-sm"}>
        <span>
          {"dest_phuquoc.jpg"}
        </span>
        <span className={"text-primary"}>
          {"Đã duyệt"}
        </span>
      </div>
    </article>
  </section>
</main>

    </div>
  );
}
