import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"adm-20"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1240px] w-full mx-auto"}>
    <div className={"flex flex-wrap gap-2 border-b border-border pb-3"}>
      <Link href={"/screens/adm-20"} className={"px-3.5 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"}>
        {"Lưu lượng & Độ trễ"}
      </Link>
      <Link href={"/screens/adm-21"} className={"px-3.5 py-2 rounded-md bg-surface border border-border text-on-surface font-label text-label-md"}>
        {"Hạn mức & AI Credits"}
      </Link>
      <Link href={"/screens/adm-22"} className={"px-3.5 py-2 rounded-md bg-surface border border-border text-on-surface font-label text-label-md"}>
        {"Chi phí API AI"}
      </Link>
    </div>
    <section className={"grid grid-cols-2 lg:grid-cols-4 gap-gutter-md"}>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Tổng lượt gọi AI (24h)"}
        </span>
        <span className={"font-mono text-headline-sm text-on-surface tabular-nums"}>
          {"18.420"}
        </span>
        <span className={"font-label text-label-sm text-primary tabular-nums"}>
          {"~12.8 req/phút"}
        </span>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Token tiêu thụ (24h)"}
        </span>
        <span className={"font-mono text-headline-sm text-on-surface tabular-nums"}>
          {"42,6M"}
        </span>
        <span className={"font-label text-label-sm text-on-surface-muted tabular-nums"}>
          {"In: 11.2M • Out: 31.4M"}
        </span>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Độ trễ trung bình / p95"}
        </span>
        <span className={"font-mono text-headline-sm text-primary tabular-nums"}>
          {"1.4s / 3.2s"}
        </span>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Ngưỡng cảnh báo: 6.0s"}
        </span>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Tỷ lệ lỗi AI (24h)"}
        </span>
        <span className={"font-mono text-headline-sm text-accent-text tabular-nums"}>
          {"0.64%"}
        </span>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"118 timeout / rate-limit"}
        </span>
      </article>
    </section>
    <section className={"bg-surface border border-border rounded-xl overflow-hidden"}>
      <div className={"p-gutter-md border-b border-border flex items-center justify-between"}>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Phân bổ theo tính năng & Mô hình"}
        </h2>
        <span className={"font-mono text-label-sm text-on-surface-muted"}>
          {"API Key: sk-live-****9f2a"}
        </span>
      </div>
      <div className={"overflow-x-auto"}>
        <table className={"w-full text-left border-collapse"}>
          <thead>
            <tr className={"bg-background border-b border-border font-label text-label-md text-on-surface-muted"}>
              <th className={"py-3 px-4"}>
                {"Tính năng"}
              </th>
              <th className={"py-3 px-4"}>
                {"Mô hình"}
              </th>
              <th className={"py-3 px-4"}>
                {"Lượt gọi (24h)"}
              </th>
              <th className={"py-3 px-4"}>
                {"Token TB / Lượt"}
              </th>
              <th className={"py-3 px-4"}>
                {"Độ trễ p95"}
              </th>
              <th className={"py-3 px-4"}>
                {"Tỷ lệ lỗi"}
              </th>
            </tr>
          </thead>
          <tbody className={"divide-y divide-border font-body text-body-md"}>
            <tr>
              <td className={"py-3.5 px-4 font-label text-label-md text-on-surface"}>
                {"Tạo lịch trình trọn gói (AI-03)"}
              </td>
              <td className={"py-3.5 px-4 font-mono text-label-sm"}>
                {"gemini-2.5-pro"}
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"6.840"}
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"3.850"}
              </td>
              <td className={"py-3.5 px-4 font-mono text-primary tabular-nums"}>
                {"3.4s"}
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"0.82%"}
              </td>
            </tr>
            <tr>
              <td className={"py-3.5 px-4 font-label text-label-md text-on-surface"}>
                {"Tinh chỉnh ngày / Đổi địa điểm"}
              </td>
              <td className={"py-3.5 px-4 font-mono text-label-sm"}>
                {"gemini-2.5-flash"}
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"9.120"}
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"1.420"}
              </td>
              <td className={"py-3.5 px-4 font-mono text-primary tabular-nums"}>
                {"1.1s"}
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"0.35%"}
              </td>
            </tr>
            <tr>
              <td className={"py-3.5 px-4 font-label text-label-md text-on-surface"}>
                {"Kiểm duyệt nội dung tự động"}
              </td>
              <td className={"py-3.5 px-4 font-mono text-label-sm"}>
                {"gemini-2.5-flash-lite"}
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"2.460"}
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"520"}
              </td>
              <td className={"py-3.5 px-4 font-mono text-primary tabular-nums"}>
                {"0.4s"}
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"0.12%"}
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
