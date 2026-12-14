import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"com-08"}>



<main className={"flex-1 max-w-[1040px] w-full mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg"}>
  <div>
    <h1 className={"font-headline text-headline-lg-mobile sm:text-headline-md text-on-surface"}>
      {"Bài viết & Bản nháp của tôi"}
    </h1>
    <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
      {"Quản lý các lịch trình công khai, bài viết trải nghiệm và bản nháp đang viết dở."}
    </p>
  </div>
  <div className={"flex items-center gap-2 border-b border-border pb-2"}>
    <button type={"button"} className={"px-4 py-2 rounded-md bg-secondary text-on-secondary font-label text-label-md"} data-demo-action={"placeholder"}>
      {"Đã xuất bản (3)"}
    </button>
    <button type={"button"} className={"px-4 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
      {"Bản nháp (1)"}
    </button>
  </div>
  <section className={"flex flex-col gap-gutter-md"}>
    <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col sm:flex-row gap-4 items-start"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đà Lạt 4N3Đ"} className={"w-full sm:w-44 h-32 rounded-lg object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
      <div className={"flex-1 flex flex-col gap-2"}>
        <div className={"flex items-center justify-between gap-2"}>
          <span className={"px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
            {"Đã xuất bản • Lịch trình"}
          </span>
          <span className={"font-mono text-label-md text-on-surface-muted tabular-nums"}>
            {"284 thích • 142 sao chép"}
          </span>
        </div>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Đà Lạt săn mây & Cà phê đồi thông cho nhóm 4 người"}
        </h2>
        <div className={"flex items-center gap-2 pt-1"}>
          <Link href={"/screens/com-03"} className={"px-3 py-1.5 rounded-md bg-secondary text-on-secondary font-label text-label-md"}>
            {"Xem bài đăng"}
          </Link>
          <Link href={"/screens/com-06"} className={"px-3 py-1.5 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"}>
            {"Chỉnh sửa"}
          </Link>
        </div>
      </div>
    </article>
    <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col sm:flex-row gap-4 items-start"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCWeok-rMCmXSFW01UWkz2BjKPxRWRpCPlk2DVPFSeJf1PHh9nHGhbcNUoITWddReyEyffRM6MKRyL1APq4GFOCzbqVUt55LNpg1vYKL45Oq4xTdaXpoFG6OQZDOZ8UcgMBc1haV9FWvQQxDaBB5p9rcInh_c2-2A73kRbBv31duKFZnyaiLrKhfE5uczzTZLmoEdP3mPDHA_lc_5Tb3ahL3ePyy4_QuuznS5YyNM-i06ax11s"} alt={"Bản đồ ẩm thực Đà Nẵng"} className={"w-full sm:w-44 h-32 rounded-lg object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
      <div className={"flex-1 flex flex-col gap-2"}>
        <div className={"flex items-center justify-between gap-2"}>
          <span className={"px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm"}>
            {"Bản nháp • Bài viết"}
          </span>
          <span className={"font-body text-body-md text-on-surface-muted"}>
            {"Cập nhật hôm qua"}
          </span>
        </div>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Kinh nghiệm đi đèo Hải Vân bằng xe máy lúc bình minh"}
        </h2>
        <div className={"flex items-center gap-2 pt-1"}>
          <Link href={"/screens/com-05"} className={"px-3 py-1.5 rounded-md bg-primary text-on-primary font-label text-label-md"}>
            {"Viết tiếp"}
          </Link>
        </div>
      </div>
    </article>
  </section>
</main>

    </div>
  );
}
