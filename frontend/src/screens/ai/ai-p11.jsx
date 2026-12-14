import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"ai-p11"}>



<main className={"flex-1 max-w-[1360px] w-full mx-auto p-6 lg:p-10 flex flex-col gap-6"}>
  <div className={"bg-warning-container/60 border border-warning/30 rounded-xl p-3.5 flex items-center gap-3 text-on-warning-container font-body text-body-md"}>
    <span className={"material-symbols-outlined text-[20px] shrink-0"} aria-hidden={"true"}>
      {"auto_awesome"}
    </span>
    <span>
      {"Mọi mức chi phí và thời gian di chuyển dưới đây là ước tính do AI tổng hợp dựa trên sở thích của bạn; bạn có thể tùy chỉnh miễn phí sau khi chọn."}
    </span>
  </div>
  <div className={"grid grid-cols-1 lg:grid-cols-3 gap-6"}>
    <article className={"bg-surface border-2 border-primary rounded-xl overflow-hidden flex flex-col"}>
      <div className={"relative h-48"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Phương án A - Nghỉ dưỡng và chữa lành"} className={"w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
        <span className={"absolute top-3 left-3 px-3 py-1 rounded-full bg-primary text-on-primary font-label text-label-sm"}>
          {"Phù hợp nhất với ưu tiên của bạn"}
        </span>
      </div>
      <div className={"p-5 flex-1 flex flex-col gap-3.5"}>
        <div>
          <span className={"font-label text-label-sm text-primary"}>
            {"Phương án A"}
          </span>
          <h2 className={"font-headline text-headline-sm mt-0.5"}>
            {"Nghỉ dưỡng và chữa lành"}
          </h2>
          <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
            {"Tập trung đồi thông yên tĩnh, cà phê ngắm mây buổi sáng và thời gian nghỉ ngơi thư thái."}
          </p>
        </div>
        <div className={"grid grid-cols-2 gap-2 p-3 rounded-lg bg-background font-mono text-label-md tabular-nums"}>
          <div>
            <span className={"block font-label text-label-sm text-on-surface-muted"}>
              {"Tổng ước tính"}
            </span>
            <strong className={"text-primary"}>
              {"12.800.000₫"}
            </strong>
          </div>
          <div>
            <span className={"block font-label text-label-sm text-on-surface-muted"}>
              {"Mỗi người"}
            </span>
            <strong>
              {"3.200.000₫"}
            </strong>
          </div>
          <div>
            <span className={"block font-label text-label-sm text-on-surface-muted"}>
              {"Thời lượng"}
            </span>
            <span>
              {"4 ngày · 11 điểm"}
            </span>
          </div>
          <div>
            <span className={"block font-label text-label-sm text-on-surface-muted"}>
              {"Nhịp độ"}
            </span>
            <span>
              {"Thư giãn"}
            </span>
          </div>
        </div>
        <div className={"text-body-md flex flex-col gap-1.5"}>
          <p>
            <strong className={"text-primary"}>
              {"Ưu điểm:"}
            </strong>
            {" Ít phải di chuyển xa, nhiều khoảng nghỉ tại homestay view rừng."}
          </p>
          <p>
            <strong className={"text-accent-text"}>
              {"Đánh đổi:"}
            </strong>
            {" Bỏ qua một số khu vui chơi đông đúc và chợ đêm cuối tuần."}
          </p>
          <p className={"text-on-surface-muted"}>
            <strong>
              {"Vì sao phù hợp:"}
            </strong>
            {" Khớp với ưu tiên Thiên nhiên & Cà phê yên tĩnh bạn đã chọn."}
          </p>
        </div>
        <div className={"mt-auto pt-3 border-t border-border flex items-center gap-2"}>
          <Link href={"/screens/ai-03"} className={"flex-1 py-2.5 rounded-md border border-border text-center font-label text-label-md"}>
            {"Xem chi tiết"}
          </Link>
          <Link href={"/screens/ai-p14"} className={"flex-1 py-2.5 rounded-md bg-primary text-on-primary text-center font-label text-label-md"}>
            {"Chọn phương án này"}
          </Link>
        </div>
      </div>
    </article>
    <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
      <div className={"relative h-48"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrA_fuKEAGyiw5BWY8FhNNvlnoyuJex4nhnQkVhcYLDmqR4YSbj7kQNGXBBeoeGt9MrFxAQx6osnJZxt4ED4Iue0YRatDpYyPdmJer3u3OhPkVTyjQx9NTupPWk46adQurD4qTU_I2_vCGAdNxgy5mHi8T-zHGBS_frcN7j144CxEi1MEjdG6I6BHuAdIGcX8-urLYcXAQFDUWmAkPVYK4GIz6EtABF2Qf4K25sKM5CDvWf1bfkc"} alt={"Phương án B - Khám phá và trải nghiệm"} className={"w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
        <span className={"absolute top-3 left-3 px-3 py-1 rounded-full bg-surface text-on-surface font-label text-label-sm border border-border"}>
          {"Cân bằng trải nghiệm"}
        </span>
      </div>
      <div className={"p-5 flex-1 flex flex-col gap-3.5"}>
        <div>
          <span className={"font-label text-label-sm text-primary"}>
            {"Phương án B"}
          </span>
          <h2 className={"font-headline text-headline-sm mt-0.5"}>
            {"Khám phá và trải nghiệm"}
          </h2>
          <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
            {"Kết hợp săn mây Cầu Đất, trekking nhẹ quanh Hồ Tuyền Lâm và check-in kiến trúc cổ."}
          </p>
        </div>
        <div className={"grid grid-cols-2 gap-2 p-3 rounded-lg bg-background font-mono text-label-md tabular-nums"}>
          <div>
            <span className={"block font-label text-label-sm text-on-surface-muted"}>
              {"Tổng ước tính"}
            </span>
            <strong className={"text-primary"}>
              {"13.900.000₫"}
            </strong>
          </div>
          <div>
            <span className={"block font-label text-label-sm text-on-surface-muted"}>
              {"Mỗi người"}
            </span>
            <strong>
              {"3.475.000₫"}
            </strong>
          </div>
          <div>
            <span className={"block font-label text-label-sm text-on-surface-muted"}>
              {"Thời lượng"}
            </span>
            <span>
              {"4 ngày · 15 điểm"}
            </span>
          </div>
          <div>
            <span className={"block font-label text-label-sm text-on-surface-muted"}>
              {"Nhịp độ"}
            </span>
            <span>
              {"Cân bằng"}
            </span>
          </div>
        </div>
        <div className={"text-body-md flex flex-col gap-1.5"}>
          <p>
            <strong className={"text-primary"}>
              {"Ưu điểm:"}
            </strong>
            {" Đi trọn các cung đường đẹp nhất Đà Lạt, ảnh check-in đa dạng."}
          </p>
          <p>
            <strong className={"text-accent-text"}>
              {"Đánh đổi:"}
            </strong>
            {" Di chuyển xe máy nhiều hơn (~35km/ngày)."}
          </p>
          <p className={"text-on-surface-muted"}>
            <strong>
              {"Vì sao phù hợp:"}
            </strong>
            {" Đáp ứng tốt sở thích Núi rừng và Chụp ảnh của nhóm 4 người."}
          </p>
        </div>
        <div className={"mt-auto pt-3 border-t border-border flex items-center gap-2"}>
          <Link href={"/screens/ai-03"} className={"flex-1 py-2.5 rounded-md border border-border text-center font-label text-label-md"}>
            {"Xem chi tiết"}
          </Link>
          <Link href={"/screens/ai-p14"} className={"flex-1 py-2.5 rounded-md bg-secondary text-on-secondary text-center font-label text-label-md"}>
            {"Chọn phương án này"}
          </Link>
        </div>
      </div>
    </article>
    <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
      <div className={"relative h-48"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrAgWRnRW6e8BzgSc-kjmjT2WwyXhYuPTxjYft95XEXSypntPfPsRcyk8niuw1NGM00LDWlcJfu1QBRuajzyXbVA7Id2yIg06SOjSSChlk4B2b4LmkbSCjX6UcztDMJbVdpmbKPoNWZljOawx56ZzCUEKBwMEk9KXhBTA3MCClN3xHHhaOLjQAs5BmemPujl2Bf6qB3hkr3OLRcbt2QlTKCo-_4IQH7lwOwsa_IS0AakmlhVsg"} alt={"Phương án C - Ẩm thực và vui chơi"} className={"w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
        <span className={"absolute top-3 left-3 px-3 py-1 rounded-full bg-surface text-on-surface font-label text-label-sm border border-border"}>
          {"Thiên về ẩm thực"}
        </span>
      </div>
      <div className={"p-5 flex-1 flex flex-col gap-3.5"}>
        <div>
          <span className={"font-label text-label-sm text-primary"}>
            {"Phương án C"}
          </span>
          <h2 className={"font-headline text-headline-sm mt-0.5"}>
            {"Ẩm thực và vui chơi"}
          </h2>
          <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
            {"Food tour quán ngon bản địa, cà phê hoàng hôn và trải nghiệm chợ đêm sôi động."}
          </p>
        </div>
        <div className={"grid grid-cols-2 gap-2 p-3 rounded-lg bg-background font-mono text-label-md tabular-nums"}>
          <div>
            <span className={"block font-label text-label-sm text-on-surface-muted"}>
              {"Tổng ước tính"}
            </span>
            <strong className={"text-primary"}>
              {"14.200.000₫"}
            </strong>
          </div>
          <div>
            <span className={"block font-label text-label-sm text-on-surface-muted"}>
              {"Mỗi người"}
            </span>
            <strong>
              {"3.550.000₫"}
            </strong>
          </div>
          <div>
            <span className={"block font-label text-label-sm text-on-surface-muted"}>
              {"Thời lượng"}
            </span>
            <span>
              {"4 ngày · 16 điểm"}
            </span>
          </div>
          <div>
            <span className={"block font-label text-label-sm text-on-surface-muted"}>
              {"Nhịp độ"}
            </span>
            <span>
              {"Năng động"}
            </span>
          </div>
        </div>
        <div className={"text-body-md flex flex-col gap-1.5"}>
          <p>
            <strong className={"text-primary"}>
              {"Ưu điểm:"}
            </strong>
            {" Thử đủ đặc sản Đà Lạt, nhiều hoạt động buổi tối cho nhóm bạn."}
          </p>
          <p>
            <strong className={"text-accent-text"}>
              {"Đánh đổi:"}
            </strong>
            {" Một số điểm ăn uống nổi tiếng có thể đông vào cuối tuần."}
          </p>
          <p className={"text-on-surface-muted"}>
            <strong>
              {"Vì sao phù hợp:"}
            </strong>
            {" Phù hợp với ưu tiên Ẩm thực địa phương và đi cùng nhóm bạn."}
          </p>
        </div>
        <div className={"mt-auto pt-3 border-t border-border flex items-center gap-2"}>
          <Link href={"/screens/ai-03"} className={"flex-1 py-2.5 rounded-md border border-border text-center font-label text-label-md"}>
            {"Xem chi tiết"}
          </Link>
          <Link href={"/screens/ai-p14"} className={"flex-1 py-2.5 rounded-md bg-secondary text-on-secondary text-center font-label text-label-md"}>
            {"Chọn phương án này"}
          </Link>
        </div>
      </div>
    </article>
  </div>
</main>

<div className="mx-auto w-full max-w-6xl px-6 pb-8"><Link href="/screens/ai-p15" className="inline-flex rounded-lg border border-primary bg-white px-4 py-3 font-semibold text-primary">So sánh chi phí ước tính của 3 phương án →</Link></div>
    </div>
  );
}
