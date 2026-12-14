
export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"pub-contact"}>



<main className={"flex-1 max-w-[1040px] w-full mx-auto px-gutter-md lg:px-gutter-lg py-12 grid grid-cols-1 lg:grid-cols-12 gap-8"}>
  <section className={"lg:col-span-5 flex flex-col gap-5"}>
    <h1 className={"font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface"}>
      {"Liên hệ hỗ trợ"}
    </h1>
    <p className={"font-body text-body-md text-on-surface-muted"}>
      {"Đội ngũ TripMate AI sẵn sàng hỗ trợ về tài khoản, thanh toán VietQR, góp ý tính năng hoặc hợp tác đối tác."}
    </p>
    <div className={"bg-surface border border-border rounded-xl p-5 flex flex-col gap-4"}>
      <div className={"flex items-start gap-3"}>
        <span className={"material-symbols-outlined text-primary text-[20px] mt-0.5"} aria-hidden={"true"}>
          {"mail"}
        </span>
        <div>
          <p className={"font-label text-label-md text-on-surface"}>
            {"Email hỗ trợ"}
          </p>
          <p className={"font-mono text-body-md text-primary"}>
            {"hello@tripmate.vn"}
          </p>
        </div>
      </div>
      <div className={"flex items-start gap-3"}>
        <span className={"material-symbols-outlined text-primary text-[20px] mt-0.5"} aria-hidden={"true"}>
          {"schedule"}
        </span>
        <div>
          <p className={"font-label text-label-md text-on-surface"}>
            {"Thời gian phản hồi"}
          </p>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Thứ 2 – Thứ 7 · 08:30 – 18:00 (GMT+7)"}
          </p>
        </div>
      </div>
    </div>
  </section>
  <section className={"lg:col-span-7 bg-surface border border-border rounded-xl p-6 flex flex-col gap-4"}>
    <h2 className={"font-title text-title-lg"}>
      {"Gửi yêu cầu hỗ trợ"}
    </h2>
    <div className={"grid grid-cols-1 sm:grid-cols-2 gap-4"}>
      <div className={"flex flex-col gap-1.5"}>
        <label htmlFor={"pub-contact-c-name"} className={"font-label text-label-md"}>
          {"Họ và tên"}
        </label>
        <input id={"pub-contact-c-name"} type={"text"} placeholder={"Nguyễn Minh Anh"} className={"rounded-lg border border-border bg-background px-3.5 py-2.5 font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} />
      </div>
      <div className={"flex flex-col gap-1.5"}>
        <label htmlFor={"pub-contact-c-email"} className={"font-label text-label-md"}>
          {"Email liên hệ"}
        </label>
        <input id={"pub-contact-c-email"} type={"email"} placeholder={"minhanh@example.com"} className={"rounded-lg border border-border bg-background px-3.5 py-2.5 font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} />
      </div>
    </div>
    <div className={"flex flex-col gap-1.5"}>
      <label htmlFor={"pub-contact-c-topic"} className={"font-label text-label-md"}>
        {"Chủ đề"}
      </label>
      <select id={"pub-contact-c-topic"} className={"rounded-lg border border-border bg-background px-3.5 py-2.5 font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"}>
        <option>
          {"Hỗ trợ thanh toán / VietQR / Gói Premium"}
        </option>
        <option>
          {"Báo lỗi kỹ thuật / AI Planner"}
        </option>
        <option>
          {"Yêu cầu bảo mật & Tài khoản"}
        </option>
        <option>
          {"Hợp tác nội dung & Đối tác"}
        </option>
      </select>
    </div>
    <div className={"flex flex-col gap-1.5"}>
      <label htmlFor={"pub-contact-c-msg"} className={"font-label text-label-md"}>
        {"Nội dung chi tiết"}
      </label>
      <textarea id={"pub-contact-c-msg"} rows={"4"} placeholder={"Mô tả vấn đề bạn đang gặp phải hoặc mã đơn hàng (nếu có)..."} className={"rounded-lg border border-border bg-background px-3.5 py-2.5 font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} defaultValue={""} />
    </div>
    <button type={"button"} className={"self-end px-6 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"} data-demo-action={"placeholder"}>
      {"Gửi yêu cầu"}
    </button>
  </section>
</main>



    </div>
  );
}
