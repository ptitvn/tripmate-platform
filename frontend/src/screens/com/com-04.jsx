import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"com-04"}>



<main className={"flex-1 max-w-[880px] w-full mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg"}>
  <article className={"bg-surface border border-border rounded-xl overflow-hidden"}>
    <img src={"https://lh3.googleusercontent.com/aida/ALJJyrAgWRnRW6e8BzgSc-kjmjT2WwyXhYuPTxjYft95XEXSypntPfPsRcyk8niuw1NGM00LDWlcJfu1QBRuajzyXbVA7Id2yIg06SOjSSChlk4B2b4LmkbSCjX6UcztDMJbVdpmbKPoNWZljOawx56ZzCUEKBwMEk9KXhBTA3MCClN3xHHhaOLjQAs5BmemPujl2Bf6qB3hkr3OLRcbt2QlTKCo-_4IQH7lwOwsa_IS0AakmlhVsg"} alt={"Phố cổ Hội An lúc hoàng hôn"} className={"w-full h-72 object-cover"} loading={"lazy"} decoding={"async"} />
    <div className={"p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-md"}>
      <div className={"flex flex-wrap items-center gap-2"}>
        <span className={"px-2.5 py-0.5 rounded-full bg-accent-container text-on-accent-container font-label text-label-sm"}>
          {"Nhật ký hành trình"}
        </span>
        <span className={"font-body text-body-md text-on-surface-muted"}>
          {"Hội An • 6 phút đọc • 18/11/2026"}
        </span>
      </div>
      <h1 className={"font-headline text-headline-lg-mobile sm:text-headline-md text-on-surface"}>
        {"48 giờ chậm rãi ở Hội An: Từ cà phê sáng đến đèn lồng phố Hội"}
      </h1>
      <div className={"flex items-center justify-between py-3 border-y border-border"}>
        <Link href={"/screens/com-09"} className={"flex items-center gap-2.5"}>
          <span className={"w-9 h-9 rounded-full bg-secondary text-on-secondary font-label text-label-md flex items-center justify-center"}>
            {"HN"}
          </span>
          <div>
            <p className={"font-label text-label-lg text-on-surface"}>
              {"Hoàng Nam"}
            </p>
            <p className={"font-body text-body-md text-on-surface-muted"}>
              {"Tác giả du lịch trải nghiệm"}
            </p>
          </div>
        </Link>
        <div className={"flex items-center gap-3 font-label text-label-md text-on-surface-muted tabular-nums"}>
          <span>
            {"♥ 312"}
          </span>
          <span>
            {"💬 28"}
          </span>
        </div>
      </div>
      <div className={"flex flex-col gap-4 font-body text-body-lg text-on-surface max-w-prose"}>
        <p>
          {"Hội An đẹp nhất vào khoảng 6 giờ sáng, khi các con hẻm vàng còn vắng tiếng bước chân và mùi cà phê phin bắt đầu lan nhẹ từ những quán nhỏ ven sông Hoài."}
        </p>
        <p>
          {"Thay vì chỉ đi dạo vào buổi tối đông đúc, bạn hãy thử đạp xe qua làng rau Trà Quế buổi sớm, thưởng thức tô cao lầu nóng hổi rồi ghé một xưởng làm đèn lồng thủ công."}
        </p>
      </div>
      <section className={"pt-gutter-md border-t border-border flex flex-col gap-3"}>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Bình luận từ cộng đồng (28)"}
        </h2>
        <div className={"flex flex-col sm:flex-row gap-2"}>
          <input type={"text"} placeholder={"Đăng nhập để viết bình luận hoặc hỏi tác giả..."} className={"flex-1 px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} />
          <Link href={"/login"} className={"px-4 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md text-center shrink-0"}>
            {"Đăng nhập để bình luận"}
          </Link>
        </div>
      </section>
    </div>
  </article>
</main>

    </div>
  );
}
