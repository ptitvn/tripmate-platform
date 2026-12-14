import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"adm-27"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1240px] w-full mx-auto"}>
    <div className={"flex flex-wrap gap-2 border-b border-border pb-3"}>
      <Link href={"/screens/adm-25"} className={"px-3.5 py-2 rounded-md bg-surface border border-border text-on-surface font-label text-label-md"}>
        {"Sức khỏe hệ thống"}
      </Link>
      <Link href={"/screens/adm-26"} className={"px-3.5 py-2 rounded-md bg-surface border border-border text-on-surface font-label text-label-md"}>
        {"Nhật ký lỗi API"}
      </Link>
      <Link href={"/screens/adm-27"} className={"px-3.5 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"}>
        {"Nhật ký kiểm toán"}
      </Link>
    </div>
    <section className={"bg-surface border border-border rounded-xl overflow-hidden"}>
      <div className={"p-gutter-md border-b border-border flex items-center justify-between"}>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Lịch sử thay đổi cấu hình & dữ liệu"}
        </h2>
        <button type={"button"} className={"px-3 py-1.5 rounded-md border border-border text-on-surface font-label text-label-sm"} data-demo-action={"placeholder"}>
          {"Xuất JSON Audit"}
        </button>
      </div>
      <div className={"overflow-x-auto"}>
        <table className={"w-full text-left border-collapse"}>
          <thead>
            <tr className={"bg-background border-b border-border font-label text-label-md text-on-surface-muted"}>
              <th className={"py-3 px-4"}>
                {"Thời gian"}
              </th>
              <th className={"py-3 px-4"}>
                {"Tài khoản"}
              </th>
              <th className={"py-3 px-4"}>
                {"Hành động"}
              </th>
              <th className={"py-3 px-4"}>
                {"Đối tượng"}
              </th>
              <th className={"py-3 px-4"}>
                {"IP (Đã che)"}
              </th>
            </tr>
          </thead>
          <tbody className={"divide-y divide-border font-body text-body-md"}>
            <tr>
              <td className={"py-3.5 px-4 font-mono text-label-sm tabular-nums"}>
                {"23:20:11 • 09/12"}
              </td>
              <td className={"py-3.5 px-4"}>
                {"admin.tuan@tripmate.vn (Super Admin)"}
              </td>
              <td className={"py-3.5 px-4"}>
                {"Cập nhật Feature Flag "}
                <span className={"font-mono text-label-sm"}>
                  {"ai_v2_planner"}
                </span>
              </td>
              <td className={"py-3.5 px-4 font-mono text-label-sm"}>
                {"rollout: 50% → 100%"}
              </td>
              <td className={"py-3.5 px-4 font-mono text-label-sm"}>
                {"118.70.**.14"}
              </td>
            </tr>
            <tr>
              <td className={"py-3.5 px-4 font-mono text-label-sm tabular-nums"}>
                {"22:12:40 • 09/12"}
              </td>
              <td className={"py-3.5 px-4"}>
                {"mod.linh@tripmate.vn (Kiểm duyệt)"}
              </td>
              <td className={"py-3.5 px-4"}>
                {"Ẩn bài viết vi phạm #POST-9412"}
              </td>
              <td className={"py-3.5 px-4 font-mono text-label-sm"}>
                {"Báo cáo #RPT-884"}
              </td>
              <td className={"py-3.5 px-4 font-mono text-label-sm"}>
                {"14.232.**.89"}
              </td>
            </tr>
            <tr>
              <td className={"py-3.5 px-4 font-mono text-label-sm tabular-nums"}>
                {"18:05:09 • 09/12"}
              </td>
              <td className={"py-3.5 px-4"}>
                {"admin.tuan@tripmate.vn (Super Admin)"}
              </td>
              <td className={"py-3.5 px-4"}>
                {"Cấp 10 AI Credits thủ công"}
              </td>
              <td className={"py-3.5 px-4 font-mono text-label-sm"}>
                {"quocbao.dev@gmail.com"}
              </td>
              <td className={"py-3.5 px-4 font-mono text-label-sm"}>
                {"118.70.**.14"}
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
