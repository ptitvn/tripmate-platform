
export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"adm-16"}>



<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1240px] w-full mx-auto"}>
    <section className={"grid grid-cols-1 md:grid-cols-3 gap-gutter-lg"}>
      <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col justify-between gap-4"}>
        <div className={"flex flex-col gap-2"}>
          <div className={"flex items-center justify-between"}>
            <span className={"font-title text-title-lg text-on-surface"}>
              {"Free"}
            </span>
            <span className={"px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
              {"Đang mở"}
            </span>
          </div>
          <div className={"font-mono text-headline-md text-on-surface tabular-nums"}>
            {"0₫ "}
            <span className={"font-body text-body-md text-on-surface-muted"}>
              {"/ vĩnh viễn"}
            </span>
          </div>
          <ul className={"flex flex-col gap-1.5 pt-2 font-body text-body-md text-on-surface-muted"}>
            <li>
              {"• Tối đa 2 chuyến đi đang hoạt động"}
            </li>
            <li>
              {"• 3 lượt tạo lịch trình AI / tháng"}
            </li>
            <li>
              {"• Tối đa 4 thành viên / chuyến"}
            </li>
          </ul>
        </div>
        <div className={"pt-3 border-t border-border flex items-center justify-between"}>
          <span className={"font-mono text-label-sm text-on-surface-muted tabular-nums"}>
            {"14.178 người dùng"}
          </span>
          <button type={"button"} className={"px-3 py-1.5 rounded-md border border-border text-on-surface font-label text-label-sm"} data-demo-action={"placeholder"}>
            {"Chỉnh sửa"}
          </button>
        </div>
      </article>
      <article className={"bg-surface border-2 border-primary rounded-xl p-gutter-lg flex flex-col justify-between gap-4"}>
        <div className={"flex flex-col gap-2"}>
          <div className={"flex items-center justify-between"}>
            <span className={"font-title text-title-lg text-primary"}>
              {"Trip Pass"}
            </span>
            <span className={"px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
              {"Đang mở"}
            </span>
          </div>
          <div className={"font-mono text-headline-md text-on-surface tabular-nums"}>
            {"29.000₫ "}
            <span className={"font-body text-body-md text-on-surface-muted"}>
              {"/ chuyến đi"}
            </span>
          </div>
          <ul className={"flex flex-col gap-1.5 pt-2 font-body text-body-md text-on-surface-muted"}>
            <li>
              {"• Mở khóa đầy đủ cho 1 chuyến đi"}
            </li>
            <li>
              {"• 15 lượt tạo & tinh chỉnh AI"}
            </li>
            <li>
              {"• Chia tiền nhóm & Xuất báo cáo PDF"}
            </li>
          </ul>
        </div>
        <div className={"pt-3 border-t border-border flex items-center justify-between"}>
          <span className={"font-mono text-label-sm text-primary tabular-nums"}>
            {"214 lượt kích hoạt/tháng"}
          </span>
          <button type={"button"} className={"px-3 py-1.5 rounded-md bg-primary text-on-primary font-label text-label-sm"} data-demo-action={"placeholder"}>
            {"Chỉnh sửa"}
          </button>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col justify-between gap-4"}>
        <div className={"flex flex-col gap-2"}>
          <div className={"flex items-center justify-between"}>
            <span className={"font-title text-title-lg text-on-surface"}>
              {"Premium"}
            </span>
            <span className={"px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
              {"Đang mở"}
            </span>
          </div>
          <div className={"font-mono text-headline-md text-on-surface tabular-nums"}>
            {"59.000₫ "}
            <span className={"font-body text-body-md text-on-surface-muted"}>
              {"/ tháng"}
            </span>
          </div>
          <ul className={"flex flex-col gap-1.5 pt-2 font-body text-body-md text-on-surface-muted"}>
            <li>
              {"• Không giới hạn chuyến đi & thành viên"}
            </li>
            <li>
              {"• 60 AI Credits / tháng + ưu tiên xử lý"}
            </li>
            <li>
              {"• Tải bản đồ & lịch trình ngoại tuyến"}
            </li>
          </ul>
        </div>
        <div className={"pt-3 border-t border-border flex items-center justify-between"}>
          <span className={"font-mono text-label-sm text-primary tabular-nums"}>
            {"428 thuê bao hoạt động"}
          </span>
          <button type={"button"} className={"px-3 py-1.5 rounded-md border border-border text-on-surface font-label text-label-sm"} data-demo-action={"placeholder"}>
            {"Chỉnh sửa"}
          </button>
        </div>
      </article>
    </section>
    <section className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
      <div className={"flex items-center justify-between"}>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Cấu hình nhanh gói: Trip Pass"}
        </h2>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Áp dụng cho đơn hàng mới (không ảnh hưởng gói đã mua)"}
        </span>
      </div>
      <div className={"grid grid-cols-1 md:grid-cols-3 gap-gutter-md"}>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"adm-16-plan-price"} className={"font-label text-label-md text-on-surface"}>
            {"Giá bán (VND)"}
          </label>
          <input id={"adm-16-plan-price"} type={"number"} className={"rounded-md border border-border bg-background px-3 py-2 font-mono text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"29000"} />
        </div>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"adm-16-plan-credits"} className={"font-label text-label-md text-on-surface"}>
            {"Hạn mức AI Credits"}
          </label>
          <input id={"adm-16-plan-credits"} type={"number"} className={"rounded-md border border-border bg-background px-3 py-2 font-mono text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"15"} />
        </div>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"adm-16-plan-status"} className={"font-label text-label-md text-on-surface"}>
            {"Trạng thái hiển thị"}
          </label>
          <select id={"adm-16-plan-status"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
            <option>
              {"Công khai trên trang bảng giá"}
            </option>
            <option>
              {"Chỉ gia hạn (Ẩn đăng ký mới)"}
            </option>
            <option>
              {"Tạm ngưng"}
            </option>
          </select>
        </div>
      </div>
      <div className={"flex justify-end gap-3 pt-2"}>
        <button type={"button"} className={"px-4 py-2 rounded-md border border-border text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Khôi phục mặc định"}
        </button>
        <button type={"button"} className={"px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Lưu thay đổi gói"}
        </button>
      </div>
    </section>
  </main>
</div>

    </div>
  );
}
