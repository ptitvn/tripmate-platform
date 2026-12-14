import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"adm-29"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1240px] w-full mx-auto"}>
    <div className={"flex flex-wrap gap-2 border-b border-border pb-3"}>
      <Link href={"/screens/adm-28"} className={"px-3.5 py-2 rounded-md bg-surface border border-border text-on-surface font-label text-label-md"}>
        {"Cấu hình chung"}
      </Link>
      <Link href={"/screens/adm-29"} className={"px-3.5 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"}>
        {"Feature Flags"}
      </Link>
      <Link href={"/screens/adm-30"} className={"px-3.5 py-2 rounded-md bg-surface border border-border text-on-surface font-label text-label-md"}>
        {"Chế độ bảo trì"}
      </Link>
    </div>
    <section className={"bg-surface border border-border rounded-xl overflow-hidden"}>
      <div className={"p-gutter-md border-b border-border flex items-center justify-between"}>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Danh sách cờ tính năng (Production)"}
        </h2>
        <button type={"button"} className={"px-3 py-1.5 rounded-md bg-primary text-on-primary font-label text-label-sm"} data-demo-action={"placeholder"}>
          {"+ Tạo Flag mới"}
        </button>
      </div>
      <div className={"overflow-x-auto"}>
        <table className={"w-full text-left border-collapse"}>
          <thead>
            <tr className={"bg-background border-b border-border font-label text-label-md text-on-surface-muted"}>
              <th className={"py-3 px-4"}>
                {"Key & Mô tả"}
              </th>
              <th className={"py-3 px-4"}>
                {"Phạm vi phát hành"}
              </th>
              <th className={"py-3 px-4"}>
                {"Trạng thái"}
              </th>
              <th className={"py-3 px-4 text-right"}>
                {"Bật / Tắt"}
              </th>
            </tr>
          </thead>
          <tbody className={"divide-y divide-border font-body text-body-md"}>
            <tr>
              <td className={"py-3.5 px-4"}>
                <div className={"font-mono text-label-md text-on-surface"}>
                  {"ai_v2_planner"}
                </div>
                <div className={"text-on-surface-muted"}>
                  {"Trình tạo lịch trình AI thế hệ 2 (kèm so sánh 3 phương án)"}
                </div>
              </td>
              <td className={"py-3.5 px-4 font-mono text-label-sm"}>
                {"100% người dùng"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
                  {"Đang bật"}
                </span>
              </td>
              <td className={"py-3.5 px-4 text-right"}>
                <button type={"button"} aria-label={"Tắt ai_v2_planner"} className={"px-3 py-1 rounded-md bg-primary text-on-primary font-label text-label-sm"} data-demo-action={"placeholder"}>
                  {"BẬT"}
                </button>
              </td>
            </tr>
            <tr>
              <td className={"py-3.5 px-4"}>
                <div className={"font-mono text-label-md text-on-surface"}>
                  {"maps_offline_cache"}
                </div>
                <div className={"text-on-surface-muted"}>
                  {"Cho phép tải trước bản đồ & lịch trình khi mất mạng"}
                </div>
              </td>
              <td className={"py-3.5 px-4 font-mono text-label-sm"}>
                {"Chỉ gói Premium (25%)"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm"}>
                  {"Thử nghiệm Beta"}
                </span>
              </td>
              <td className={"py-3.5 px-4 text-right"}>
                <button type={"button"} aria-label={"Tắt maps_offline_cache"} className={"px-3 py-1 rounded-md bg-primary text-on-primary font-label text-label-sm"} data-demo-action={"placeholder"}>
                  {"BẬT"}
                </button>
              </td>
            </tr>
            <tr>
              <td className={"py-3.5 px-4"}>
                <div className={"font-mono text-label-md text-on-surface"}>
                  {"auto_settlement_qr"}
                </div>
                <div className={"text-on-surface-muted"}>
                  {"Tạo mã VietQR thanh toán chia tiền trực tiếp giữa thành viên"}
                </div>
              </td>
              <td className={"py-3.5 px-4 font-mono text-label-sm"}>
                {"Nội bộ (Staff)"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
                  {"Đang tắt"}
                </span>
              </td>
              <td className={"py-3.5 px-4 text-right"}>
                <button type={"button"} aria-label={"Bật auto_settlement_qr"} className={"px-3 py-1 rounded-md border border-border text-on-surface font-label text-label-sm"} data-demo-action={"placeholder"}>
                  {"TẮT"}
                </button>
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
