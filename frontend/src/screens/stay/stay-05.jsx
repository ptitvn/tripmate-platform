import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"stay-05"}>



<main className={"flex-1 flex items-center justify-center p-gutter-md lg:p-gutter-xl"}>
  <section aria-label={"Hộp thoại xác nhận chuyển hướng"} className={"w-full max-w-[540px] bg-surface border border-border rounded-xl p-gutter-xl flex flex-col gap-4 shadow-sm"}>
    <div className={"flex items-center gap-3"}>
      <div className={"w-11 h-11 rounded-lg bg-secondary text-primary flex items-center justify-center shrink-0"}>
        <span className={"material-symbols-outlined text-[24px]"} aria-hidden={"true"}>
          {"open_in_new"}
        </span>
      </div>
      <div>
        <h1 className={"font-headline text-headline-sm text-on-surface"}>
          {"Bạn sắp chuyển sang Booking.com"}
        </h1>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Mở tab mới để hoàn tất kiểm tra phòng và đặt chỗ."}
        </p>
      </div>
    </div>
    <div className={"p-3.5 rounded-lg bg-background border border-border font-body text-body-md text-on-surface-muted"}>
      {"\n        Mọi giao dịch đặt phòng, thanh toán và huỷ đặt chỗ được thực hiện trực tiếp với Booking.com. Sau khi đặt xong, bạn có thể quay lại TripMate AI để lưu mã đặt phòng cho nhóm.\n      "}
    </div>
    <div className={"flex flex-wrap items-center justify-end gap-3 pt-2"}>
      <Link href={"/screens/stay-04"} className={"px-4 py-2.5 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"}>
        {"Quay lại"}
      </Link>
      <Link href={"/screens/stay-06"} className={"inline-flex items-center gap-1.5 px-5 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
        <span>
          {"Tiếp tục tới Booking.com"}
        </span>
        <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
          {"open_in_new"}
        </span>
      </Link>
    </div>
  </section>
</main>

    </div>
  );
}
