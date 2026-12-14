import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"user-10"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl max-w-[960px] w-full mx-auto flex flex-col gap-gutter-lg"}>
    <nav aria-label={"Danh mục cài đặt"} className={"flex items-center gap-2 overflow-x-auto pb-1 border-b border-border"}>
      <Link href={"/settings"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Tài khoản"}
      </Link>
      <Link href={"/screens/user-09"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Bảo mật"}
      </Link>
      <Link href={"/screens/user-10"} aria-current={"page"} className={"px-3.5 py-2 rounded-md bg-secondary text-on-secondary font-label text-label-lg shrink-0"}>
        {"Thông báo & Quyền riêng tư"}
      </Link>
    </nav>
    <section className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
      <h1 className={"font-title text-title-lg text-on-surface"}>
        {"Tùy chọn thông báo"}
      </h1>
      <div className={"divide-y divide-border"}>
        <label className={"py-3 flex items-center justify-between gap-4 cursor-pointer"}>
          <div>
            <span className={"block font-label text-label-lg text-on-surface"}>
              {"Cập nhật chi tiêu & chia tiền nhóm"}
            </span>
            <span className={"font-body text-body-md text-on-surface-muted"}>
              {"Nhận thông báo khi có thành viên thêm hóa đơn mới hoặc đánh dấu tất toán."}
            </span>
          </div>
          <input type={"checkbox"} className={"rounded-sm text-primary focus:ring-primary"} defaultChecked={true} />
        </label>
        <label className={"py-3 flex items-center justify-between gap-4 cursor-pointer"}>
          <div>
            <span className={"block font-label text-label-lg text-on-surface"}>
              {"Thay đổi lịch trình chuyến đi"}
            </span>
            <span className={"font-body text-body-md text-on-surface-muted"}>
              {"Thông báo khi thành viên thêm hoặc đổi giờ địa điểm tham quan."}
            </span>
          </div>
          <input type={"checkbox"} className={"rounded-sm text-primary focus:ring-primary"} defaultChecked={true} />
        </label>
        <label className={"py-3 flex items-center justify-between gap-4 cursor-pointer"}>
          <div>
            <span className={"block font-label text-label-lg text-on-surface"}>
              {"Bản tin gợi ý điểm đến theo mùa"}
            </span>
            <span className={"font-body text-body-md text-on-surface-muted"}>
              {"Nhận email mỗi tuần về các điểm đến đẹp trong tháng."}
            </span>
          </div>
          <input type={"checkbox"} className={"rounded-sm text-primary focus:ring-primary"} />
        </label>
      </div>
    </section>
    <section className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
      <h2 className={"font-title text-title-lg text-on-surface"}>
        {"Quyền riêng tư mặc định"}
      </h2>
      <label className={"flex items-center justify-between gap-4 cursor-pointer"}>
        <div>
          <span className={"block font-label text-label-lg text-on-surface"}>
            {"Ẩn chi phí cá nhân khi chia sẻ lịch trình lên Cộng đồng"}
          </span>
          <span className={"font-body text-body-md text-on-surface-muted"}>
            {"Chỉ hiển thị chi phí ước tính tham khảo, không hiển thị bảng chia tiền nhóm."}
          </span>
        </div>
        <input type={"checkbox"} className={"rounded-sm text-primary focus:ring-primary"} defaultChecked={true} />
      </label>
    </section>
  </main>
</div>

    </div>
  );
}
