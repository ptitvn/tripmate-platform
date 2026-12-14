import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"ai-02"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 flex items-center justify-center p-gutter-md lg:p-gutter-xl"}>
    <section className={"w-full max-w-[680px] bg-surface border border-border rounded-xl p-gutter-xl flex flex-col gap-gutter-lg"}>
      <div className={"flex items-center gap-4"}>
        <div className={"w-12 h-12 rounded-xl bg-secondary text-primary flex items-center justify-center shrink-0"}>
          <span className={"material-symbols-outlined text-[28px]"} aria-hidden={"true"}>
            {"auto_awesome"}
          </span>
        </div>
        <div>
          <h1 className={"font-headline text-headline-sm text-on-surface"}>
            {"TripMate AI đang thiết kế chuyến đi Đà Lạt 4N3Đ"}
          </h1>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Quá trình thường mất khoảng 10–15 giây để tối ưu lộ trình và chi phí cho 4 người."}
          </p>
        </div>
      </div>
      <div>
        <div className={"flex items-center justify-between font-label text-label-md mb-2"}>
          <span className={"text-primary"}>
            {"Bước 3/4: Đang tính toán ngân sách & gợi ý chỗ ở..."}
          </span>
          <span className={"font-mono text-on-surface tabular-nums"}>
            {"75%"}
          </span>
        </div>
        <div className={"h-2.5 rounded-full bg-background overflow-hidden"}>
          <div className={"h-full bg-primary rounded-full"} style={{"width": "75%"}}></div>
        </div>
      </div>
      <ul className={"space-y-3 font-body text-body-md"}>
        <li className={"flex items-center gap-3 text-on-surface"}>
          <span className={"material-symbols-outlined text-[20px] text-primary"} aria-hidden={"true"}>
            {"check_circle"}
          </span>
          <span>
            {"Phân tích sở thích săn mây, ẩm thực và nhịp độ cân bằng"}
          </span>
        </li>
        <li className={"flex items-center gap-3 text-on-surface"}>
          <span className={"material-symbols-outlined text-[20px] text-primary"} aria-hidden={"true"}>
            {"check_circle"}
          </span>
          <span>
            {"Sắp xếp 14 điểm đến theo cụm gần nhau để giảm thời gian di chuyển"}
          </span>
        </li>
        <li className={"flex items-center gap-3 text-on-surface font-semibold"}>
          <span className={"material-symbols-outlined text-[20px] text-accent"} aria-hidden={"true"}>
            {"pending"}
          </span>
          <span>
            {"Ước tính chi phí từng buổi và đối chiếu hạn mức 18.000.000₫"}
          </span>
        </li>
        <li className={"flex items-center gap-3 text-on-surface-muted"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"radio_button_unchecked"}
          </span>
          <span>
            {"Hoàn thiện bản đồ tuyến đường và phương án dự phòng"}
          </span>
        </li>
      </ul>
      <div className={"p-4 rounded-lg bg-background border border-border flex flex-col gap-2"}>
        <div className={"h-3 w-1/3 rounded bg-border"}></div>
        <div className={"h-3 w-5/6 rounded bg-border"}></div>
        <div className={"h-3 w-2/3 rounded bg-border"}></div>
      </div>
      <div className={"flex items-center justify-between pt-2 border-t border-border"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Sẵn sàng xem trước kết quả mẫu"}
        </span>
        <Link href={"/screens/ai-03"} className={"font-label text-label-md text-primary hover:underline"}>
          {"Xem kết quả đã tạo →"}
        </Link>
      </div>
    </section>
  </main>
</div>

    </div>
  );
}
