import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"adm-21"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1240px] w-full mx-auto"}>
    <div className={"flex flex-wrap gap-2 border-b border-border pb-3"}>
      <Link href={"/screens/adm-20"} className={"px-3.5 py-2 rounded-md bg-surface border border-border text-on-surface font-label text-label-md"}>
        {"Lưu lượng & Độ trễ"}
      </Link>
      <Link href={"/screens/adm-21"} className={"px-3.5 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"}>
        {"Hạn mức & AI Credits"}
      </Link>
      <Link href={"/screens/adm-22"} className={"px-3.5 py-2 rounded-md bg-surface border border-border text-on-surface font-label text-label-md"}>
        {"Chi phí API AI"}
      </Link>
    </div>
    <section className={"grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg"}>
      <article className={"lg:col-span-8 bg-surface border border-border rounded-xl overflow-hidden"}>
        <div className={"p-gutter-md border-b border-border flex items-center justify-between"}>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            {"Người dùng tiêu thụ AI cao nhất tháng"}
          </h2>
          <span className={"font-label text-label-sm text-on-surface-muted"}>
            {"Chu kỳ 01/12 – 31/12"}
          </span>
        </div>
        <div className={"overflow-x-auto"}>
          <table className={"w-full text-left border-collapse"}>
            <thead>
              <tr className={"bg-background border-b border-border font-label text-label-md text-on-surface-muted"}>
                <th className={"py-3 px-4"}>
                  {"Người dùng"}
                </th>
                <th className={"py-3 px-4"}>
                  {"Gói"}
                </th>
                <th className={"py-3 px-4"}>
                  {"Đã dùng / Hạn mức"}
                </th>
                <th className={"py-3 px-4"}>
                  {"Trạng thái"}
                </th>
                <th className={"py-3 px-4 text-right"}>
                  {"Điều chỉnh"}
                </th>
              </tr>
            </thead>
            <tbody className={"divide-y divide-border font-body text-body-md"}>
              <tr>
                <td className={"py-3.5 px-4"}>
                  {"quocbao.dev@gmail.com"}
                </td>
                <td className={"py-3.5 px-4"}>
                  <span className={"px-2 py-0.5 rounded bg-primary-container text-on-primary-container font-label text-label-sm"}>
                    {"Premium"}
                  </span>
                </td>
                <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                  {"58 / 60 credits"}
                </td>
                <td className={"py-3.5 px-4"}>
                  <span className={"px-2 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm"}>
                    {"Gần chạm ngưỡng"}
                  </span>
                </td>
                <td className={"py-3.5 px-4 text-right"}>
                  <button type={"button"} className={"text-primary font-label text-label-sm"} data-demo-action={"placeholder"}>
                    {"Cấp thêm"}
                  </button>
                </td>
              </tr>
              <tr>
                <td className={"py-3.5 px-4"}>
                  {"lananh.nguyen@gmail.com"}
                </td>
                <td className={"py-3.5 px-4"}>
                  <span className={"px-2 py-0.5 rounded bg-secondary text-on-secondary font-label text-label-sm"}>
                    {"Trip Pass"}
                  </span>
                </td>
                <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                  {"15 / 15 credits"}
                </td>
                <td className={"py-3.5 px-4"}>
                  <span className={"px-2 py-0.5 rounded-full bg-error-container text-on-error-container font-label text-label-sm"}>
                    {"Hết hạn mức"}
                  </span>
                </td>
                <td className={"py-3.5 px-4 text-right"}>
                  <button type={"button"} className={"text-primary font-label text-label-sm"} data-demo-action={"placeholder"}>
                    {"Cấp thêm"}
                  </button>
                </td>
              </tr>
              <tr>
                <td className={"py-3.5 px-4"}>
                  {"hoangbach.photo@gmail.com"}
                </td>
                <td className={"py-3.5 px-4"}>
                  <span className={"px-2 py-0.5 rounded bg-primary-container text-on-primary-container font-label text-label-sm"}>
                    {"Premium"}
                  </span>
                </td>
                <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                  {"34 / 60 credits"}
                </td>
                <td className={"py-3.5 px-4"}>
                  <span className={"px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
                    {"Bình thường"}
                  </span>
                </td>
                <td className={"py-3.5 px-4 text-right"}>
                  <button type={"button"} className={"text-primary font-label text-label-sm"} data-demo-action={"placeholder"}>
                    {"Cấp thêm"}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </article>
      <article className={"lg:col-span-4 bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-4"}>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Cấp AI Credits thủ công"}
        </h2>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"adm-21-quota-email"} className={"font-label text-label-md text-on-surface"}>
            {"Email người dùng"}
          </label>
          <input id={"adm-21-quota-email"} type={"email"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"quocbao.dev@gmail.com"} />
        </div>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"adm-21-quota-amount"} className={"font-label text-label-md text-on-surface"}>
            {"Số lượng Credits cộng thêm"}
          </label>
          <input id={"adm-21-quota-amount"} type={"number"} className={"rounded-md border border-border bg-background px-3 py-2 font-mono text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"10"} />
        </div>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"adm-21-quota-reason"} className={"font-label text-label-md text-on-surface"}>
            {"Lý do (Ghi nhật ký)"}
          </label>
          <input id={"adm-21-quota-reason"} type={"text"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Bồi hoàn lỗi timeout #ERR-992"} />
        </div>
        <button type={"button"} className={"w-full px-4 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Xác nhận cấp Credits"}
        </button>
      </article>
    </section>
  </main>
</div>

    </div>
  );
}
