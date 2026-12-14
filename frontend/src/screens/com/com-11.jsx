import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"com-11"}>



<main className={"flex-1 max-w-[1040px] w-full mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg"}>
  <div>
    <h1 className={"font-headline text-headline-lg-mobile sm:text-headline-md text-on-surface"}>
      {"Nội dung cộng đồng đã lưu"}
    </h1>
    <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
      {"Các lịch trình và bài viết trải nghiệm bạn đã đánh dấu để tham khảo cho chuyến đi sắp tới."}
    </p>
  </div>
  <section className={"grid grid-cols-1 md:grid-cols-2 gap-gutter-lg"}>
    <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrA_fuKEAGyiw5BWY8FhNNvlnoyuJex4nhnQkVhcYLDmqR4YSbj7kQNGXBBeoeGt9MrFxAQx6osnJZxt4ED4Iue0YRatDpYyPdmJer3u3OhPkVTyjQx9NTupPWk46adQurD4qTU_I2_vCGAdNxgy5mHi8T-zHGBS_frcN7j144CxEi1MEjdG6I6BHuAdIGcX8-urLYcXAQFDUWmAkPVYK4GIz6EtABF2Qf4K25sKM5CDvWf1bfkc"} alt={"Hà Giang Loop"} className={"w-full h-44 object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"p-gutter-md flex flex-col gap-2"}>
        <div className={"flex justify-between font-label text-label-sm"}>
          <span className={"text-primary"}>
            {"Lịch trình • 3N2Đ"}
          </span>
          <span className={"font-mono tabular-nums"}>
            {"~4.200.000₫"}
          </span>
        </div>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          <Link href={"/screens/com-03"} className={"hover:text-primary"}>
            {"Cung đường Hà Giang: Mã Pí Lèng – Sông Nho Quế"}
          </Link>
        </h2>
        <div className={"flex items-center justify-between pt-2"}>
          <Link href={"/screens/com-03"} className={"px-3.5 py-1.5 rounded-md bg-primary text-on-primary font-label text-label-md"}>
            {"Sao chép lịch trình"}
          </Link>
          <button type={"button"} className={"px-3 py-1.5 rounded-md border border-border text-on-surface-muted hover:text-error font-label text-label-md"} data-demo-action={"placeholder"}>
            {"Bỏ lưu"}
          </button>
        </div>
      </div>
    </article>
    <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrAgWRnRW6e8BzgSc-kjmjT2WwyXhYuPTxjYft95XEXSypntPfPsRcyk8niuw1NGM00LDWlcJfu1QBRuajzyXbVA7Id2yIg06SOjSSChlk4B2b4LmkbSCjX6UcztDMJbVdpmbKPoNWZljOawx56ZzCUEKBwMEk9KXhBTA3MCClN3xHHhaOLjQAs5BmemPujl2Bf6qB3hkr3OLRcbt2QlTKCo-_4IQH7lwOwsa_IS0AakmlhVsg"} alt={"Hội An"} className={"w-full h-44 object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"p-gutter-md flex flex-col gap-2"}>
        <div className={"flex justify-between font-label text-label-sm"}>
          <span className={"text-accent-text"}>
            {"Bài viết • 6 phút đọc"}
          </span>
          <span>
            {"Tác giả: Hoàng Nam"}
          </span>
        </div>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          <Link href={"/screens/com-04"} className={"hover:text-primary"}>
            {"48 giờ chậm rãi ở Hội An: Từ cà phê sáng đến đèn lồng phố Hội"}
          </Link>
        </h2>
        <div className={"flex items-center justify-between pt-2"}>
          <Link href={"/screens/com-04"} className={"px-3.5 py-1.5 rounded-md bg-secondary text-on-secondary font-label text-label-md"}>
            {"Đọc bài viết"}
          </Link>
          <button type={"button"} className={"px-3 py-1.5 rounded-md border border-border text-on-surface-muted hover:text-error font-label text-label-md"} data-demo-action={"placeholder"}>
            {"Bỏ lưu"}
          </button>
        </div>
      </div>
    </article>
  </section>
</main>

    </div>
  );
}
