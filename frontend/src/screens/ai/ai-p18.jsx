import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"ai-p18"}>



<main className={"flex-1 max-w-[1120px] w-full mx-auto p-6 lg:p-10 flex flex-col gap-8"}>
  <section className={"grid grid-cols-1 md:grid-cols-3 gap-4"}>
    <div className={"bg-primary-container border border-primary/20 rounded-xl p-5"}>
      <span className={"font-label text-label-sm text-on-primary-container"}>
        {"Số dư credit hiện tại"}
      </span>
      <p className={"font-headline text-headline-md font-mono text-on-primary-container tabular-nums mt-1"}>
        {"12 credits"}
      </p>
    </div>
    <div className={"bg-surface border border-border rounded-xl p-5"}>
      <span className={"font-label text-label-sm text-on-surface-muted"}>
        {"Hạn mức miễn phí hàng tháng"}
      </span>
      <p className={"font-headline text-headline-md font-mono tabular-nums mt-1"}>
        {"3 / 3 lượt"}
      </p>
    </div>
    <div className={"bg-surface border border-border rounded-xl p-5"}>
      <span className={"font-label text-label-sm text-on-surface-muted"}>
        {"Credit đã mua bổ sung"}
      </span>
      <p className={"font-headline text-headline-md font-mono tabular-nums mt-1"}>
        {"9 credits"}
      </p>
    </div>
  </section>
  <section className={"bg-surface border border-border rounded-xl overflow-hidden"}>
    <div className={"p-5 border-b border-border flex items-center justify-between"}>
      <div>
        <h2 className={"font-title text-title-lg"}>
          {"Biểu phí AI Credit minh bạch"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Chỉnh sửa lịch trình thủ công hoàn toàn miễn phí và không giới hạn số lần."}
        </p>
      </div>
    </div>
    <div className={"overflow-x-auto"}>
      <table className={"w-full text-left border-collapse"}>
        <thead className={"bg-background font-label text-label-sm text-on-surface-muted"}>
          <tr>
            <th className={"py-3 px-5"}>
              {"Tác vụ"}
            </th>
            <th className={"py-3 px-5"}>
              {"Mô tả"}
            </th>
            <th className={"py-3 px-5 text-right"}>
              {"Chi phí minh họa"}
            </th>
          </tr>
        </thead>
        <tbody className={"divide-y divide-border font-body text-body-md"}>
          <tr>
            <td className={"py-3.5 px-5 font-semibold"}>
              {"Tạo 3 phương án lịch trình cá nhân hóa"}
            </td>
            <td className={"py-3.5 px-5 text-on-surface-muted"}>
              {"Phân tích hồ sơ sở thích & tạo 3 phương án A, B, C"}
            </td>
            <td className={"py-3.5 px-5 text-right font-mono text-primary tabular-nums"}>
              {"3 credits"}
            </td>
          </tr>
          <tr>
            <td className={"py-3.5 px-5 font-semibold"}>
              {"Tạo lịch trình chi tiết cho 1 phương án"}
            </td>
            <td className={"py-3.5 px-5 text-on-surface-muted"}>
              {"Mở rộng chi tiết từng khung giờ, quán ăn & bản đồ"}
            </td>
            <td className={"py-3.5 px-5 text-right font-mono text-primary tabular-nums"}>
              {"2 credits"}
            </td>
          </tr>
          <tr>
            <td className={"py-3.5 px-5 font-semibold"}>
              {"Tạo lại 1 ngày bất kỳ"}
            </td>
            <td className={"py-3.5 px-5 text-on-surface-muted"}>
              {"Chỉ làm mới lịch trình của một ngày"}
            </td>
            <td className={"py-3.5 px-5 text-right font-mono text-primary tabular-nums"}>
              {"1 credit"}
            </td>
          </tr>
          <tr>
            <td className={"py-3.5 px-5 font-semibold"}>
              {"Thay thế 1 hoạt động bằng AI"}
            </td>
            <td className={"py-3.5 px-5 text-on-surface-muted"}>
              {"Đề xuất địa điểm thay thế theo tuyến đường"}
            </td>
            <td className={"py-3.5 px-5 text-right font-mono text-primary tabular-nums"}>
              {"0.5 credit"}
            </td>
          </tr>
          <tr>
            <td className={"py-3.5 px-5 font-semibold"}>
              {"Chỉnh sửa lịch trình thủ công"}
            </td>
            <td className={"py-3.5 px-5 text-on-surface-muted"}>
              {"Kéo thả, đổi giờ, thêm/xóa địa điểm tự chọn"}
            </td>
            <td className={"py-3.5 px-5 text-right font-mono text-primary font-semibold"}>
              {"0 credit (Miễn phí)"}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
  <section className={"bg-surface border border-border rounded-xl overflow-hidden"}>
    <div className={"p-5 border-b border-border flex items-center justify-between"}>
      <div>
        <h2 className={"font-title text-title-lg"}>
          {"Lịch sử sử dụng AI Credits"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Theo dõi chi tiết từng lượt sử dụng và cộng thêm credit."}
        </p>
      </div>
      <Link href={"/screens/pay-04"} className={"font-label text-label-md text-primary hover:underline"}>
        {"Nâng cấp gói Premium"}
      </Link>
    </div>
    <div className={"divide-y divide-border font-body text-body-md"}>
      <div className={"p-5 flex items-center justify-between gap-4"}>
        <div>
          <p className={"font-semibold text-on-surface"}>
            {"Tạo 3 phương án lịch trình Đà Lạt 4N3Đ"}
          </p>
          <p className={"text-on-surface-muted"}>
            {"02/06/2026 • 14:12"}
          </p>
        </div>
        <span className={"font-mono text-error tabular-nums shrink-0"}>
          {"-3 credits"}
        </span>
      </div>
      <div className={"p-5 flex items-center justify-between gap-4"}>
        <div>
          <p className={"font-semibold text-on-surface"}>
            {"Kết hợp & chỉnh sửa thủ công Ngày 1"}
          </p>
          <p className={"text-on-surface-muted"}>
            {"02/06/2026 • 14:25"}
          </p>
        </div>
        <span className={"font-mono text-on-surface-muted tabular-nums shrink-0"}>
          {"0 credit (Miễn phí)"}
        </span>
      </div>
      <div className={"p-5 flex items-center justify-between gap-4"}>
        <div>
          <p className={"font-semibold text-on-surface"}>
            {"Làm mới hạn mức miễn phí hàng tháng"}
          </p>
          <p className={"text-on-surface-muted"}>
            {"01/06/2026 • 00:00"}
          </p>
        </div>
        <span className={"font-mono text-primary tabular-nums shrink-0"}>
          {"+3 credits"}
        </span>
      </div>
    </div>
  </section>
</main>

    </div>
  );
}
