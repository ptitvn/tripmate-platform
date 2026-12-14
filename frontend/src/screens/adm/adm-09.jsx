
export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"adm-09"}>



<main className={"flex-1 max-w-[1040px] w-full mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg"}>
  <div>
    <h1 className={"font-headline text-headline-lg-mobile sm:text-headline-md text-on-surface"}>
      {"Quản lý Tỉnh & Thành phố (63)"}
    </h1>
    <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
      {"Quản lý vùng miền, ảnh đại diện tỉnh thành và số lượng địa điểm đã xuất bản."}
    </p>
  </div>
  <section className={"bg-surface border border-border rounded-xl overflow-hidden"}>
    <div className={"overflow-x-auto"}>
      <table className={"w-full text-left border-collapse"}>
        <thead>
          <tr className={"bg-background border-b border-border font-label text-label-md text-on-surface-muted"}>
            <th className={"py-3 px-4"}>
              {"Tỉnh / Thành phố"}
            </th>
            <th className={"py-3 px-4"}>
              {"Vùng miền"}
            </th>
            <th className={"py-3 px-4"}>
              {"Số địa điểm"}
            </th>
            <th className={"py-3 px-4"}>
              {"Trạng thái"}
            </th>
          </tr>
        </thead>
        <tbody className={"divide-y divide-border font-body text-body-md"}>
          <tr>
            <td className={"py-3 px-4 font-medium"}>
              {"Lâm Đồng (Đà Lạt)"}
            </td>
            <td className={"py-3 px-4"}>
              {"Tây Nguyên"}
            </td>
            <td className={"py-3 px-4 font-mono tabular-nums"}>
              {"142"}
            </td>
            <td className={"py-3 px-4"}>
              <span className={"px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
                {"Nổi bật"}
              </span>
            </td>
          </tr>
          <tr>
            <td className={"py-3 px-4 font-medium"}>
              {"Đà Nẵng"}
            </td>
            <td className={"py-3 px-4"}>
              {"Miền Trung"}
            </td>
            <td className={"py-3 px-4 font-mono tabular-nums"}>
              {"118"}
            </td>
            <td className={"py-3 px-4"}>
              <span className={"px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
                {"Nổi bật"}
              </span>
            </td>
          </tr>
          <tr>
            <td className={"py-3 px-4 font-medium"}>
              {"Hà Giang"}
            </td>
            <td className={"py-3 px-4"}>
              {"Đông Bắc Bộ"}
            </td>
            <td className={"py-3 px-4 font-mono tabular-nums"}>
              {"86"}
            </td>
            <td className={"py-3 px-4"}>
              <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
                {"Hiển thị"}
              </span>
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
