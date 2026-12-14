import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"adm-14"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1240px] w-full mx-auto"}>
    <div className={"flex flex-wrap items-center justify-between gap-gutter-md border-b border-border pb-3"}>
      <div className={"flex flex-wrap gap-2"}>
        <Link href={"/screens/adm-13"} className={"px-3.5 py-2 rounded-md bg-surface border border-border text-on-surface hover:bg-background font-label text-label-md"}>
          {"Lịch trình & Bài viết (18)"}
        </Link>
        <Link href={"/screens/adm-14"} className={"px-3.5 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"}>
          {"Đánh giá & Bình luận (9)"}
        </Link>
        <Link href={"/screens/adm-15"} className={"px-3.5 py-2 rounded-md bg-surface border border-border text-on-surface hover:bg-background font-label text-label-md"}>
          {"Báo cáo vi phạm (12)"}
        </Link>
      </div>
      <div className={"flex items-center gap-2"}>
        <button type={"button"} className={"px-3 py-1.5 rounded-md border border-border bg-surface text-on-surface font-label text-label-sm"} data-demo-action={"placeholder"}>
          {"Quy tắc lọc từ khóa (42)"}
        </button>
      </div>
    </div>
    <section className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-wrap items-center gap-3"}>
      <input type={"search"} aria-label={"Tìm nội dung bình luận"} placeholder={"Tìm nội dung bình luận, địa điểm, người dùng..."} className={"flex-1 min-w-[220px] rounded-md border border-border bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} />
      <select aria-label={"Loại phản hồi"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
        <option>
          {"Tất cả (Đánh giá & Bình luận)"}
        </option>
        <option>
          {"Đánh giá địa điểm"}
        </option>
        <option>
          {"Bình luận lịch trình"}
        </option>
      </select>
      <select aria-label={"Lý do gắn cờ"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
        <option>
          {"Tất cả lý do"}
        </option>
        <option>
          {"Từ khóa thô tục / Xúc phạm"}
        </option>
        <option>
          {"Chèn số điện thoại / Zalo"}
        </option>
        <option>
          {"Đánh giá ảo (Review Bomb)"}
        </option>
      </select>
    </section>
    <section className={"flex flex-col gap-gutter-md"}>
      <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-3"}>
        <div className={"flex flex-wrap items-center justify-between gap-2"}>
          <div className={"flex items-center gap-3"}>
            <span className={"px-2.5 py-0.5 rounded-full bg-error-container text-on-error-container font-label text-label-sm"}>
              {"Gắn cờ tự động: Chèn liên hệ quảng cáo"}
            </span>
            <span className={"font-mono text-label-sm text-on-surface-muted tabular-nums"}>
              {"#REV-3310 • 22:50 09/12"}
            </span>
          </div>
          <span className={"font-label text-label-sm text-on-surface-muted"}>
            {"Địa điểm: "}
            <strong className={"text-primary"}>
              {"Bà Nà Hills (Đà Nẵng)"}
            </strong>
          </span>
        </div>
        <p className={"font-body text-body-md text-on-surface bg-background p-3 rounded-lg border border-border"}>
          {"\n            \"Đi cáp treo đẹp nhưng vé mua ở quầy đắt lắm, ai cần vé giá sỉ ib Zalo 0909***888 mình xuất vé nhanh trong 5 phút nhé...\"\n          "}
        </p>
        <div className={"flex flex-wrap items-center justify-between gap-3 pt-1"}>
          <div className={"flex items-center gap-3 font-label text-label-sm text-on-surface-muted"}>
            <span>
              {"Người đăng: "}
              <strong className={"text-on-surface"}>
                {"ve_re_danang99"}
              </strong>
            </span>
            <span>
              {"•"}
            </span>
            <span>
              {"Đánh giá: "}
              <strong className={"font-mono text-accent-text"}>
                {"2.0 ★"}
              </strong>
            </span>
          </div>
          <div className={"flex items-center gap-2"}>
            <button type={"button"} className={"px-3 py-1.5 rounded-md border border-border text-on-surface font-label text-label-sm hover:bg-background"} data-demo-action={"placeholder"}>
              {"Giữ lại (Bỏ qua cờ)"}
            </button>
            <button type={"button"} className={"px-3 py-1.5 rounded-md bg-warning-container text-on-warning-container font-label text-label-sm"} data-demo-action={"placeholder"}>
              {"Ẩn & Cảnh cáo"}
            </button>
            <button type={"button"} className={"px-3 py-1.5 rounded-md bg-error-container text-on-error-container font-label text-label-sm"} data-demo-action={"placeholder"}>
              {"Xóa bình luận"}
            </button>
          </div>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-3"}>
        <div className={"flex flex-wrap items-center justify-between gap-2"}>
          <div className={"flex items-center gap-3"}>
            <span className={"px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm"}>
              {"Người dùng báo cáo (3 lượt)"}
            </span>
            <span className={"font-mono text-label-sm text-on-surface-muted tabular-nums"}>
              {"#CMT-8104 • 20:14 09/12"}
            </span>
          </div>
          <span className={"font-label text-label-sm text-on-surface-muted"}>
            {"Bài viết: "}
            <strong className={"text-primary"}>
              {"Kinh nghiệm săn mây Tà Xùa"}
            </strong>
          </span>
        </div>
        <p className={"font-body text-body-md text-on-surface bg-background p-3 rounded-lg border border-border"}>
          {"\n            \"Bài viết viết sai hết đường đi rồi, đường lên sống lưng khủng long giờ cấm xe máy từ tuần trước mà vẫn chỉ người ta đi.\"\n          "}
        </p>
        <div className={"flex flex-wrap items-center justify-between gap-3 pt-1"}>
          <div className={"flex items-center gap-3 font-label text-label-sm text-on-surface-muted"}>
            <span>
              {"Người đăng: "}
              <strong className={"text-on-surface"}>
                {"phuot_thu_taybac"}
              </strong>
            </span>
            <span>
              {"•"}
            </span>
            <span>
              {"Ghi chú hệ thống: "}
              <strong className={"text-on-surface"}>
                {"Không có từ ngữ vi phạm"}
              </strong>
            </span>
          </div>
          <div className={"flex items-center gap-2"}>
            <button type={"button"} className={"px-3 py-1.5 rounded-md bg-primary text-on-primary font-label text-label-sm"} data-demo-action={"placeholder"}>
              {"Giữ lại & Đóng báo cáo"}
            </button>
            <Link href={"/screens/adm-15"} className={"px-3 py-1.5 rounded-md border border-border text-on-surface font-label text-label-sm hover:bg-background"}>
              {"Xem chi tiết"}
            </Link>
          </div>
        </div>
      </article>
    </section>
  </main>
</div>

    </div>
  );
}
