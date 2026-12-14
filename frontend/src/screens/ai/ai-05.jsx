import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"ai-05"}>



<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl max-w-[1040px] w-full mx-auto flex flex-col gap-gutter-lg"}>
    <div>
      <h1 className={"font-headline text-headline-md text-on-surface"}>
        {"Lịch sử đề xuất của TripMate AI"}
      </h1>
      <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
        {"Xem lại các bản nháp AI đã tạo trước đây, chỉnh sửa hoặc chuyển thành chuyến đi chính thức."}
      </p>
    </div>
    <section className={"bg-surface border border-border rounded-xl overflow-hidden divide-y divide-border"}>
      <div className={"p-gutter-md flex flex-wrap items-center justify-between gap-4"}>
        <div className={"flex items-center gap-3"}>
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đà Lạt"} className={"w-16 h-16 rounded-lg object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
          <div>
            <div className={"flex items-center gap-2"}>
              <h2 className={"font-title text-title-md text-on-surface"}>
                {"Đà Lạt 4N3Đ — Săn mây & Ẩm thực"}
              </h2>
              <span className={"px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
                {"Đã lưu"}
              </span>
            </div>
            <p className={"font-body text-body-md text-on-surface-muted mt-0.5"}>
              {"4 người • Ngân sách ước tính 16.400.000₫ • Tạo ngày 02/06/2026"}
            </p>
          </div>
        </div>
        <div className={"flex items-center gap-2"}>
          <Link href={"/screens/ai-03"} className={"px-3.5 py-2 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"}>
            {"Mở kết quả"}
          </Link>
        </div>
      </div>
      <div className={"p-gutter-md flex flex-wrap items-center justify-between gap-4"}>
        <div className={"flex items-center gap-3"}>
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrAgWRnRW6e8BzgSc-kjmjT2WwyXhYuPTxjYft95XEXSypntPfPsRcyk8niuw1NGM00LDWlcJfu1QBRuajzyXbVA7Id2yIg06SOjSSChlk4B2b4LmkbSCjX6UcztDMJbVdpmbKPoNWZljOawx56ZzCUEKBwMEk9KXhBTA3MCClN3xHHhaOLjQAs5BmemPujl2Bf6qB3hkr3OLRcbt2QlTKCo-_4IQH7lwOwsa_IS0AakmlhVsg"} alt={"Hội An"} className={"w-16 h-16 rounded-lg object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
          <div>
            <div className={"flex items-center gap-2"}>
              <h2 className={"font-title text-title-md text-on-surface"}>
                {"Đà Nẵng – Hội An 3N2Đ"}
              </h2>
              <span className={"px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
                {"Bản nháp"}
              </span>
            </div>
            <p className={"font-body text-body-md text-on-surface-muted mt-0.5"}>
              {"2 người • Ngân sách ước tính 9.200.000₫ • Tạo ngày 28/05/2026"}
            </p>
          </div>
        </div>
        <div className={"flex items-center gap-2"}>
          <Link href={"/screens/ai-03"} className={"px-3.5 py-2 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"}>
            {"Mở kết quả"}
          </Link>
        </div>
      </div>
      <div className={"p-gutter-md flex flex-wrap items-center justify-between gap-4"}>
        <div className={"flex items-center gap-3"}>
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrA_fuKEAGyiw5BWY8FhNNvlnoyuJex4nhnQkVhcYLDmqR4YSbj7kQNGXBBeoeGt9MrFxAQx6osnJZxt4ED4Iue0YRatDpYyPdmJer3u3OhPkVTyjQx9NTupPWk46adQurD4qTU_I2_vCGAdNxgy5mHi8T-zHGBS_frcN7j144CxEi1MEjdG6I6BHuAdIGcX8-urLYcXAQFDUWmAkPVYK4GIz6EtABF2Qf4K25sKM5CDvWf1bfkc"} alt={"Hà Giang"} className={"w-16 h-16 rounded-lg object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
          <div>
            <div className={"flex items-center gap-2"}>
              <h2 className={"font-title text-title-md text-on-surface"}>
                {"Hà Giang Loop 4N3Đ (Xe máy)"}
              </h2>
              <span className={"px-2 py-0.5 rounded-full bg-error-container text-on-error-container font-label text-label-sm"}>
                {"Lỗi kết nối"}
              </span>
            </div>
            <p className={"font-body text-body-md text-on-surface-muted mt-0.5"}>
              {"4 người • Không trừ lượt AI • Thử ngày 20/05/2026"}
            </p>
          </div>
        </div>
        <div className={"flex items-center gap-2"}>
          <Link href={"/screens/ai-08"} className={"px-3.5 py-2 rounded-md bg-secondary text-on-secondary font-label text-label-md"}>
            {"Thử lại"}
          </Link>
        </div>
      </div>
    </section>
  </main>
</div>

    </div>
  );
}
