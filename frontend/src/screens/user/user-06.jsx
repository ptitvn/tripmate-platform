import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"user-06"}>



<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl max-w-[960px] w-full mx-auto flex flex-col gap-gutter-lg"}>
    <div className={"flex flex-wrap items-center gap-2"}>
      <button type={"button"} className={"px-3.5 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
        {"Tất cả (5)"}
      </button>
      <button type={"button"} className={"px-3.5 py-1.5 rounded-full bg-surface border border-border text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
        {"Chưa đọc (3)"}
      </button>
      <button type={"button"} className={"px-3.5 py-1.5 rounded-full bg-surface border border-border text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
        {"Chi tiêu nhóm"}
      </button>
      <button type={"button"} className={"px-3.5 py-1.5 rounded-full bg-surface border border-border text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
        {"Lời mời"}
      </button>
    </div>
    <section className={"bg-surface border border-border rounded-xl divide-y divide-border overflow-hidden"}>
      <div className={"p-gutter-md bg-secondary/40 flex items-start justify-between gap-4"}>
        <div className={"flex items-start gap-3"}>
          <span className={"w-10 h-10 rounded-lg bg-primary text-on-primary flex items-center justify-center shrink-0"}>
            <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
              {"receipt_long"}
            </span>
          </span>
          <div>
            <p className={"font-title text-title-md text-on-surface"}>
              {"Thảo Vy vừa thêm khoản chi 2.400.000₫"}
            </p>
            <p className={"font-body text-body-md text-on-surface-muted"}>
              {"Homestay Rừng Thông (3 đêm) • Chia đều 4 người trong Đà Lạt 4N3Đ."}
            </p>
            <span className={"font-label text-label-md text-primary"}>
              {"15 phút trước • Chưa đọc"}
            </span>
          </div>
        </div>
        <Link href={"/budget"} className={"px-3 py-1.5 rounded-md bg-surface border border-border text-on-surface font-label text-label-md shrink-0"}>
          {"Xem chi tiêu"}
        </Link>
      </div>
      <div className={"p-gutter-md bg-secondary/40 flex items-start justify-between gap-4"}>
        <div className={"flex items-start gap-3"}>
          <span className={"w-10 h-10 rounded-lg bg-accent-container text-on-accent-container flex items-center justify-center shrink-0"}>
            <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
              {"group_add"}
            </span>
          </span>
          <div>
            <p className={"font-title text-title-md text-on-surface"}>
              {"Hoàng Nam mời bạn vào chuyến đi \"Phú Quốc đầu năm\""}
            </p>
            <p className={"font-body text-body-md text-on-surface-muted"}>
              {"Vai trò đề xuất: Biên tập viên lịch trình."}
            </p>
            <span className={"font-label text-label-md text-primary"}>
              {"1 giờ trước • Chưa đọc"}
            </span>
          </div>
        </div>
        <div className={"flex items-center gap-2 shrink-0"}>
          <button type={"button"} className={"px-3 py-1.5 rounded-md bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
            {"Chấp nhận"}
          </button>
          <button type={"button"} className={"px-3 py-1.5 rounded-md bg-surface border border-border text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
            {"Từ chối"}
          </button>
        </div>
      </div>
      <div className={"p-gutter-md flex items-start justify-between gap-4"}>
        <div className={"flex items-start gap-3"}>
          <span className={"w-10 h-10 rounded-lg bg-secondary text-primary flex items-center justify-center shrink-0"}>
            <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
              {"auto_awesome"}
            </span>
          </span>
          <div>
            <p className={"font-title text-title-md text-on-surface"}>
              {"Lịch trình AI \"Đà Lạt 4N3Đ\" đã tạo xong"}
            </p>
            <p className={"font-body text-body-md text-on-surface-muted"}>
              {"Bao gồm 14 điểm tham quan và ước tính chi phí theo ngày."}
            </p>
            <span className={"font-label text-label-md text-on-surface-muted"}>
              {"Hôm qua"}
            </span>
          </div>
        </div>
        <Link href={"/ai-planner"} className={"px-3 py-1.5 rounded-md bg-surface border border-border text-on-surface font-label text-label-md shrink-0"}>
          {"Mở AI Planner"}
        </Link>
      </div>
    </section>
  </main>
</div>

    </div>
  );
}
