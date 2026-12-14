import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"sys-12"}>

<header className={"h-16 bg-surface border-b border-border px-gutter-lg flex items-center justify-between"}>
  <div className={"flex items-center gap-2.5"}>
    <span className={"w-8 h-8 rounded-md bg-primary text-on-primary flex items-center justify-center"}>
      <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
        {"notifications_active"}
      </span>
    </span>
    <span className={"font-headline text-title-md text-on-surface"}>
      {"TripMate AI • Thư viện Phản hồi & Cảnh báo"}
    </span>
  </div>
  <Link href={"/screens/sys-11"} className={"font-label text-label-md text-primary hover:underline"}>
    {"← Xem Trạng thái trống & Skeleton"}
  </Link>
</header>

<main className={"max-w-[1240px] w-full mx-auto p-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg"}>
  <section className={"lg:col-span-7 flex flex-col gap-gutter-lg"}>
    <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-3"}>
      <span className={"font-mono text-label-sm text-primary uppercase"}>
        {"07. Lỗi nhập liệu biểu mẫu (Invalid Form)"}
      </span>
      <div className={"p-3 rounded-lg bg-error-container text-on-error-container flex items-center gap-2 font-label text-label-md"}>
        <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
          {"error"}
        </span>
        <span>
          {"Vui lòng kiểm tra lại 2 trường thông tin bên dưới trước khi lưu."}
        </span>
      </div>
      <div className={"grid grid-cols-1 sm:grid-cols-2 gap-3"}>
        <div className={"flex flex-col gap-1"}>
          <label htmlFor={"sys-12-err-amount"} className={"font-label text-label-md text-on-surface"}>
            {"Số tiền chi tiêu"}
          </label>
          <input id={"sys-12-err-amount"} type={"text"} aria-invalid={"true"} className={"rounded-md border-2 border-error bg-background px-3 py-2 font-mono text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"-50000"} />
          <span className={"font-label text-label-sm text-error"}>
            {"Số tiền phải lớn hơn 0₫."}
          </span>
        </div>
        <div className={"flex flex-col gap-1"}>
          <label htmlFor={"sys-12-err-date"} className={"font-label text-label-md text-on-surface"}>
            {"Ngày kết thúc"}
          </label>
          <input id={"sys-12-err-date"} type={"text"} aria-invalid={"true"} className={"rounded-md border-2 border-error bg-background px-3 py-2 font-mono text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"01/12/2026"} />
          <span className={"font-label text-label-sm text-error"}>
            {"Ngày về phải sau ngày khởi hành."}
          </span>
        </div>
      </div>
    </article>
    <div className={"grid grid-cols-1 sm:grid-cols-2 gap-gutter-lg"}>
      <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col justify-between gap-3"}>
        <span className={"font-mono text-label-sm text-primary uppercase"}>
          {"08. Hết lượt AI Credits"}
        </span>
        <div className={"flex flex-col gap-1"}>
          <h2 className={"font-title text-title-md text-on-surface"}>
            {"Bạn đã dùng hết 3/3 lượt AI miễn phí"}
          </h2>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Nâng cấp gói hoặc mua thêm AI Credits để tiếp tục tạo lịch trình tự động."}
          </p>
        </div>
        <Link href={"/screens/pay-13"} className={"w-full text-center py-2 rounded-md bg-primary text-on-primary font-label text-label-md"}>
          {"Mua thêm AI Credits"}
        </Link>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col justify-between gap-3"}>
        <span className={"font-mono text-label-sm text-primary uppercase"}>
          {"09. Đang xác minh thanh toán"}
        </span>
        <div className={"flex flex-col gap-1"}>
          <h2 className={"font-title text-title-md text-on-surface"}>
            {"Đang chờ ngân hàng xác nhận"}
          </h2>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Hệ thống đang đối soát giao dịch VietQR "}
            <span className={"font-mono"}>
              {"#TM-8840"}
            </span>
            {" (thường mất 15–30 giây)."}
          </p>
        </div>
        <button type={"button"} className={"w-full py-2 rounded-md border border-border text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Kiểm tra lại trạng thái"}
        </button>
      </article>
    </div>
    <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-3"}>
      <span className={"font-mono text-label-sm text-primary uppercase"}>
        {"10. Lỗi tải hình ảnh (Image Fallback)"}
      </span>
      <div className={"h-36 rounded-lg bg-background border border-dashed border-border-strong flex flex-col items-center justify-center gap-2 text-on-surface-muted"}>
        <span className={"material-symbols-outlined text-[28px]"} aria-hidden={"true"}>
          {"broken_image"}
        </span>
        <span className={"font-label text-label-sm"}>
          {"Không thể tải ảnh địa điểm"}
        </span>
        <button type={"button"} className={"px-3 py-1 rounded bg-surface border border-border text-on-surface font-label text-label-sm"} data-demo-action={"placeholder"}>
          {"Tải lại ảnh"}
        </button>
      </div>
    </article>
  </section>
  <section className={"lg:col-span-5 flex flex-col gap-gutter-md"}>
    <div className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-4"}>
      <span className={"font-mono text-label-sm text-primary uppercase"}>
        {"11–13. Thông báo Trạng thái (Toast / Alert)"}
      </span>
      <div role={"status"} className={"p-4 rounded-xl bg-success-container text-on-success-container flex items-start gap-3"}>
        <span className={"material-symbols-outlined text-[20px] shrink-0 mt-0.5"} aria-hidden={"true"}>
          {"check_circle"}
        </span>
        <div className={"flex-1 flex flex-col gap-0.5"}>
          <strong className={"font-title text-title-md"}>
            {"Đã lưu lịch trình thành công"}
          </strong>
          <span className={"font-body text-body-md"}>
            {"Mọi thay đổi cho chuyến đi Đà Lạt 4N3Đ đã được đồng bộ với 4 thành viên."}
          </span>
        </div>
      </div>
      <div role={"alert"} className={"p-4 rounded-xl bg-warning-container text-on-warning-container flex items-start gap-3"}>
        <span className={"material-symbols-outlined text-[20px] shrink-0 mt-0.5"} aria-hidden={"true"}>
          {"warning"}
        </span>
        <div className={"flex-1 flex flex-col gap-0.5"}>
          <strong className={"font-title text-title-md"}>
            {"Chi tiêu đã chạm 90% ngân sách"}
          </strong>
          <span className={"font-body text-body-md"}>
            {"Hạng mục Ăn uống còn lại 450.000₫ cho 2 ngày cuối chuyến đi."}
          </span>
        </div>
      </div>
      <div role={"alert"} className={"p-4 rounded-xl bg-error-container text-on-error-container flex items-start gap-3"}>
        <span className={"material-symbols-outlined text-[20px] shrink-0 mt-0.5"} aria-hidden={"true"}>
          {"error"}
        </span>
        <div className={"flex-1 flex flex-col gap-0.5"}>
          <strong className={"font-title text-title-md"}>
            {"Không thể gửi lời mời qua email"}
          </strong>
          <span className={"font-body text-body-md"}>
            {"Địa chỉ email không hợp lệ hoặc máy chủ gửi thư đang bận. Vui lòng thử sao chép liên kết mời."}
          </span>
        </div>
      </div>
    </div>
  </section>
</main>

    </div>
  );
}
