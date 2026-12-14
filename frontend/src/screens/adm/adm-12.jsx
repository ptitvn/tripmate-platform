import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"adm-12"}>



<main className={"flex-1 max-w-[1120px] w-full mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg"}>
  <div>
    <h1 className={"font-headline text-headline-lg-mobile sm:text-headline-md text-on-surface"}>
      {"Kiểm duyệt & Báo cáo nội dung vi phạm"}
    </h1>
    <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
      {"Xem xét các lịch trình, bài viết và đánh giá bị người dùng báo cáo để giữ cộng đồng minh bạch."}
    </p>
  </div>
  <section className={"bg-surface border border-border rounded-xl overflow-hidden"}>
    <div className={"overflow-x-auto"}>
      <table className={"w-full text-left border-collapse"}>
        <thead>
          <tr className={"bg-background border-b border-border font-label text-label-md text-on-surface-muted"}>
            <th className={"py-3 px-4"}>
              {"Mã báo cáo"}
            </th>
            <th className={"py-3 px-4"}>
              {"Nội dung bị báo cáo"}
            </th>
            <th className={"py-3 px-4"}>
              {"Lý do"}
            </th>
            <th className={"py-3 px-4"}>
              {"Trạng thái"}
            </th>
            <th className={"py-3 px-4 text-right"}>
              {"Hành động"}
            </th>
          </tr>
        </thead>
        <tbody className={"divide-y divide-border font-body text-body-md"}>
          <tr>
            <td className={"py-3.5 px-4 font-mono text-label-md tabular-nums"}>
              {"RPT-885"}
            </td>
            <td className={"py-3.5 px-4 font-medium"}>
              {"Review khách sạn Phú Quốc (COM-10)"}
            </td>
            <td className={"py-3.5 px-4"}>
              {"Quảng cáo rác / Liên kết ngoài"}
            </td>
            <td className={"py-3.5 px-4"}>
              <span className={"px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm"}>
                {"Chờ duyệt"}
              </span>
            </td>
            <td className={"py-3.5 px-4 text-right space-x-2"}>
              <Link href={"/screens/adm-15"} className={"font-label text-label-md text-primary hover:underline"}>
                {"Xem chi tiết & Xử lý →"}
              </Link>
            </td>
          </tr>
          <tr>
            <td className={"py-3.5 px-4 font-mono text-label-md tabular-nums"}>
              {"RPT-884"}
            </td>
            <td className={"py-3.5 px-4 font-medium"}>
              <Link href={"/screens/adm-15"} className={"hover:text-primary"}>
                {"Lịch trình Sa Pa giá rẻ bất thường"}
              </Link>
            </td>
            <td className={"py-3.5 px-4"}>
              {"Thông tin sai lệch"}
            </td>
            <td className={"py-3.5 px-4"}>
              <span className={"px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
                {"Đã ẩn"}
              </span>
            </td>
            <td className={"py-3.5 px-4 text-right font-label text-label-md"}>
              <Link href={"/screens/adm-27"} className={"text-on-surface-muted hover:text-primary"}>
                {"Xem nhật ký"}
              </Link>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</main>

    </div>
  );
}
