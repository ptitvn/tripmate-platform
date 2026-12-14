
export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"adm-04"}>



<main className={"flex-1 max-w-[1040px] w-full mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg"}>
  <div>
    <h1 className={"font-headline text-headline-lg-mobile sm:text-headline-md text-on-surface"}>
      {"Vai trò & Phân quyền hệ thống"}
    </h1>
    <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
      {"Ma trận quyền hạn cho đội ngũ vận hành, biên tập điểm đến và kiểm duyệt cộng đồng."}
    </p>
  </div>
  <section className={"bg-surface border border-border rounded-xl overflow-hidden"}>
    <div className={"overflow-x-auto"}>
      <table className={"w-full text-left border-collapse"}>
        <thead>
          <tr className={"bg-background border-b border-border font-label text-label-md text-on-surface-muted"}>
            <th className={"py-3.5 px-4"}>
              {"Nhóm quyền"}
            </th>
            <th className={"py-3.5 px-4"}>
              {"Super Admin"}
            </th>
            <th className={"py-3.5 px-4"}>
              {"Kiểm duyệt viên"}
            </th>
            <th className={"py-3.5 px-4"}>
              {"Biên tập điểm đến"}
            </th>
          </tr>
        </thead>
        <tbody className={"divide-y divide-border font-body text-body-md"}>
          <tr>
            <td className={"py-3 px-4 font-medium"}>
              {"Quản lý người dùng & Khoá tài khoản"}
            </td>
            <td className={"py-3 px-4 text-primary"}>
              {"Toàn quyền"}
            </td>
            <td className={"py-3 px-4"}>
              {"Tạm khoá"}
            </td>
            <td className={"py-3 px-4 text-on-surface-muted"}>
              {"Chỉ xem"}
            </td>
          </tr>
          <tr>
            <td className={"py-3 px-4 font-medium"}>
              {"Thêm / Sửa địa điểm & Danh mục"}
            </td>
            <td className={"py-3 px-4 text-primary"}>
              {"Toàn quyền"}
            </td>
            <td className={"py-3 px-4 text-on-surface-muted"}>
              {"Chỉ xem"}
            </td>
            <td className={"py-3 px-4 text-primary"}>
              {"Toàn quyền"}
            </td>
          </tr>
          <tr>
            <td className={"py-3 px-4 font-medium"}>
              {"Xử lý báo cáo cộng đồng"}
            </td>
            <td className={"py-3 px-4 text-primary"}>
              {"Toàn quyền"}
            </td>
            <td className={"py-3 px-4 text-primary"}>
              {"Toàn quyền"}
            </td>
            <td className={"py-3 px-4 text-on-surface-muted"}>
              {"Không"}
            </td>
          </tr>
          <tr>
            <td className={"py-3 px-4 font-medium"}>
              {"Cấu hình AI, Thanh toán & Nhật ký"}
            </td>
            <td className={"py-3 px-4 text-primary"}>
              {"Toàn quyền"}
            </td>
            <td className={"py-3 px-4 text-on-surface-muted"}>
              {"Không"}
            </td>
            <td className={"py-3 px-4 text-on-surface-muted"}>
              {"Không"}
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
