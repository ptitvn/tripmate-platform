import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"pay-02"}>



<main className={"flex-1 max-w-[1120px] w-full mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg"}>
  <div>
    <h1 className={"font-headline text-headline-lg-mobile sm:text-headline-md text-on-surface"}>
      {"So sánh chi tiết các gói dịch vụ"}
    </h1>
    <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
      {"Đối chiếu hạn mức AI, số chuyến đi, cộng tác nhóm và khả năng xuất báo cáo."}
    </p>
  </div>
  <section className={"bg-surface border border-border rounded-xl overflow-hidden"}>
    <div className={"overflow-x-auto"}>
      <table className={"w-full text-left border-collapse"}>
        <thead>
          <tr className={"bg-background border-b border-border font-title text-title-md text-on-surface"}>
            <th className={"py-4 px-5"}>
              {"Tính năng & Hạn mức"}
            </th>
            <th className={"py-4 px-5"}>
              {"Free (0₫)"}
            </th>
            <th className={"py-4 px-5 text-primary"}>
              {"Trip Pass (29.000₫/chuyến)"}
            </th>
            <th className={"py-4 px-5"}>
              {"Premium (59.000₫/tháng)"}
            </th>
          </tr>
        </thead>
        <tbody className={"divide-y divide-border font-body text-body-md"}>
          <tr>
            <td className={"py-3.5 px-5 font-medium text-on-surface"}>
              {"Số chuyến đi đồng thời"}
            </td>
            <td className={"py-3.5 px-5"}>
              {"Tối đa 2 chuyến"}
            </td>
            <td className={"py-3.5 px-5 font-medium text-primary"}>
              {"Mở khoá 1 chuyến trọn vẹn"}
            </td>
            <td className={"py-3.5 px-5"}>
              {"Không giới hạn số chuyến"}
            </td>
          </tr>
          <tr>
            <td className={"py-3.5 px-5 font-medium text-on-surface"}>
              {"Hạn mức AI Travel Planner"}
            </td>
            <td className={"py-3.5 px-5 font-mono tabular-nums"}>
              {"3 lượt / tháng"}
            </td>
            <td className={"py-3.5 px-5 font-mono tabular-nums text-primary"}>
              {"25 lượt / chuyến"}
            </td>
            <td className={"py-3.5 px-5 font-mono tabular-nums"}>
              {"80 lượt / tháng"}
            </td>
          </tr>
          <tr>
            <td className={"py-3.5 px-5 font-medium text-on-surface"}>
              {"Thành viên cộng tác trong chuyến"}
            </td>
            <td className={"py-3.5 px-5"}>
              {"Tối đa 3 người"}
            </td>
            <td className={"py-3.5 px-5"}>
              {"Tối đa 12 người"}
            </td>
            <td className={"py-3.5 px-5"}>
              {"Tối đa 20 người / chuyến"}
            </td>
          </tr>
          <tr>
            <td className={"py-3.5 px-5 font-medium text-on-surface"}>
              {"Chia tiền nhóm & Gợi ý tất toán"}
            </td>
            <td className={"py-3.5 px-5"}>
              {"Chia đều cơ bản"}
            </td>
            <td className={"py-3.5 px-5"}>
              {"Đầy đủ (tỷ lệ, theo phần)"}
            </td>
            <td className={"py-3.5 px-5"}>
              {"Đầy đủ (tỷ lệ, theo phần)"}
            </td>
          </tr>
          <tr>
            <td className={"py-3.5 px-5 font-medium text-on-surface"}>
              {"Xuất lịch trình & Báo cáo PDF/Excel"}
            </td>
            <td className={"py-3.5 px-5 text-on-surface-muted"}>
              {"Không hỗ trợ"}
            </td>
            <td className={"py-3.5 px-5 text-primary"}>
              {"Có (PDF & Excel)"}
            </td>
            <td className={"py-3.5 px-5 text-primary"}>
              {"Có (PDF & Excel)"}
            </td>
          </tr>
          <tr>
            <td className={"py-3.5 px-5 font-medium text-on-surface"}>
              {"Mua thêm gói lượt AI lẻ"}
            </td>
            <td className={"py-3.5 px-5"}>
              {"Có thể mua thêm"}
            </td>
            <td className={"py-3.5 px-5"}>
              {"Có thể mua thêm"}
            </td>
            <td className={"py-3.5 px-5"}>
              {"Ưu đãi giảm 20%"}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
  <div className={"flex flex-wrap justify-end gap-3"}>
    <Link href={"/screens/pay-05"} className={"px-5 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
      {"Nâng cấp gói ngay"}
    </Link>
  </div>
</main>

    </div>
  );
}
