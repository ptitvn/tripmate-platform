
export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"exp-02"}>



<main className={"flex-1 max-w-[1160px] w-full mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg"}>
  <div>
    <span className={"font-label text-label-md text-primary"}>
      {"Đà Lạt • Điểm tham quan nổi bật"}
    </span>
    <h1 className={"font-headline text-headline-md text-on-surface mt-1"}>
      {"Đồi chè Cầu Đất & Thung lũng Săn mây"}
    </h1>
  </div>
  <section aria-label={"Thư viện ảnh"} className={"grid grid-cols-1 md:grid-cols-12 gap-3"}>
    <div className={"md:col-span-7 h-72 sm:h-96 rounded-xl overflow-hidden"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Toàn cảnh đồi chè Cầu Đất"} className={"w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
    </div>
    <div className={"md:col-span-5 grid grid-cols-2 gap-3 h-72 sm:h-96"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrClXwE8btIa0jFQ5AXMyu12cFhzCB2FUkcJwLTcVUh6o487KCpSfB5h5zg8CIjbpqQc5_cxfbdzO98LDS02U_KtlFGDKBF8SAfvGRJledW0gYkr4qrBbz2T2GfQ5IKe0JxzliH13ZabrctkK_tpnIpJ8WTi0CHfJtMcVjQKfiSTadGLws6tuxYn16IDUQU2NcO4yA-fcjjKeADA4wVzkccUDXgR5C9UYfY6JN8YNU2rHtCPqZ28jRsKB_iK-c35Ew"} alt={"Sương sớm trên đồi"} className={"w-full h-full object-cover rounded-xl"} loading={"lazy"} decoding={"async"} />
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrA_fuKEAGyiw5BWY8FhNNvlnoyuJex4nhnQkVhcYLDmqR4YSbj7kQNGXBBeoeGt9MrFxAQx6osnJZxt4ED4Iue0YRatDpYyPdmJer3u3OhPkVTyjQx9NTupPWk46adQurD4qTU_I2_vCGAdNxgy5mHi8T-zHGBS_frcN7j144CxEi1MEjdG6I6BHuAdIGcX8-urLYcXAQFDUWmAkPVYK4GIz6EtABF2Qf4K25sKM5CDvWf1bfkc"} alt={"Cảnh quan núi non"} className={"w-full h-full object-cover rounded-xl"} loading={"lazy"} decoding={"async"} />
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCWeok-rMCmXSFW01UWkz2BjKPxRWRpCPlk2DVPFSeJf1PHh9nHGhbcNUoITWddReyEyffRM6MKRyL1APq4GFOCzbqVUt55LNpg1vYKL45Oq4xTdaXpoFG6OQZDOZ8UcgMBc1haV9FWvQQxDaBB5p9rcInh_c2-2A73kRbBv31duKFZnyaiLrKhfE5uczzTZLmoEdP3mPDHA_lc_5Tb3ahL3ePyy4_QuuznS5YyNM-i06ax11s"} alt={"Góc chụp thiên nhiên"} className={"w-full h-full object-cover rounded-xl"} loading={"lazy"} decoding={"async"} />
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrAgWRnRW6e8BzgSc-kjmjT2WwyXhYuPTxjYft95XEXSypntPfPsRcyk8niuw1NGM00LDWlcJfu1QBRuajzyXbVA7Id2yIg06SOjSSChlk4B2b4LmkbSCjX6UcztDMJbVdpmbKPoNWZljOawx56ZzCUEKBwMEk9KXhBTA3MCClN3xHHhaOLjQAs5BmemPujl2Bf6qB3hkr3OLRcbt2QlTKCo-_4IQH7lwOwsa_IS0AakmlhVsg"} alt={"Không gian thư giãn"} className={"w-full h-full object-cover rounded-xl"} loading={"lazy"} decoding={"async"} />
    </div>
  </section>
  <section className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-3"}>
    <h2 className={"font-title text-title-lg text-on-surface"}>
      {"Thông tin tham quan"}
    </h2>
    <p className={"font-body text-body-md text-on-surface-muted"}>
      {"Cách trung tâm Đà Lạt khoảng 25 km về phía Đông Nam. Du khách thường xuất phát từ 05:00 sáng để ngắm biển mây và thưởng thức trà nóng tại khu vực đồi chè."}
    </p>
  </section>
</main>

    </div>
  );
}
