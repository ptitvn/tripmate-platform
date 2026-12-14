import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"adm-23"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1240px] w-full mx-auto"}>
    <section className={"grid grid-cols-2 lg:grid-cols-4 gap-gutter-md"}>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Tổng lượt gọi Maps (Tháng 12)"}
        </span>
        <span className={"font-mono text-headline-sm text-on-surface tabular-nums"}>
          {"124.800"}
        </span>
        <span className={"font-label text-label-sm text-primary"}>
          {"Trong giới hạn gói miễn phí + tín dụng"}
        </span>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Chi phí ước tính T12"}
        </span>
        <span className={"font-mono text-headline-sm text-accent-text tabular-nums"}>
          {"2,15tr₫"}
        </span>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Đã trừ 200$ credit/tháng"}
        </span>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Tỷ lệ Cache Places"}
        </span>
        <span className={"font-mono text-headline-sm text-primary tabular-nums"}>
          {"78.4%"}
        </span>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Giảm đáng kể Places Details"}
        </span>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"API Key đang dùng"}
        </span>
        <span className={"font-mono text-title-md text-on-surface"}>
          {"AIzaSy****_x9Q"}
        </span>
        <span className={"font-label text-label-sm text-primary"}>
          {"Giới hạn theo domain tripmate.vn"}
        </span>
      </article>
    </section>
    <section className={"bg-surface border border-border rounded-xl overflow-hidden"}>
      <div className={"p-gutter-md border-b border-border flex items-center justify-between"}>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Chi tiết theo dịch vụ Google Maps Platform"}
        </h2>
        <Link href={"/screens/adm-24"} className={"text-primary font-label text-label-sm"}>
          {"Xem phân tích đặt phòng →"}
        </Link>
      </div>
      <div className={"overflow-x-auto"}>
        <table className={"w-full text-left border-collapse"}>
          <thead>
            <tr className={"bg-background border-b border-border font-label text-label-md text-on-surface-muted"}>
              <th className={"py-3 px-4"}>
                {"API Endpoint"}
              </th>
              <th className={"py-3 px-4"}>
                {"Lượt gọi (Tháng)"}
              </th>
              <th className={"py-3 px-4"}>
                {"Hạn mức / Ngày"}
              </th>
              <th className={"py-3 px-4"}>
                {"Độ trễ TB"}
              </th>
              <th className={"py-3 px-4"}>
                {"Trạng thái"}
              </th>
            </tr>
          </thead>
          <tbody className={"divide-y divide-border font-body text-body-md"}>
            <tr>
              <td className={"py-3.5 px-4 font-mono text-label-md"}>
                {"Maps JavaScript SDK"}
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"62.400"}
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"10.000 / ngày"}
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"145 ms"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
                  {"Ổn định"}
                </span>
              </td>
            </tr>
            <tr>
              <td className={"py-3.5 px-4 font-mono text-label-md"}>
                {"Places Autocomplete & Details"}
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"38.120"}
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"5.000 / ngày"}
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"210 ms"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
                  {"Ổn định"}
                </span>
              </td>
            </tr>
            <tr>
              <td className={"py-3.5 px-4 font-mono text-label-md"}>
                {"Directions & Distance Matrix"}
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"24.280"}
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"3.000 / ngày"}
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"290 ms"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm"}>
                  {"68% hạn mức ngày"}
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
