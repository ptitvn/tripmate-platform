import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"sys-11"}>

<header className={"h-16 bg-surface border-b border-border px-gutter-lg flex items-center justify-between"}>
  <div className={"flex items-center gap-2.5"}>
    <span className={"w-8 h-8 rounded-md bg-primary text-on-primary flex items-center justify-center"}>
      <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
        {"widgets"}
      </span>
    </span>
    <span className={"font-headline text-title-md text-on-surface"}>
      {"TripMate AI • Thư viện Trạng thái trống & Skeleton"}
    </span>
  </div>
  <Link href={"/screens/sys-12"} className={"font-label text-label-md text-primary hover:underline"}>
    {"Xem Thông báo & Lỗi biểu mẫu →"}
  </Link>
</header>

<main className={"max-w-[1240px] w-full mx-auto p-gutter-lg grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg"}>
  <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-4"}>
    <span className={"font-mono text-label-sm text-primary uppercase"}>
      {"01. Loading Skeleton"}
    </span>
    <div className={"flex flex-col gap-3 animate-pulse"} aria-label={"Đang tải dữ liệu"}>
      <div className={"h-32 rounded-lg bg-border/60"}></div>
      <div className={"h-5 w-3/4 rounded bg-border/60"}></div>
      <div className={"h-4 w-1/2 rounded bg-border/50"}></div>
      <div className={"flex gap-2 pt-2"}>
        <div className={"h-8 w-24 rounded-md bg-border/60"}></div>
        <div className={"h-8 w-20 rounded-md bg-border/40"}></div>
      </div>
    </div>
  </article>
  <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col items-center text-center justify-between gap-4"}>
    <span className={"self-start font-mono text-label-sm text-primary uppercase"}>
      {"02. Empty Dashboard"}
    </span>
    <div className={"flex flex-col items-center gap-2"}>
      <div className={"w-12 h-12 rounded-xl bg-primary-container text-primary flex items-center justify-center"}>
        <span className={"material-symbols-outlined text-[24px]"} aria-hidden={"true"}>
          {"luggage"}
        </span>
      </div>
      <h2 className={"font-title text-title-md text-on-surface"}>
        {"Bắt đầu hành trình đầu tiên"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Tạo chuyến đi thủ công hoặc để AI gợi ý lịch trình trong 30 giây."}
      </p>
    </div>
    <Link href={"/trips/new"} className={"w-full py-2 rounded-md bg-primary text-on-primary font-label text-label-md"}>
      {"+ Tạo chuyến đi mới"}
    </Link>
  </article>
  <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col items-center text-center justify-between gap-4"}>
    <span className={"self-start font-mono text-label-sm text-primary uppercase"}>
      {"03. Empty Trip List"}
    </span>
    <div className={"flex flex-col items-center gap-2"}>
      <div className={"w-12 h-12 rounded-xl bg-secondary text-on-secondary flex items-center justify-center"}>
        <span className={"material-symbols-outlined text-[24px]"} aria-hidden={"true"}>
          {"map"}
        </span>
      </div>
      <h2 className={"font-title text-title-md text-on-surface"}>
        {"Chưa có chuyến đi nào"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Bạn chưa lưu hoặc tham gia chuyến đi nào ở mục này."}
      </p>
    </div>
    <Link href={"/screens/com-02"} className={"w-full py-2 rounded-md border border-border text-on-surface font-label text-label-md"}>
      {"Khám phá lịch trình mẫu"}
    </Link>
  </article>
  <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col items-center text-center justify-between gap-4"}>
    <span className={"self-start font-mono text-label-sm text-primary uppercase"}>
      {"04. Empty Search Results"}
    </span>
    <div className={"flex flex-col items-center gap-2"}>
      <div className={"w-12 h-12 rounded-xl bg-warning-container text-on-warning-container flex items-center justify-center"}>
        <span className={"material-symbols-outlined text-[24px]"} aria-hidden={"true"}>
          {"search_off"}
        </span>
      </div>
      <h2 className={"font-title text-title-md text-on-surface"}>
        {"Không tìm thấy kết quả phù hợp"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Thử bỏ bớt bộ lọc hoặc tìm với tên tỉnh thành khác."}
      </p>
    </div>
    <button type={"button"} className={"w-full py-2 rounded-md border border-border text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
      {"Xóa tất cả bộ lọc"}
    </button>
  </article>
  <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col items-center text-center justify-between gap-4"}>
    <span className={"self-start font-mono text-label-sm text-primary uppercase"}>
      {"05. Empty Notifications"}
    </span>
    <div className={"flex flex-col items-center gap-2"}>
      <div className={"w-12 h-12 rounded-xl bg-secondary text-on-secondary flex items-center justify-center"}>
        <span className={"material-symbols-outlined text-[24px]"} aria-hidden={"true"}>
          {"notifications_none"}
        </span>
      </div>
      <h2 className={"font-title text-title-md text-on-surface"}>
        {"Chưa có thông báo mới"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Mọi cập nhật từ nhóm và lịch trình sẽ xuất hiện tại đây."}
      </p>
    </div>
    <span className={"font-label text-label-sm text-on-surface-muted"}>
      {"Bạn đã xem hết tất cả"}
    </span>
  </article>
  <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col items-center text-center justify-between gap-4"}>
    <span className={"self-start font-mono text-label-sm text-primary uppercase"}>
      {"06. Empty Expense History"}
    </span>
    <div className={"flex flex-col items-center gap-2"}>
      <div className={"w-12 h-12 rounded-xl bg-primary-container text-primary flex items-center justify-center"}>
        <span className={"material-symbols-outlined text-[24px]"} aria-hidden={"true"}>
          {"receipt_long"}
        </span>
      </div>
      <h2 className={"font-title text-title-md text-on-surface"}>
        {"Chưa có khoản chi tiêu nào"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Ghi lại chi phí đầu tiên để TripMate tự động chia tiền nhóm."}
      </p>
    </div>
    <Link href={"/screens/fin-04"} className={"w-full py-2 rounded-md bg-primary text-on-primary font-label text-label-md"}>
      {"+ Thêm khoản chi"}
    </Link>
  </article>
</main>

    </div>
  );
}
