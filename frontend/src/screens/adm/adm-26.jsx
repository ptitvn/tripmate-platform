import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"adm-26"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1240px] w-full mx-auto"}>
    <div className={"flex flex-wrap gap-2 border-b border-border pb-3"}>
      <Link href={"/screens/adm-25"} className={"px-3.5 py-2 rounded-md bg-surface border border-border text-on-surface font-label text-label-md"}>
        {"Sức khỏe hệ thống"}
      </Link>
      <Link href={"/screens/adm-26"} className={"px-3.5 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"}>
        {"Nhật ký lỗi API"}
      </Link>
      <Link href={"/screens/adm-27"} className={"px-3.5 py-2 rounded-md bg-surface border border-border text-on-surface font-label text-label-md"}>
        {"Nhật ký kiểm toán"}
      </Link>
    </div>
    <section className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-wrap items-center gap-3"}>
      <input type={"search"} aria-label={"Tìm theo Request ID hoặc Endpoint"} placeholder={"Tìm Request ID (req_...), endpoint..."} className={"flex-1 min-w-[220px] rounded-md border border-border bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} />
      <select aria-label={"Mã lỗi HTTP"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
        <option>
          {"Tất cả mã lỗi"}
        </option>
        <option>
          {"504 Gateway Timeout"}
        </option>
        <option>
          {"429 Too Many Requests"}
        </option>
        <option>
          {"500 Internal Server Error"}
        </option>
      </select>
    </section>
    <section className={"grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg"}>
      <article className={"lg:col-span-7 bg-surface border border-border rounded-xl overflow-hidden"}>
        <div className={"overflow-x-auto"}>
          <table className={"w-full text-left border-collapse"}>
            <thead>
              <tr className={"bg-background border-b border-border font-label text-label-md text-on-surface-muted"}>
                <th className={"py-3 px-4"}>
                  {"Thời gian"}
                </th>
                <th className={"py-3 px-4"}>
                  {"Mã"}
                </th>
                <th className={"py-3 px-4"}>
                  {"Endpoint"}
                </th>
                <th className={"py-3 px-4"}>
                  {"Request ID"}
                </th>
              </tr>
            </thead>
            <tbody className={"divide-y divide-border font-mono text-label-sm"}>
              <tr className={"bg-primary-container/30"}>
                <td className={"py-3.5 px-4 tabular-nums"}>
                  {"23:14:02"}
                </td>
                <td className={"py-3.5 px-4"}>
                  <span className={"px-2 py-0.5 rounded bg-error-container text-on-error-container"}>
                    {"504"}
                  </span>
                </td>
                <td className={"py-3.5 px-4"}>
                  {"POST /api/v1/ai/generate"}
                </td>
                <td className={"py-3.5 px-4 text-primary"}>
                  {"req_992a8f"}
                </td>
              </tr>
              <tr>
                <td className={"py-3.5 px-4 tabular-nums"}>
                  {"22:48:19"}
                </td>
                <td className={"py-3.5 px-4"}>
                  <span className={"px-2 py-0.5 rounded bg-warning-container text-on-warning-container"}>
                    {"429"}
                  </span>
                </td>
                <td className={"py-3.5 px-4"}>
                  {"GET /api/v1/maps/places"}
                </td>
                <td className={"py-3.5 px-4"}>
                  {"req_991c04"}
                </td>
              </tr>
              <tr>
                <td className={"py-3.5 px-4 tabular-nums"}>
                  {"21:05:44"}
                </td>
                <td className={"py-3.5 px-4"}>
                  <span className={"px-2 py-0.5 rounded bg-error-container text-on-error-container"}>
                    {"502"}
                  </span>
                </td>
                <td className={"py-3.5 px-4"}>
                  {"POST /api/v1/webhooks/vietqr"}
                </td>
                <td className={"py-3.5 px-4"}>
                  {"req_988d12"}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </article>
      <article className={"lg:col-span-5 bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-3"}>
        <div className={"flex items-center justify-between"}>
          <h2 className={"font-title text-title-md text-on-surface"}>
            {"Chi tiết: req_992a8f"}
          </h2>
          <span className={"px-2 py-0.5 rounded bg-error-container text-on-error-container font-mono text-label-sm"}>
            {"504 Timeout"}
          </span>
        </div>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Upstream AI model vượt quá thời gian chờ 15.000 ms (Thông tin xác thực đã được che)."}
        </p>
        <pre className={"p-3 rounded-lg bg-on-surface text-on-primary font-mono text-label-sm overflow-x-auto"}>
          {"{\n  \"request_id\": \"req_992a8f\",\n  \"endpoint\": \"/api/v1/ai/generate\",\n  \"auth_token\": \"Bearer ****8c1d\",\n  \"duration_ms\": 15004,\n  \"error\": \"UPSTREAM_TIMEOUT\"\n}"}
        </pre>
      </article>
    </section>
  </main>
</div>

    </div>
  );
}
