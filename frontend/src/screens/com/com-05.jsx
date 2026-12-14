
export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"com-05"}>



<main className={"flex-1 max-w-[880px] w-full mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg"}>
  <div>
    <h1 className={"font-headline text-headline-lg-mobile sm:text-headline-md text-on-surface"}>
      {"Viết bài chia sẻ trải nghiệm du lịch"}
    </h1>
    <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
      {"Kể lại hành trình, kinh nghiệm ẩm thực hoặc mẹo di chuyển hữu ích cho cộng đồng TripMate AI."}
    </p>
  </div>
  <section className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
    <label className={"flex flex-col gap-1.5"}>
      <span className={"font-label text-label-md text-on-surface"}>
        {"Tiêu đề bài viết"}
      </span>
      <input type={"text"} placeholder={"Ví dụ: Kinh nghiệm săn mây Tà Xùa 2N1Đ cho người mới..."} className={"px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} />
    </label>
    <div className={"grid grid-cols-1 sm:grid-cols-2 gap-gutter-md"}>
      <label className={"flex flex-col gap-1.5"}>
        <span className={"font-label text-label-md text-on-surface"}>
          {"Điểm đến chính"}
        </span>
        <select className={"px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
          <option>
            {"Đà Lạt, Lâm Đồng"}
          </option>
          <option>
            {"Hội An, Quảng Nam"}
          </option>
          <option>
            {"Hà Giang"}
          </option>
          <option>
            {"Phú Quốc, Kiên Giang"}
          </option>
        </select>
      </label>
      <label className={"flex flex-col gap-1.5"}>
        <span className={"font-label text-label-md text-on-surface"}>
          {"Chuyên mục"}
        </span>
        <select className={"px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
          <option>
            {"Nhật ký hành trình"}
          </option>
          <option>
            {"Kinh nghiệm thực tế"}
          </option>
          <option>
            {"Ẩm thực địa phương"}
          </option>
          <option>
            {"Review chỗ ở"}
          </option>
        </select>
      </label>
    </div>
    <div className={"flex flex-col gap-1.5"}>
      <span className={"font-label text-label-md text-on-surface"}>
        {"Ảnh bìa bài viết"}
      </span>
      <div className={"p-gutter-lg rounded-lg bg-background border border-dashed border-border text-center flex flex-col items-center gap-2"}>
        <span className={"material-symbols-outlined text-[28px] text-primary"} aria-hidden={"true"}>
          {"add_photo_alternate"}
        </span>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Chọn ảnh ngang độ phân giải cao (JPG, PNG) để hiển thị đẹp trên trang Cộng đồng."}
        </p>
        <button type={"button"} className={"px-3.5 py-1.5 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Tải ảnh lên"}
        </button>
      </div>
    </div>
    <label className={"flex flex-col gap-1.5"}>
      <span className={"font-label text-label-md text-on-surface"}>
        {"Nội dung bài viết"}
      </span>
      <textarea rows={"8"} placeholder={"Chia sẻ chi tiết lịch trình, thời điểm đẹp nhất, lưu ý di chuyển và chi phí tham khảo..."} className={"px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={""} />
    </label>
  </section>
</main>

    </div>
  );
}
