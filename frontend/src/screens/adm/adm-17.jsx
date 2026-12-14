import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"adm-17"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1240px] w-full mx-auto"}>
    <div className={"flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3"}>
      <div className={"flex flex-wrap gap-2"}>
        <Link href={"/screens/adm-17"} className={"px-3.5 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"}>
          {"Đơn hàng thanh toán"}
        </Link>
        <Link href={"/screens/adm-19"} className={"px-3.5 py-2 rounded-md bg-surface border border-border text-on-surface font-label text-label-md"}>
          {"Phân tích doanh thu"}
        </Link>
      </div>
      <button type={"button"} className={"px-3 py-1.5 rounded-md border border-border bg-surface text-on-surface font-label text-label-sm"} data-demo-action={"placeholder"}>
        {"Xuất CSV đối soát"}
      </button>
    </div>
    <section className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-wrap items-center gap-3"}>
      <input type={"search"} aria-label={"Tìm mã đơn hàng"} placeholder={"Tìm mã đơn #TM-..., email khách hàng..."} className={"flex-1 min-w-[220px] rounded-md border border-border bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} />
      <select aria-label={"Trạng thái thanh toán"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
        <option>
          {"Tất cả trạng thái"}
        </option>
        <option>
          {"Thành công"}
        </option>
        <option>
          {"Đang chờ"}
        </option>
        <option>
          {"Thất bại"}
        </option>
        <option>
          {"Hết hạn"}
        </option>
      </select>
      <select aria-label={"Gói dịch vụ"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
        <option>
          {"Tất cả sản phẩm"}
        </option>
        <option>
          {"Premium (59.000₫)"}
        </option>
        <option>
          {"Trip Pass (29.000₫)"}
        </option>
        <option>
          {"Gói AI Credits"}
        </option>
      </select>
    </section>
    <section className={"bg-surface border border-border rounded-xl overflow-hidden"}>
      <div className={"overflow-x-auto"}>
        <table className={"w-full text-left border-collapse"}>
          <thead>
            <tr className={"bg-background border-b border-border font-label text-label-md text-on-surface-muted"}>
              <th className={"py-3 px-4"}>
                {"Mã đơn"}
              </th>
              <th className={"py-3 px-4"}>
                {"Khách hàng"}
              </th>
              <th className={"py-3 px-4"}>
                {"Sản phẩm"}
              </th>
              <th className={"py-3 px-4"}>
                {"Số tiền"}
              </th>
              <th className={"py-3 px-4"}>
                {"Kênh"}
              </th>
              <th className={"py-3 px-4"}>
                {"Trạng thái"}
              </th>
              <th className={"py-3 px-4"}>
                {"Thời gian"}
              </th>
              <th className={"py-3 px-4 text-right"}>
                {"Chi tiết"}
              </th>
            </tr>
          </thead>
          <tbody className={"divide-y divide-border font-body text-body-md"}>
            <tr>
              <td className={"py-3.5 px-4 font-mono text-label-md tabular-nums"}>
                {"#TM-2026-8841"}
              </td>
              <td className={"py-3.5 px-4"}>
                {"minhanh.tran@gmail.com"}
              </td>
              <td className={"py-3.5 px-4"}>
                {"Premium 1 tháng"}
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"59.000₫"}
              </td>
              <td className={"py-3.5 px-4"}>
                {"VietQR"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
                  {"Thành công"}
                </span>
              </td>
              <td className={"py-3.5 px-4 font-mono text-label-sm tabular-nums"}>
                {"23:18 • 09/12"}
              </td>
              <td className={"py-3.5 px-4 text-right"}>
                <Link href={"/screens/adm-18"} className={"text-primary font-label text-label-sm"}>
                  {"Xem"}
                </Link>
              </td>
            </tr>
            <tr>
              <td className={"py-3.5 px-4 font-mono text-label-md tabular-nums"}>
                {"#TM-2026-8840"}
              </td>
              <td className={"py-3.5 px-4"}>
                {"hoangnam.le@outlook.com"}
              </td>
              <td className={"py-3.5 px-4"}>
                {"Trip Pass (Đà Lạt)"}
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"29.000₫"}
              </td>
              <td className={"py-3.5 px-4"}>
                {"VietQR"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm"}>
                  {"Đang chờ"}
                </span>
              </td>
              <td className={"py-3.5 px-4 font-mono text-label-sm tabular-nums"}>
                {"23:10 • 09/12"}
              </td>
              <td className={"py-3.5 px-4 text-right"}>
                <Link href={"/screens/adm-18"} className={"text-primary font-label text-label-sm"}>
                  {"Xem"}
                </Link>
              </td>
            </tr>
            <tr>
              <td className={"py-3.5 px-4 font-mono text-label-md tabular-nums"}>
                {"#TM-2026-8839"}
              </td>
              <td className={"py-3.5 px-4"}>
                {"linhchi.pham@gmail.com"}
              </td>
              <td className={"py-3.5 px-4"}>
                {"50 AI Credits"}
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"49.000₫"}
              </td>
              <td className={"py-3.5 px-4"}>
                {"Thẻ nội địa"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-error-container text-on-error-container font-label text-label-sm"}>
                  {"Thất bại"}
                </span>
              </td>
              <td className={"py-3.5 px-4 font-mono text-label-sm tabular-nums"}>
                {"22:40 • 09/12"}
              </td>
              <td className={"py-3.5 px-4 text-right"}>
                <Link href={"/screens/adm-18"} className={"text-primary font-label text-label-sm"}>
                  {"Xem"}
                </Link>
              </td>
            </tr>
            <tr>
              <td className={"py-3.5 px-4 font-mono text-label-md tabular-nums"}>
                {"#TM-2026-8838"}
              </td>
              <td className={"py-3.5 px-4"}>
                {"tuananh.vo@gmail.com"}
              </td>
              <td className={"py-3.5 px-4"}>
                {"Premium 1 tháng"}
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"59.000₫"}
              </td>
              <td className={"py-3.5 px-4"}>
                {"VietQR"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
                  {"Hết hạn"}
                </span>
              </td>
              <td className={"py-3.5 px-4 font-mono text-label-sm tabular-nums"}>
                {"21:55 • 09/12"}
              </td>
              <td className={"py-3.5 px-4 text-right"}>
                <Link href={"/screens/adm-18"} className={"text-primary font-label text-label-sm"}>
                  {"Xem"}
                </Link>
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
