
export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"adm-24"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1240px] w-full mx-auto"}>
    <section className={"grid grid-cols-2 lg:grid-cols-4 gap-gutter-md"}>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Tổng lượt chuyển hướng (30 ngày)"}
        </span>
        <span className={"font-mono text-headline-sm text-on-surface tabular-nums"}>
          {"6.420"}
        </span>
        <span className={"font-label text-label-sm text-primary tabular-nums"}>
          {"+18.4% so với tháng trước"}
        </span>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Lưu lại thông tin đặt phòng"}
        </span>
        <span className={"font-mono text-headline-sm text-primary tabular-nums"}>
          {"1.140"}
        </span>
        <span className={"font-label text-label-sm text-on-surface-muted tabular-nums"}>
          {"17.8% tỷ lệ hoàn tất lưu"}
        </span>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Đối tác dẫn đầu"}
        </span>
        <span className={"font-title text-headline-sm text-on-surface"}>
          {"Booking.com"}
        </span>
        <span className={"font-label text-label-sm text-on-surface-muted tabular-nums"}>
          {"46.2% tổng lượt click"}
        </span>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Hoa hồng ước tính"}
        </span>
        <span className={"font-mono text-headline-sm text-accent-text tabular-nums"}>
          {"2,80tr₫"}
        </span>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Chờ đối soát từ đối tác OTA"}
        </span>
      </article>
    </section>
    <section className={"bg-surface border border-border rounded-xl overflow-hidden"}>
      <div className={"p-gutter-md border-b border-border flex items-center justify-between"}>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Hiệu suất theo đối tác đặt phòng ngoài"}
        </h2>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"TripMate chỉ chuyển hướng, không trực tiếp thu tiền phòng"}
        </span>
      </div>
      <div className={"overflow-x-auto"}>
        <table className={"w-full text-left border-collapse"}>
          <thead>
            <tr className={"bg-background border-b border-border font-label text-label-md text-on-surface-muted"}>
              <th className={"py-3 px-4"}>
                {"Đối tác"}
              </th>
              <th className={"py-3 px-4"}>
                {"Lượt chuyển hướng"}
              </th>
              <th className={"py-3 px-4"}>
                {"Lưu phòng vào chuyến đi"}
              </th>
              <th className={"py-3 px-4"}>
                {"Điểm đến phổ biến"}
              </th>
              <th className={"py-3 px-4"}>
                {"Trạng thái liên kết"}
              </th>
            </tr>
          </thead>
          <tbody className={"divide-y divide-border font-body text-body-md"}>
            <tr>
              <td className={"py-3.5 px-4 font-title text-title-md text-on-surface"}>
                {"Booking.com"}
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"2.966"}
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"542"}
              </td>
              <td className={"py-3.5 px-4"}>
                {"Đà Lạt, Phú Quốc, Hội An"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
                  {"Hoạt động"}
                </span>
              </td>
            </tr>
            <tr>
              <td className={"py-3.5 px-4 font-title text-title-md text-on-surface"}>
                {"Agoda"}
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"2.118"}
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"389"}
              </td>
              <td className={"py-3.5 px-4"}>
                {"Đà Nẵng, Nha Trang, Vũng Tàu"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
                  {"Hoạt động"}
                </span>
              </td>
            </tr>
            <tr>
              <td className={"py-3.5 px-4 font-title text-title-md text-on-surface"}>
                {"Traveloka"}
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"1.336"}
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"209"}
              </td>
              <td className={"py-3.5 px-4"}>
                {"Sapa, Hà Nội, TP.HCM"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
                  {"Hoạt động"}
                </span>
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
