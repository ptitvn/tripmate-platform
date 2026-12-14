import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"adm-25"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1240px] w-full mx-auto"}>
    <div className={"flex flex-wrap gap-2 border-b border-border pb-3"}>
      <Link href={"/screens/adm-25"} className={"px-3.5 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"}>
        {"Sức khỏe hệ thống"}
      </Link>
      <Link href={"/screens/adm-26"} className={"px-3.5 py-2 rounded-md bg-surface border border-border text-on-surface font-label text-label-md"}>
        {"Nhật ký lỗi API"}
      </Link>
      <Link href={"/screens/adm-27"} className={"px-3.5 py-2 rounded-md bg-surface border border-border text-on-surface font-label text-label-md"}>
        {"Nhật ký kiểm toán"}
      </Link>
    </div>
    <section className={"grid grid-cols-2 lg:grid-cols-4 gap-gutter-md"}>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Lưu lượng API (RPM)"}
        </span>
        <span className={"font-mono text-headline-sm text-on-surface tabular-nums"}>
          {"1.240"}
        </span>
        <span className={"font-label text-label-sm text-primary"}>
          {"Độ trễ p95: 185 ms"}
        </span>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"PostgreSQL Primary"}
        </span>
        <span className={"font-mono text-headline-sm text-primary tabular-nums"}>
          {"42% CPU"}
        </span>
        <span className={"font-label text-label-sm text-on-surface-muted tabular-nums"}>
          {"64 / 200 connections"}
        </span>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Redis Cache Cluster"}
        </span>
        <span className={"font-mono text-headline-sm text-primary tabular-nums"}>
          {"94.8% Hit"}
        </span>
        <span className={"font-label text-label-sm text-on-surface-muted tabular-nums"}>
          {"RAM: 1.8 / 4.0 GB"}
        </span>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Payment Webhook Queue"}
        </span>
        <span className={"font-mono text-headline-sm text-on-surface tabular-nums"}>
          {"0 tồn đọng"}
        </span>
        <span className={"font-label text-label-sm text-primary"}>
          {"Xử lý trung bình 120 ms"}
        </span>
      </article>
    </section>
    <section className={"bg-surface border border-border rounded-xl overflow-hidden"}>
      <div className={"p-gutter-md border-b border-border flex items-center justify-between"}>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Trạng thái các dịch vụ lõi"}
        </h2>
        <span className={"font-mono text-label-sm text-on-surface-muted"}>
          {"Kiểm tra mỗi 30 giây"}
        </span>
      </div>
      <div className={"overflow-x-auto"}>
        <table className={"w-full text-left border-collapse"}>
          <thead>
            <tr className={"bg-background border-b border-border font-label text-label-md text-on-surface-muted"}>
              <th className={"py-3 px-4"}>
                {"Dịch vụ"}
              </th>
              <th className={"py-3 px-4"}>
                {"Trạng thái"}
              </th>
              <th className={"py-3 px-4"}>
                {"Uptime (30 ngày)"}
              </th>
              <th className={"py-3 px-4"}>
                {"Độ trễ TB"}
              </th>
              <th className={"py-3 px-4"}>
                {"Tỷ lệ lỗi"}
              </th>
            </tr>
          </thead>
          <tbody className={"divide-y divide-border font-body text-body-md"}>
            <tr>
              <td className={"py-3.5 px-4 font-title text-title-md text-on-surface"}>
                {"Core Trip & Auth API"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
                  {"Hoạt động"}
                </span>
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"99.98%"}
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"64 ms"}
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"0.02%"}
              </td>
            </tr>
            <tr>
              <td className={"py-3.5 px-4 font-title text-title-md text-on-surface"}>
                {"AI Itinerary Orchestrator"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
                  {"Hoạt động"}
                </span>
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"99.92%"}
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"1.400 ms"}
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"0.64%"}
              </td>
            </tr>
            <tr>
              <td className={"py-3.5 px-4 font-title text-title-md text-on-surface"}>
                {"VietQR Payment Webhook"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
                  {"Hoạt động"}
                </span>
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"99.99%"}
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"120 ms"}
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"0.00%"}
              </td>
            </tr>
            <tr>
              <td className={"py-3.5 px-4 font-title text-title-md text-on-surface"}>
                {"Media Storage & CDN"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm"}>
                  {"Tải cao (78%)"}
                </span>
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"99.90%"}
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"92 ms"}
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"0.08%"}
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
