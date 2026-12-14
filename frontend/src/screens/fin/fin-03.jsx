import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"fin-03"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl max-w-[1160px] w-full mx-auto flex flex-col gap-gutter-lg"}>
    <nav aria-label={"Điều hướng tài chính"} className={"flex items-center gap-1 overflow-x-auto border-b border-border pb-1"}>
      <Link href={"/budget"} className={"px-3 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Tổng quan"}
      </Link>
      <Link href={"/screens/fin-02"} className={"px-3 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Phân bổ danh mục"}
      </Link>
      <Link href={"/screens/fin-03"} aria-current={"page"} className={"px-3 py-2 rounded-md bg-secondary text-on-secondary font-label text-label-md shrink-0"}>
        {"Danh sách chi tiêu"}
      </Link>
      <Link href={"/split"} className={"px-3 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Chia tiền nhóm"}
      </Link>
      <Link href={"/screens/fin-07"} className={"px-3 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Số dư thành viên"}
      </Link>
      <Link href={"/screens/fin-08"} className={"px-3 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Gợi ý tất toán"}
      </Link>
      <Link href={"/screens/fin-09"} className={"px-3 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Lịch sử tất toán"}
      </Link>
      <Link href={"/screens/fin-10"} className={"px-3 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Báo cáo"}
      </Link>
    </nav>
    <section className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3"}>
      <div className={"relative flex-1"}>
        <span className={"material-symbols-outlined text-[18px] text-on-surface-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"} aria-hidden={"true"}>
          {"search"}
        </span>
        <input type={"search"} aria-label={"Tìm kiếm khoản chi"} placeholder={"Tìm theo tên khoản chi, người trả..."} className={"w-full pl-9 pr-3 py-2 rounded-md bg-background border border-border font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} />
      </div>
      <div className={"flex flex-wrap items-center gap-2"}>
        <select aria-label={"Lọc danh mục"} className={"px-3 py-2 rounded-md bg-background border border-border font-label text-label-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Tất cả danh mục"}>
          <option>
            {"Tất cả danh mục"}
          </option>
          <option>
            {"Chỗ ở"}
          </option>
          <option>
            {"Di chuyển"}
          </option>
          <option>
            {"Ăn uống"}
          </option>
          <option>
            {"Tham quan"}
          </option>
        </select>
        <select aria-label={"Lọc người thanh toán"} className={"px-3 py-2 rounded-md bg-background border border-border font-label text-label-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Tất cả thành viên"}>
          <option>
            {"Tất cả thành viên"}
          </option>
          <option>
            {"Nguyễn Minh Anh"}
          </option>
          <option>
            {"Trần Thảo Vy"}
          </option>
          <option>
            {"Lê Hoàng Nam"}
          </option>
        </select>
        <select aria-label={"Sắp xếp"} className={"px-3 py-2 rounded-md bg-background border border-border font-label text-label-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Mới nhất trước"}>
          <option>
            {"Mới nhất trước"}
          </option>
          <option>
            {"Số tiền cao đến thấp"}
          </option>
          <option>
            {"Số tiền thấp đến cao"}
          </option>
        </select>
      </div>
    </section>
    <section className={"bg-surface border border-border rounded-xl overflow-hidden"}>
      <div className={"overflow-x-auto"}>
        <table className={"w-full text-left border-collapse"}>
          <thead>
            <tr className={"border-b border-border bg-background font-label text-label-md text-on-surface-muted"}>
              <th className={"py-3 px-4"}>
                {"Ngày"}
              </th>
              <th className={"py-3 px-4"}>
                {"Khoản chi"}
              </th>
              <th className={"py-3 px-4"}>
                {"Danh mục"}
              </th>
              <th className={"py-3 px-4"}>
                {"Người trả"}
              </th>
              <th className={"py-3 px-4"}>
                {"Hình thức chia"}
              </th>
              <th className={"py-3 px-4 text-right"}>
                {"Số tiền"}
              </th>
              <th className={"py-3 px-4 text-right"}>
                {"Chi tiết"}
              </th>
            </tr>
          </thead>
          <tbody className={"divide-y divide-border font-body text-body-md"}>
            <tr className={"hover:bg-background"}>
              <td className={"py-3.5 px-4 font-mono text-mono-md text-on-surface-muted tabular-nums"}>
                {"18/12"}
              </td>
              <td className={"py-3.5 px-4 font-semibold text-on-surface"}>
                {"LengKeng Homestay (3 đêm)"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
                  {"Chỗ ở"}
                </span>
              </td>
              <td className={"py-3.5 px-4 text-on-surface"}>
                {"Nguyễn Minh Anh"}
              </td>
              <td className={"py-3.5 px-4 text-on-surface-muted"}>
                {"Chia đều (4 người)"}
              </td>
              <td className={"py-3.5 px-4 text-right font-mono text-mono-md text-on-surface tabular-nums"}>
                {"3.600.000₫"}
              </td>
              <td className={"py-3.5 px-4 text-right"}>
                <Link href={"/screens/fin-05"} className={"font-label text-label-md text-primary hover:underline"}>
                  {"Xem"}
                </Link>
              </td>
            </tr>
            <tr className={"hover:bg-background"}>
              <td className={"py-3.5 px-4 font-mono text-mono-md text-on-surface-muted tabular-nums"}>
                {"18/12"}
              </td>
              <td className={"py-3.5 px-4 font-semibold text-on-surface"}>
                {"Vé xe giường nằm Phương Trang (khứ hồi)"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-background border border-border text-on-surface font-label text-label-sm"}>
                  {"Di chuyển"}
                </span>
              </td>
              <td className={"py-3.5 px-4 text-on-surface"}>
                {"Lê Hoàng Nam"}
              </td>
              <td className={"py-3.5 px-4 text-on-surface-muted"}>
                {"Chia đều (4 người)"}
              </td>
              <td className={"py-3.5 px-4 text-right font-mono text-mono-md text-on-surface tabular-nums"}>
                {"2.240.000₫"}
              </td>
              <td className={"py-3.5 px-4 text-right"}>
                <Link href={"/screens/fin-05"} className={"font-label text-label-md text-primary hover:underline"}>
                  {"Xem"}
                </Link>
              </td>
            </tr>
            <tr className={"hover:bg-background"}>
              <td className={"py-3.5 px-4 font-mono text-mono-md text-on-surface-muted tabular-nums"}>
                {"19/12"}
              </td>
              <td className={"py-3.5 px-4 font-semibold text-on-surface"}>
                {"Lẩu gà lá é Tao Ngộ & Đồ uống"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm"}>
                  {"Ăn uống"}
                </span>
              </td>
              <td className={"py-3.5 px-4 text-on-surface"}>
                {"Trần Thảo Vy"}
              </td>
              <td className={"py-3.5 px-4 text-on-surface-muted"}>
                {"Theo phần trăm"}
              </td>
              <td className={"py-3.5 px-4 text-right font-mono text-mono-md text-on-surface tabular-nums"}>
                {"920.000₫"}
              </td>
              <td className={"py-3.5 px-4 text-right"}>
                <Link href={"/screens/fin-05"} className={"font-label text-label-md text-primary hover:underline"}>
                  {"Xem"}
                </Link>
              </td>
            </tr>
            <tr className={"hover:bg-background"}>
              <td className={"py-3.5 px-4 font-mono text-mono-md text-on-surface-muted tabular-nums"}>
                {"19/12"}
              </td>
              <td className={"py-3.5 px-4 font-semibold text-on-surface"}>
                {"Vé chèo SUP Hồ Tuyền Lâm"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
                  {"Tham quan"}
                </span>
              </td>
              <td className={"py-3.5 px-4 text-on-surface"}>
                {"Nguyễn Minh Anh"}
              </td>
              <td className={"py-3.5 px-4 text-on-surface-muted"}>
                {"Số tiền tuỳ chỉnh"}
              </td>
              <td className={"py-3.5 px-4 text-right font-mono text-mono-md text-on-surface tabular-nums"}>
                {"720.000₫"}
              </td>
              <td className={"py-3.5 px-4 text-right"}>
                <Link href={"/screens/fin-05"} className={"font-label text-label-md text-primary hover:underline"}>
                  {"Xem"}
                </Link>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className={"p-gutter-md border-t border-border flex flex-wrap items-center justify-between gap-3"}>
        <p className={"font-body text-body-md text-on-surface-muted tabular-nums"}>
          {"Hiển thị 1–4 trong tổng số 18 khoản chi"}
        </p>
        <div className={"flex items-center gap-1.5"}>
          <button type={"button"} className={"px-3 py-1.5 rounded-md border border-border bg-surface text-on-surface-muted font-label text-label-md"} data-demo-action={"placeholder"}>
            {"Trước"}
          </button>
          <button type={"button"} className={"px-3 py-1.5 rounded-md bg-secondary text-on-secondary font-label text-label-md"} data-demo-action={"placeholder"}>
            {"1"}
          </button>
          <button type={"button"} className={"px-3 py-1.5 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
            {"2"}
          </button>
          <button type={"button"} className={"px-3 py-1.5 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
            {"3"}
          </button>
          <button type={"button"} className={"px-3 py-1.5 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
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
