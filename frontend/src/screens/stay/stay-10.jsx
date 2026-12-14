
export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"stay-10"}>



<main className={"flex-1 max-w-[960px] w-full mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg"}>
  <div>
    <h1 className={"font-headline text-headline-md text-on-surface"}>
      {"Tổng kết chi phí lưu trú"}
    </h1>
    <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
      {"Theo dõi tổng tiền phòng và phần chia bình quân cho 4 thành viên."}
    </p>
  </div>
  <div className={"grid grid-cols-1 sm:grid-cols-3 gap-gutter-md"}>
    <div className={"bg-surface border border-border rounded-xl p-gutter-md"}>
      <p className={"font-label text-label-md text-on-surface-muted"}>
        {"Tổng chi phí chỗ ở"}
      </p>
      <p className={"font-mono text-headline-sm text-primary tabular-nums mt-1"}>
        {"3.600.000₫"}
      </p>
    </div>
    <div className={"bg-surface border border-border rounded-xl p-gutter-md"}>
      <p className={"font-label text-label-md text-on-surface-muted"}>
        {"Trung bình / đêm (3 đêm)"}
      </p>
      <p className={"font-mono text-headline-sm text-on-surface tabular-nums mt-1"}>
        {"1.200.000₫"}
      </p>
    </div>
    <div className={"bg-surface border border-border rounded-xl p-gutter-md"}>
      <p className={"font-label text-label-md text-on-surface-muted"}>
        {"Chi phí / thành viên"}
      </p>
      <p className={"font-mono text-headline-sm text-on-surface tabular-nums mt-1"}>
        {"900.000₫"}
      </p>
    </div>
  </div>
  <section className={"bg-surface border border-border rounded-xl overflow-hidden"}>
    <div className={"p-gutter-md border-b border-border"}>
      <h2 className={"font-title text-title-md text-on-surface"}>
        {"Chi tiết theo nơi ở"}
      </h2>
    </div>
    <div className={"p-gutter-md flex items-center justify-between font-body text-body-md"}>
      <div>
        <p className={"font-semibold text-on-surface"}>
          {"LengKeng Homestay Đồi Thông (Booking.com)"}
        </p>
        <p className={"text-on-surface-muted"}>
          {"18/12 – 21/12/2026 • Người trả trước: Nguyễn Minh Anh"}
        </p>
      </div>
      <span className={"font-mono text-mono-md text-on-surface tabular-nums"}>
        {"3.600.000₫"}
      </span>
    </div>
  </section>
</main>

    </div>
  );
}
