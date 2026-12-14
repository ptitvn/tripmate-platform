import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"adm-13"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1240px] w-full mx-auto"}>
    <div className={"flex flex-wrap items-center justify-between gap-gutter-md border-b border-border pb-3"}>
      <div className={"flex flex-wrap gap-2"}>
        <Link href={"/screens/adm-13"} className={"px-3.5 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"}>
          {"Lịch trình & Bài viết (18)"}
        </Link>
        <Link href={"/screens/adm-14"} className={"px-3.5 py-2 rounded-md bg-surface border border-border text-on-surface hover:bg-background font-label text-label-md"}>
          {"Đánh giá & Bình luận (9)"}
        </Link>
        <Link href={"/screens/adm-15"} className={"px-3.5 py-2 rounded-md bg-surface border border-border text-on-surface hover:bg-background font-label text-label-md"}>
          {"Báo cáo vi phạm (12)"}
        </Link>
      </div>
      <span className={"font-label text-label-sm text-on-surface-muted"}>
        {"Quyền hiện tại: "}
        <strong className={"text-on-surface"}>
          {"Duyệt / Ẩn bài • Không có quyền xóa vĩnh viễn"}
        </strong>
      </span>
    </div>
    <section className={"grid grid-cols-2 lg:grid-cols-4 gap-gutter-md"}>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Chờ duyệt thủ công"}
        </span>
        <span className={"font-mono text-headline-sm text-accent-text tabular-nums"}>
          {"18"}
        </span>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"6 bài có cờ cảnh báo AI"}
        </span>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Đã duyệt hôm nay"}
        </span>
        <span className={"font-mono text-headline-sm text-primary tabular-nums"}>
          {"142"}
        </span>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Thời gian xử lý TB: 4 phút"}
        </span>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Tự động gắn cờ (Spam/Link)"}
        </span>
        <span className={"font-mono text-headline-sm text-error tabular-nums"}>
          {"7"}
        </span>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Độ tin cậy bộ lọc 94.2%"}
        </span>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Đã ẩn tuần này"}
        </span>
        <span className={"font-mono text-headline-sm text-on-surface tabular-nums"}>
          {"23"}
        </span>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"1.2% tổng bài đăng"}
        </span>
      </article>
    </section>
    <section className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-wrap items-center gap-3"}>
      <div className={"flex-1 min-w-[220px]"}>
        <label htmlFor={"adm-13-search-mod"} className={"sr-only"}>
          {"Tìm bài viết hoặc tác giả"}
        </label>
        <input id={"adm-13-search-mod"} type={"search"} placeholder={"Tìm tiêu đề, tác giả, mã bài #POST..."} className={"w-full rounded-md border border-border bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} />
      </div>
      <select aria-label={"Loại nội dung"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
        <option>
          {"Tất cả loại nội dung"}
        </option>
        <option>
          {"Lịch trình công khai"}
        </option>
        <option>
          {"Bài viết chia sẻ (Story)"}
        </option>
      </select>
      <select aria-label={"Trạng thái kiểm duyệt"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
        <option>
          {"Chờ duyệt (18)"}
        </option>
        <option>
          {"Bị gắn cờ AI (6)"}
        </option>
        <option>
          {"Đã duyệt"}
        </option>
        <option>
          {"Đã ẩn"}
        </option>
      </select>
      <select aria-label={"Khoảng thời gian"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
        <option>
          {"24 giờ qua"}
        </option>
        <option>
          {"7 ngày qua"}
        </option>
        <option>
          {"30 ngày qua"}
        </option>
      </select>
    </section>
    <section className={"bg-surface border border-border rounded-xl overflow-hidden"}>
      <div className={"p-gutter-md border-b border-border flex items-center justify-between"}>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Hàng đợi kiểm duyệt nội dung"}
        </h2>
        <span className={"font-mono text-label-sm text-on-surface-muted tabular-nums"}>
          {"Hiển thị 4 / 18 mục chờ duyệt"}
        </span>
      </div>
      <div className={"overflow-x-auto"}>
        <table className={"w-full text-left border-collapse"}>
          <thead>
            <tr className={"bg-background border-b border-border font-label text-label-md text-on-surface-muted"}>
              <th className={"py-3 px-4"}>
                {"Nội dung & Mã"}
              </th>
              <th className={"py-3 px-4"}>
                {"Tác giả"}
              </th>
              <th className={"py-3 px-4"}>
                {"Loại"}
              </th>
              <th className={"py-3 px-4"}>
                {"Tín hiệu AI"}
              </th>
              <th className={"py-3 px-4"}>
                {"Thời gian gửi"}
              </th>
              <th className={"py-3 px-4 text-right"}>
                {"Thao tác"}
              </th>
            </tr>
          </thead>
          <tbody className={"divide-y divide-border font-body text-body-md"}>
            <tr className={"hover:bg-background/60"}>
              <td className={"py-3.5 px-4"}>
                <div className={"font-title text-title-md text-on-surface"}>
                  {"Review homestay Đà Lạt + Mã giảm giá 50%"}
                </div>
                <div className={"font-mono text-label-sm text-on-surface-muted"}>
                  {"#POST-9412 • Có 3 liên kết ngoài"}
                </div>
              </td>
              <td className={"py-3.5 px-4"}>
                <div className={"font-label text-label-md text-on-surface"}>
                  {"minhtuan_travel"}
                </div>
                <div className={"font-label text-label-sm text-on-surface-muted"}>
                  {"Tài khoản mới (2 ngày)"}
                </div>
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
                  {"Story"}
                </span>
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-error-container text-on-error-container font-label text-label-sm"}>
                  {"Nghi spam quảng cáo (91%)"}
                </span>
              </td>
              <td className={"py-3.5 px-4 font-mono text-label-md tabular-nums"}>
                {"23:12 • 09/12"}
              </td>
              <td className={"py-3.5 px-4 text-right"}>
                <div className={"inline-flex items-center gap-2"}>
                  <Link href={"/screens/adm-15"} className={"px-2.5 py-1.5 rounded-md border border-border text-on-surface hover:bg-background font-label text-label-sm"}>
                    {"Xem chi tiết"}
                  </Link>
                  <button type={"button"} className={"px-2.5 py-1.5 rounded-md bg-error-container text-on-error-container font-label text-label-sm"} data-demo-action={"placeholder"}>
                    {"Ẩn bài"}
                  </button>
                </div>
              </td>
            </tr>
            <tr className={"hover:bg-background/60"}>
              <td className={"py-3.5 px-4"}>
                <div className={"font-title text-title-md text-on-surface"}>
                  {"Lịch trình Phú Quốc 4N3Đ tiết kiệm cho gia đình"}
                </div>
                <div className={"font-mono text-label-sm text-on-surface-muted"}>
                  {"#ITIN-4821 • 14 điểm đến • 12 ảnh"}
                </div>
              </td>
              <td className={"py-3.5 px-4"}>
                <div className={"font-label text-label-md text-on-surface"}>
                  {"Lan Anh Nguyễn"}
                </div>
                <div className={"font-label text-label-sm text-primary"}>
                  {"Tác giả uy tín (18 bài)"}
                </div>
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm"}>
                  {"Lịch trình"}
                </span>
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
                  {"An toàn (99%)"}
                </span>
              </td>
              <td className={"py-3.5 px-4 font-mono text-label-md tabular-nums"}>
                {"22:45 • 09/12"}
              </td>
              <td className={"py-3.5 px-4 text-right"}>
                <div className={"inline-flex items-center gap-2"}>
                  <button type={"button"} className={"px-2.5 py-1.5 rounded-md bg-primary text-on-primary font-label text-label-sm"} data-demo-action={"placeholder"}>
                    {"Duyệt công khai"}
                  </button>
                  <button type={"button"} className={"px-2.5 py-1.5 rounded-md border border-border text-on-surface font-label text-label-sm"} data-demo-action={"placeholder"}>
                    {"Từ chối"}
                  </button>
                </div>
              </td>
            </tr>
            <tr className={"hover:bg-background/60"}>
              <td className={"py-3.5 px-4"}>
                <div className={"font-title text-title-md text-on-surface"}>
                  {"Trekking Tà Năng - Phan Dũng mùa khô cần lưu ý gì?"}
                </div>
                <div className={"font-mono text-label-sm text-on-surface-muted"}>
                  {"#POST-9409 • 6 ảnh"}
                </div>
              </td>
              <td className={"py-3.5 px-4"}>
                <div className={"font-label text-label-md text-on-surface"}>
                  {"Hoàng Bách"}
                </div>
                <div className={"font-label text-label-sm text-on-surface-muted"}>
                  {"Đã xác thực email"}
                </div>
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
                  {"Story"}
                </span>
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm"}>
                  {"Kiểm tra ảnh bản đồ"}
                </span>
              </td>
              <td className={"py-3.5 px-4 font-mono text-label-md tabular-nums"}>
                {"21:30 • 09/12"}
              </td>
              <td className={"py-3.5 px-4 text-right"}>
                <div className={"inline-flex items-center gap-2"}>
                  <button type={"button"} className={"px-2.5 py-1.5 rounded-md bg-primary text-on-primary font-label text-label-sm"} data-demo-action={"placeholder"}>
                    {"Duyệt công khai"}
                  </button>
                  <Link href={"/screens/adm-15"} className={"px-2.5 py-1.5 rounded-md border border-border text-on-surface font-label text-label-sm"}>
                    {"Xem"}
                  </Link>
                </div>
              </td>
            </tr>
            <tr className={"hover:bg-background/60"}>
              <td className={"py-3.5 px-4"}>
                <div className={"font-title text-title-md text-on-surface"}>
                  {"Hà Giang 3N2Đ tự lái xe máy cùng nhóm bạn"}
                </div>
                <div className={"font-mono text-label-sm text-on-surface-muted"}>
                  {"#ITIN-4817 • 9 điểm đến"}
                </div>
              </td>
              <td className={"py-3.5 px-4"}>
                <div className={"font-label text-label-md text-on-surface"}>
                  {"Quốc Bảo"}
                </div>
                <div className={"font-label text-label-sm text-on-surface-muted"}>
                  {"Gói Premium"}
                </div>
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm"}>
                  {"Lịch trình"}
                </span>
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
                  {"An toàn (98%)"}
                </span>
              </td>
              <td className={"py-3.5 px-4 font-mono text-label-md tabular-nums"}>
                {"20:10 • 09/12"}
              </td>
              <td className={"py-3.5 px-4 text-right"}>
                <div className={"inline-flex items-center gap-2"}>
                  <button type={"button"} className={"px-2.5 py-1.5 rounded-md bg-primary text-on-primary font-label text-label-sm"} data-demo-action={"placeholder"}>
                    {"Duyệt công khai"}
                  </button>
                  <button type={"button"} className={"px-2.5 py-1.5 rounded-md border border-border text-on-surface font-label text-label-sm"} data-demo-action={"placeholder"}>
                    {"Từ chối"}
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </main>
</div>

    </div>
  );
}
