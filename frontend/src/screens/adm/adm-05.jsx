import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"adm-05"}>



<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1200px] w-full mx-auto"}>
    <section className={"bg-surface border border-border rounded-xl overflow-hidden"}>
      <div className={"overflow-x-auto"}>
        <table className={"w-full text-left border-collapse"}>
          <thead>
            <tr className={"bg-background border-b border-border font-label text-label-md text-on-surface-muted"}>
              <th className={"py-3 px-4"}>
                {"Mã chuyến"}
              </th>
              <th className={"py-3 px-4"}>
                {"Tên chuyến đi"}
              </th>
              <th className={"py-3 px-4"}>
                {"Điểm đến"}
              </th>
              <th className={"py-3 px-4"}>
                {"Chế độ"}
              </th>
              <th className={"py-3 px-4"}>
                {"AI tạo"}
              </th>
              <th className={"py-3 px-4 text-right"}>
                {"Thao tác"}
              </th>
            </tr>
          </thead>
          <tbody className={"divide-y divide-border font-body text-body-md"}>
            <tr>
              <td className={"py-3.5 px-4 font-mono text-label-md tabular-nums"}>
                {"TRP-4091"}
              </td>
              <td className={"py-3.5 px-4 font-medium"}>
                {"Đà Lạt săn mây 4N3Đ"}
              </td>
              <td className={"py-3.5 px-4"}>
                {"Lâm Đồng"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
                  {"Công khai"}
                </span>
              </td>
              <td className={"py-3.5 px-4"}>
                {"Có (AI)"}
              </td>
              <td className={"py-3.5 px-4 text-right"}>
                <Link href={"/screens/com-03"} className={"font-label text-label-md text-primary hover:underline"}>
                  {"Xem"}
                </Link>
              </td>
            </tr>
            <tr>
              <td className={"py-3.5 px-4 font-mono text-label-md tabular-nums"}>
                {"TRP-4092"}
              </td>
              <td className={"py-3.5 px-4 font-medium"}>
                {"Phú Quốc gia đình 3N2Đ"}
              </td>
              <td className={"py-3.5 px-4"}>
                {"Kiên Giang"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-background border border-border text-on-surface-muted font-label text-label-sm"}>
                  {"Riêng tư"}
                </span>
              </td>
              <td className={"py-3.5 px-4"}>
                {"Thủ công"}
              </td>
              <td className={"py-3.5 px-4 text-right font-label text-label-md text-on-surface-muted"}>
                {"Chỉ đọc metadata"}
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
