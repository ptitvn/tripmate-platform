import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"adm-02"}>



<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1200px] w-full mx-auto"}>
    <section className={"bg-surface border border-border rounded-xl p-gutter-md grid grid-cols-1 sm:grid-cols-4 gap-gutter-sm"}>
      <input type={"search"} placeholder={"Tìm theo mã UID, tên hiển thị..."} className={"sm:col-span-2 px-3.5 py-2 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} />
      <select aria-label={"Lọc theo gói"} className={"px-3.5 py-2 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
        <option>
          {"Tất cả gói dịch vụ"}
        </option>
        <option>
          {"Free"}
        </option>
        <option>
          {"Trip Pass"}
        </option>
        <option>
          {"Premium"}
        </option>
      </select>
      <select aria-label={"Lọc theo trạng thái"} className={"px-3.5 py-2 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
        <option>
          {"Tất cả trạng thái"}
        </option>
        <option>
          {"Đang hoạt động"}
        </option>
        <option>
          {"Tạm khoá"}
        </option>
      </select>
    </section>
    <section className={"bg-surface border border-border rounded-xl overflow-hidden"}>
      <div className={"overflow-x-auto"}>
        <table className={"w-full text-left border-collapse"}>
          <thead>
            <tr className={"bg-background border-b border-border font-label text-label-md text-on-surface-muted"}>
              <th className={"py-3 px-4"}>
                {"Mã UID"}
              </th>
              <th className={"py-3 px-4"}>
                {"Người dùng (Ẩn danh mẫu)"}
              </th>
              <th className={"py-3 px-4"}>
                {"Gói"}
              </th>
              <th className={"py-3 px-4"}>
                {"Số chuyến đi"}
              </th>
              <th className={"py-3 px-4"}>
                {"Trạng thái"}
              </th>
              <th className={"py-3 px-4 text-right"}>
                {"Thao tác"}
              </th>
            </tr>
          </thead>
          <tbody className={"divide-y divide-border font-body text-body-md"}>
            <tr>
              <td className={"py-3.5 px-4 font-mono text-label-md tabular-nums"}>
                {"USR-1042"}
              </td>
              <td className={"py-3.5 px-4"}>
                {"Minh Anh (m***@tripmate.vn)"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-accent-container text-on-accent-container font-label text-label-sm"}>
                  {"Premium"}
                </span>
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"14"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
                  {"Hoạt động"}
                </span>
              </td>
              <td className={"py-3.5 px-4 text-right"}>
                <Link href={"/screens/adm-03"} className={"font-label text-label-md text-primary hover:underline"}>
                  {"Chi tiết"}
                </Link>
              </td>
            </tr>
            <tr>
              <td className={"py-3.5 px-4 font-mono text-label-md tabular-nums"}>
                {"USR-1043"}
              </td>
              <td className={"py-3.5 px-4"}>
                {"Tuấn Kiệt (t***@tripmate.vn)"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
                  {"Trip Pass"}
                </span>
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"5"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
                  {"Hoạt động"}
                </span>
              </td>
              <td className={"py-3.5 px-4 text-right"}>
                <Link href={"/screens/adm-03"} className={"font-label text-label-md text-primary hover:underline"}>
                  {"Chi tiết"}
                </Link>
              </td>
            </tr>
            <tr>
              <td className={"py-3.5 px-4 font-mono text-label-md tabular-nums"}>
                {"USR-1044"}
              </td>
              <td className={"py-3.5 px-4"}>
                {"Tài khoản #882 (s***@tripmate.vn)"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-background border border-border text-on-surface-muted font-label text-label-sm"}>
                  {"Free"}
                </span>
              </td>
              <td className={"py-3.5 px-4 font-mono tabular-nums"}>
                {"1"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-error-container text-on-error-container font-label text-label-sm"}>
                  {"Tạm khoá"}
                </span>
              </td>
              <td className={"py-3.5 px-4 text-right"}>
                <Link href={"/screens/adm-03"} className={"font-label text-label-md text-primary hover:underline"}>
                  {"Chi tiết"}
                </Link>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className={"p-gutter-md border-t border-border flex items-center justify-between font-label text-label-md text-on-surface-muted"}>
        <span>
          {"Hiển thị 1–3 trên 14.820 tài khoản"}
        </span>
        <div className={"flex items-center gap-2"}>
          <button type={"button"} className={"px-3 py-1 rounded-md border border-border bg-background"} data-demo-action={"placeholder"}>
            {"Trước"}
          </button>
          <button type={"button"} className={"px-3 py-1 rounded-md bg-primary text-on-primary"} data-demo-action={"placeholder"}>
            {"1"}
          </button>
          <button type={"button"} className={"px-3 py-1 rounded-md border border-border bg-background"} data-demo-action={"placeholder"}>
            {"2"}
          </button>
          <button type={"button"} className={"px-3 py-1 rounded-md border border-border bg-background"} data-demo-action={"placeholder"}>
            {"Sau"}
          </button>
        </div>
      </div>
    </section>
  </main>
</div>

    </div>
  );
}
