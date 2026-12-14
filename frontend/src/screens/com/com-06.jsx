import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"com-06"}>



<main className={"flex-1 max-w-[920px] w-full mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg"}>
  <div>
    <h1 className={"font-headline text-headline-lg-mobile sm:text-headline-md text-on-surface"}>
      {"Xuất bản lịch trình lên Cộng đồng"}
    </h1>
    <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
      {"Chia sẻ lịch trình chuyến đi để mọi người tham khảo và sao chép, đồng thời bảo vệ tuyệt đối dữ liệu riêng tư."}
    </p>
  </div>
  <section className={"bg-success-container border border-primary/20 rounded-xl p-gutter-md flex items-start gap-3"}>
    <span className={"material-symbols-outlined text-[22px] text-primary shrink-0"} aria-hidden={"true"}>
      {"verified_user"}
    </span>
    <div>
      <h2 className={"font-title text-title-md text-on-success-container"}>
        {"Cam kết bảo vệ quyền riêng tư tự động"}
      </h2>
      <p className={"font-body text-body-md text-on-success-container mt-0.5"}>
        {"TripMate AI "}
        <strong>
          {"không bao giờ"}
        </strong>
        {" công khai chi tiêu riêng tư, danh sách thành viên, số điện thoại hay mã đặt phòng/vé máy bay của bạn."}
      </p>
    </div>
  </section>
  <section className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
    <label className={"flex flex-col gap-1.5"}>
      <span className={"font-label text-label-md text-on-surface"}>
        {"Chọn chuyến đi cần chia sẻ"}
      </span>
      <select className={"px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
        <option>
          {"Đà Lạt 4N3Đ (18/12 - 21/12/2026) • 12 địa điểm"}
        </option>
        <option>
          {"Phú Quốc 3N2Đ (09/01 - 11/01/2027) • 9 địa điểm"}
        </option>
      </select>
    </label>
    <label className={"flex flex-col gap-1.5"}>
      <span className={"font-label text-label-md text-on-surface"}>
        {"Tiêu đề công khai"}
      </span>
      <input type={"text"} className={"px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Đà Lạt săn mây & Cà phê đồi thông 4N3Đ (Chi phí tiết kiệm)"} />
    </label>
    <div className={"flex flex-col gap-2 pt-2"}>
      <span className={"font-label text-label-md text-on-surface"}>
        {"Tuỳ chọn ẩn dữ liệu nhạy cảm"}
      </span>
      <label className={"flex items-center justify-between p-3 rounded-lg bg-background border border-border cursor-pointer"}>
        <span className={"font-body text-body-md text-on-surface"}>
          {"Ẩn hoàn toàn chi tiêu thực tế & công nợ chia tiền nhóm (chỉ hiện mức ước tính chung)"}
        </span>
        <input type={"checkbox"} className={"rounded-sm text-primary focus:ring-primary"} defaultChecked={true} />
      </label>
      <label className={"flex items-center justify-between p-3 rounded-lg bg-background border border-border cursor-pointer"}>
        <span className={"font-body text-body-md text-on-surface"}>
          {"Ẩn tên, avatar thành viên và ghi chú cá nhân trong chuyến đi"}
        </span>
        <input type={"checkbox"} className={"rounded-sm text-primary focus:ring-primary"} defaultChecked={true} />
      </label>
      <label className={"flex items-center justify-between p-3 rounded-lg bg-background border border-border cursor-pointer"}>
        <span className={"font-body text-body-md text-on-surface"}>
          {"Ẩn mã đặt phòng, vé xe và tệp đính kèm riêng tư"}
        </span>
        <input type={"checkbox"} className={"rounded-sm text-primary focus:ring-primary"} defaultChecked={true} />
      </label>
    </div>
    <div className={"flex items-center justify-end gap-2 pt-2"}>
      <Link href={"/screens/com-08"} className={"px-4 py-2.5 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"}>
        {"Lưu bản nháp"}
      </Link>
      <Link href={"/screens/com-07"} className={"px-5 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
        {"Tiếp tục xem trước"}
      </Link>
    </div>
  </section>
</main>

    </div>
  );
}
