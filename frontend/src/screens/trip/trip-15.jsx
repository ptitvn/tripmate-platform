
export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"trip-15"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[960px] w-full mx-auto"}>
    <section className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
      <div className={"flex items-start justify-between gap-4"}>
        <div>
          <h1 className={"font-headline text-headline-sm text-on-surface"}>
            {"Chia sẻ liên kết lịch trình"}
          </h1>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Gửi liên kết chỉ đọc để bạn bè xem trước lịch trình hoặc tham gia nhóm."}
          </p>
        </div>
        <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-md shrink-0"}>
          {"Chỉ đọc"}
        </span>
      </div>
      <div className={"flex flex-col sm:flex-row gap-gutter-sm"}>
        <input type={"text"} readOnly={true} className={"flex-1 px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface font-mono text-mono-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"https://tripmate.vn/trip/dalat-4n3d-k89x"} />
        <button type={"button"} className={"px-gutter-md py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg shrink-0"} data-demo-action={"placeholder"}>
          {"Sao chép liên kết"}
        </button>
      </div>
    </section>
    <section className={"grid grid-cols-1 md:grid-cols-2 gap-gutter-lg"}>
      <div className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-3"}>
        <span className={"w-10 h-10 rounded-lg bg-secondary text-primary flex items-center justify-center"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"public"}
          </span>
        </span>
        <h2 className={"font-title text-title-md text-on-surface"}>
          {"Đăng lên Cộng đồng TripMate"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted text-pretty"}>
          {"Chia sẻ lịch trình Đà Lạt 4N3Đ (ẩn chi phí cá nhân) để giúp các bạn trẻ khác tham khảo."}
        </p>
        <button type={"button"} className={"mt-auto px-gutter-md py-2.5 rounded-md bg-secondary text-on-secondary hover:bg-primary-container font-label text-label-lg self-start"} data-demo-action={"placeholder"}>
          {"Xuất bản lên cộng đồng"}
        </button>
      </div>
      <div className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-3"}>
        <span className={"w-10 h-10 rounded-lg bg-secondary text-primary flex items-center justify-center"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"picture_as_pdf"}
          </span>
        </span>
        <h2 className={"font-title text-title-md text-on-surface"}>
          {"Tạo bản tóm tắt ngoại tuyến"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted text-pretty"}>
          {"Đóng gói toàn bộ lịch trình 4 ngày, địa chỉ quán ăn và ghi chú quan trọng để xem khi mất sóng."}
        </p>
        <button type={"button"} className={"mt-auto px-gutter-md py-2.5 rounded-md bg-surface border border-border text-on-surface hover:border-primary font-label text-label-lg self-start"} data-demo-action={"placeholder"}>
          {"Tạo bản tóm tắt PDF"}
        </button>
      </div>
    </section>
  </main>
</div>

    </div>
  );
}
