import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"pay-11"}>



<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1040px] w-full mx-auto"}>
    <section className={"bg-surface border border-border rounded-xl overflow-hidden"}>
      <div className={"overflow-x-auto"}>
        <table className={"w-full text-left border-collapse"}>
          <thead>
            <tr className={"bg-background border-b border-border font-label text-label-md text-on-surface-muted"}>
              <th className={"py-3 px-4"}>
                {"Mã giao dịch (Demo)"}
              </th>
              <th className={"py-3 px-4"}>
                {"Gói dịch vụ"}
              </th>
              <th className={"py-3 px-4"}>
                {"Ngày tạo"}
              </th>
              <th className={"py-3 px-4"}>
                {"Số tiền"}
              </th>
              <th className={"py-3 px-4"}>
                {"Trạng thái"}
              </th>
              <th className={"py-3 px-4 text-right"}>
                {"Chi tiết"}
              </th>
            </tr>
          </thead>
          <tbody className={"divide-y divide-border font-body text-body-md"}>
            <tr>
              <td className={"py-3.5 px-4 font-mono text-label-md text-on-surface tabular-nums"}>
                {"TM-SANDBOX-261209"}
              </td>
              <td className={"py-3.5 px-4"}>
                {"Trip Pass (Đà Lạt 4N3Đ)"}
              </td>
              <td className={"py-3.5 px-4 font-mono text-label-md tabular-nums"}>
                {"09/12/2026"}
              </td>
              <td className={"py-3.5 px-4 font-mono text-primary tabular-nums"}>
                {"29.000₫"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
                  {"Thành công (Demo)"}
                </span>
              </td>
              <td className={"py-3.5 px-4 text-right"}>
                <Link href={"/screens/pay-12"} className={"font-label text-label-md text-primary hover:underline"}>
                  {"Xem"}
                </Link>
              </td>
            </tr>
            <tr>
              <td className={"py-3.5 px-4 font-mono text-label-md text-on-surface tabular-nums"}>
                {"TM-SANDBOX-261114"}
              </td>
              <td className={"py-3.5 px-4"}>
                {"Gói 15 lượt AI bổ sung"}
              </td>
              <td className={"py-3.5 px-4 font-mono text-label-md tabular-nums"}>
                {"14/11/2026"}
              </td>
              <td className={"py-3.5 px-4 font-mono text-on-surface tabular-nums"}>
                {"19.000₫"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-error-container text-on-error-container font-label text-label-sm"}>
                  {"Đã huỷ (Demo)"}
                </span>
              </td>
              <td className={"py-3.5 px-4 text-right"}>
                <Link href={"/screens/pay-12"} className={"font-label text-label-md text-primary hover:underline"}>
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
