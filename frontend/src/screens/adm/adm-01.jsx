import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"adm-01"}>





<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1240px] w-full mx-auto"}>
    <section className={"grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-gutter-md items-stretch"}>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Tổng người dùng đăng ký"}
        </span>
        <span className={"font-mono text-headline-sm text-on-surface tabular-nums"}>
          {"14.820"}
        </span>
        <span className={"font-label text-label-sm text-primary tabular-nums"}>
          {"+218 đăng ký mới (7 ngày)"}
        </span>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Người dùng hoạt động"}
        </span>
        <span className={"font-mono text-headline-sm text-on-surface tabular-nums"}>
          {"4.390"}
        </span>
        <span className={"font-label text-label-sm text-on-surface-muted tabular-nums"}>
          {"29.6% tỷ lệ hoạt động"}
        </span>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Tổng số chuyến đi"}
        </span>
        <span className={"font-mono text-headline-sm text-on-surface tabular-nums"}>
          {"9.640"}
        </span>
        <span className={"font-label text-label-sm text-primary tabular-nums"}>
          {"1.825 lịch trình công khai"}
        </span>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Gói Premium & Trip Pass"}
        </span>
        <span className={"font-mono text-headline-sm text-primary tabular-nums"}>
          {"642"}
        </span>
        <span className={"font-label text-label-sm text-on-surface-muted tabular-nums"}>
          {"Doanh thu tháng: 38,45tr₫"}
        </span>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Lượt AI API & Chi phí"}
        </span>
        <span className={"font-mono text-headline-sm text-on-surface tabular-nums"}>
          {"18.420"}
        </span>
        <span className={"font-label text-label-sm text-accent-text tabular-nums"}>
          {"Chi phí ước tính: 7,20tr₫"}
        </span>
      </article>
    </section>
    <section className={"grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch"}>
      <article className={"lg:col-span-8 bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
        <div className={"flex items-center justify-between"}>
          <div>
            <h2 className={"font-title text-title-lg text-on-surface"}>
              {"Tăng trưởng chuyến đi & Lượt AI (6 tháng)"}
            </h2>
            <p className={"font-body text-body-md text-on-surface-muted"}>
              {"Số liệu tổng hợp nội bộ (dữ liệu mẫu)."}
            </p>
          </div>
          <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
            {"Tháng 12/2026"}
          </span>
        </div>
        <div className={"flex flex-col gap-2 pt-4"}>
          <div className={"grid grid-cols-6 gap-3 items-end min-h-[160px] border-b border-border pb-1"}>
            <div className={"flex justify-center"}>
              <div className={"w-full max-w-[36px] bg-secondary rounded-t-md h-16"}></div>
            </div>
            <div className={"flex justify-center"}>
              <div className={"w-full max-w-[36px] bg-secondary rounded-t-md h-20"}></div>
            </div>
            <div className={"flex justify-center"}>
              <div className={"w-full max-w-[36px] bg-secondary rounded-t-md h-24"}></div>
            </div>
            <div className={"flex justify-center"}>
              <div className={"w-full max-w-[36px] bg-primary/70 rounded-t-md h-28"}></div>
            </div>
            <div className={"flex justify-center"}>
              <div className={"w-full max-w-[36px] bg-primary/85 rounded-t-md h-32"}></div>
            </div>
            <div className={"flex justify-center"}>
              <div className={"w-full max-w-[36px] bg-primary rounded-t-md h-36"}></div>
            </div>
          </div>
          <div className={"grid grid-cols-6 gap-3 text-center"}>
            <span className={"font-mono text-label-sm text-on-surface-muted"}>
              {"T7"}
            </span>
            <span className={"font-mono text-label-sm text-on-surface-muted"}>
              {"T8"}
            </span>
            <span className={"font-mono text-label-sm text-on-surface-muted"}>
              {"T9"}
            </span>
            <span className={"font-mono text-label-sm text-on-surface-muted"}>
              {"T10"}
            </span>
            <span className={"font-mono text-label-sm text-on-surface-muted"}>
              {"T11"}
            </span>
            <span className={"font-mono text-label-sm text-primary"}>
              {"T12"}
            </span>
          </div>
        </div>
      </article>
      <article className={"lg:col-span-4 bg-surface border border-border rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-md"}>
        <div className={"flex flex-col gap-3"}>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            {"Sức khoẻ hệ thống & Kiểm duyệt"}
          </h2>
          <div className={"p-3 rounded-lg bg-background border border-border flex items-center justify-between"}>
            <span className={"font-body text-body-md text-on-surface"}>
              {"Nội dung bị báo cáo"}
            </span>
            <Link href={"/screens/adm-12"} className={"px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-mono text-label-sm tabular-nums"}>
              {"12 chờ duyệt"}
            </Link>
          </div>
          <div className={"p-3 rounded-lg bg-background border border-border flex items-center justify-between"}>
            <span className={"font-body text-body-md text-on-surface"}>
              {"AI Gateway Latency"}
            </span>
            <span className={"font-mono text-label-md text-primary tabular-nums"}>
              {"420 ms"}
            </span>
          </div>
          <div className={"p-3 rounded-lg bg-background border border-border flex items-center justify-between"}>
            <span className={"font-body text-body-md text-on-surface"}>
              {"Dịch vụ bản đồ & Tile"}
            </span>
            <span className={"px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
              {"Hoạt động"}
            </span>
          </div>
        </div>
        <Link href={"/screens/adm-12"} className={"w-full text-center px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"}>
          {"Xử lý báo cáo ngay"}
        </Link>
      </article>
    </section>
    <section className={"bg-surface border border-border rounded-xl overflow-hidden"}>
      <div className={"p-gutter-md border-b border-border flex items-center justify-between"}>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Hoạt động quản trị gần đây"}
        </h2>
        <span className={"font-label text-label-md text-on-surface-muted"}>
          {"Cập nhật tự động"}
        </span>
      </div>
      <div className={"overflow-x-auto"}>
        <table className={"w-full text-left border-collapse"}>
          <thead>
            <tr className={"bg-background border-b border-border font-label text-label-md text-on-surface-muted"}>
              <th className={"py-3 px-4"}>
                {"Thời gian"}
              </th>
              <th className={"py-3 px-4"}>
                {"Quản trị viên"}
              </th>
              <th className={"py-3 px-4"}>
                {"Hành động"}
              </th>
              <th className={"py-3 px-4"}>
                {"Đối tượng"}
              </th>
            </tr>
          </thead>
          <tbody className={"divide-y divide-border font-body text-body-md"}>
            <tr>
              <td className={"py-3 px-4 font-mono text-label-md tabular-nums"}>
                {"23:15 • 09/12"}
              </td>
              <td className={"py-3 px-4"}>
                {"Admin #01"}
              </td>
              <td className={"py-3 px-4"}>
                {"Cập nhật thông tin địa điểm"}
              </td>
              <td className={"py-3 px-4 text-primary"}>
                {"Đồi chè Cầu Đất (Lâm Đồng)"}
              </td>
            </tr>
            <tr>
              <td className={"py-3 px-4 font-mono text-label-md tabular-nums"}>
                {"21:40 • 09/12"}
              </td>
              <td className={"py-3 px-4"}>
                {"Kiểm duyệt viên #03"}
              </td>
              <td className={"py-3 px-4"}>
                {"Ẩn bài viết vi phạm quảng cáo"}
              </td>
              <td className={"py-3 px-4"}>
                {"Báo cáo #RPT-884"}
              </td>
            </tr>
            <tr>
              <td className={"py-3 px-4 font-mono text-label-md tabular-nums"}>
                {"19:05 • 09/12"}
              </td>
              <td className={"py-3 px-4"}>
                {"Admin #01"}
              </td>
              <td className={"py-3 px-4"}>
                {"Thêm danh mục mới"}
              </td>
              <td className={"py-3 px-4"}>
                {"Cắm trại & Glamping"}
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
