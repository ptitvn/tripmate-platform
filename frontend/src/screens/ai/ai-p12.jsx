import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"ai-p12"}>



<main className={"flex-1 max-w-[1280px] w-full mx-auto p-6 lg:p-10 flex flex-col gap-6"}>
  <section className={"bg-surface border border-border rounded-xl overflow-hidden"}>
    <div className={"overflow-x-auto"}>
      <table className={"w-full text-left border-collapse"}>
        <thead className={"bg-background border-b border-border"}>
          <tr>
            <th className={"py-4 px-5 font-label text-label-md text-on-surface-muted w-64"}>
              {"Tiêu chí so sánh"}
            </th>
            <th className={"py-4 px-5 font-title text-title-md text-primary"}>
              {"Phương án A · Chữa lành"}
            </th>
            <th className={"py-4 px-5 font-title text-title-md"}>
              {"Phương án B · Khám phá"}
            </th>
            <th className={"py-4 px-5 font-title text-title-md"}>
              {"Phương án C · Ẩm thực"}
            </th>
          </tr>
        </thead>
        <tbody className={"divide-y divide-border font-body text-body-md"}>
          <tr>
            <td className={"py-3.5 px-5 font-semibold"}>
              {"Tổng ngân sách (ước tính)"}
            </td>
            <td className={"py-3.5 px-5 font-mono text-primary tabular-nums"}>
              {"12.800.000₫"}
            </td>
            <td className={"py-3.5 px-5 font-mono tabular-nums"}>
              {"13.900.000₫"}
            </td>
            <td className={"py-3.5 px-5 font-mono tabular-nums"}>
              {"14.200.000₫"}
            </td>
          </tr>
          <tr>
            <td className={"py-3.5 px-5 font-semibold"}>
              {"Chi phí mỗi người"}
            </td>
            <td className={"py-3.5 px-5 font-mono tabular-nums"}>
              {"3.200.000₫"}
            </td>
            <td className={"py-3.5 px-5 font-mono tabular-nums"}>
              {"3.475.000₫"}
            </td>
            <td className={"py-3.5 px-5 font-mono tabular-nums"}>
              {"3.550.000₫"}
            </td>
          </tr>
          <tr>
            <td className={"py-3.5 px-5 font-semibold"}>
              {"Số địa điểm"}
            </td>
            <td className={"py-3.5 px-5 font-mono tabular-nums"}>
              {"11 điểm"}
            </td>
            <td className={"py-3.5 px-5 font-mono tabular-nums"}>
              {"15 điểm"}
            </td>
            <td className={"py-3.5 px-5 font-mono tabular-nums"}>
              {"16 điểm"}
            </td>
          </tr>
          <tr>
            <td className={"py-3.5 px-5 font-semibold"}>
              {"Nhịp độ chuyến đi"}
            </td>
            <td className={"py-3.5 px-5"}>
              {"Thư giãn"}
            </td>
            <td className={"py-3.5 px-5"}>
              {"Cân bằng"}
            </td>
            <td className={"py-3.5 px-5"}>
              {"Năng động"}
            </td>
          </tr>
          <tr>
            <td className={"py-3.5 px-5 font-semibold"}>
              {"Thời gian nghỉ ngơi"}
            </td>
            <td className={"py-3.5 px-5"}>
              {"Nhiều (3–4 giờ/ngày)"}
            </td>
            <td className={"py-3.5 px-5"}>
              {"Trung bình (2 giờ/ngày)"}
            </td>
            <td className={"py-3.5 px-5"}>
              {"Ít (1–1.5 giờ/ngày)"}
            </td>
          </tr>
          <tr>
            <td className={"py-3.5 px-5 font-semibold"}>
              {"Hoạt động ngoài trời"}
            </td>
            <td className={"py-3.5 px-5"}>
              {"Săn mây, vườn thông"}
            </td>
            <td className={"py-3.5 px-5"}>
              {"Trekking nhẹ, thác nước"}
            </td>
            <td className={"py-3.5 px-5"}>
              {"Dạo phố, hồ trung tâm"}
            </td>
          </tr>
          <tr>
            <td className={"py-3.5 px-5 font-semibold"}>
              {"Hoạt động về đêm"}
            </td>
            <td className={"py-3.5 px-5"}>
              {"Nhẹ nhàng (cà phê acoustic)"}
            </td>
            <td className={"py-3.5 px-5"}>
              {"Vừa phải"}
            </td>
            <td className={"py-3.5 px-5"}>
              {"Sôi động (chợ đêm, bar)"}
            </td>
          </tr>
          <tr>
            <td className={"py-3.5 px-5 font-semibold"}>
              {"Trải nghiệm ẩm thực"}
            </td>
            <td className={"py-3.5 px-5"}>
              {"Cà phê & quán ăn sân vườn"}
            </td>
            <td className={"py-3.5 px-5"}>
              {"Đặc sản địa phương chọn lọc"}
            </td>
            <td className={"py-3.5 px-5"}>
              {"Chuyên sâu food tour"}
            </td>
          </tr>
          <tr>
            <td className={"py-3.5 px-5 font-semibold"}>
              {"Mức độ đông đúc dự kiến"}
            </td>
            <td className={"py-3.5 px-5"}>
              {"Thấp"}
            </td>
            <td className={"py-3.5 px-5"}>
              {"Trung bình"}
            </td>
            <td className={"py-3.5 px-5"}>
              {"Cao vào buổi tối"}
            </td>
          </tr>
          <tr>
            <td className={"py-3.5 px-5 font-semibold"}>
              {"Thời gian di chuyển dự kiến"}
            </td>
            <td className={"py-3.5 px-5 font-mono tabular-nums"}>
              {"~45 phút / ngày"}
            </td>
            <td className={"py-3.5 px-5 font-mono tabular-nums"}>
              {"~85 phút / ngày"}
            </td>
            <td className={"py-3.5 px-5 font-mono tabular-nums"}>
              {"~55 phút / ngày"}
            </td>
          </tr>
          <tr>
            <td className={"py-3.5 px-5 font-semibold"}>
              {"Mức độ phù hợp sở thích"}
            </td>
            <td className={"py-3.5 px-5"}>
              <span className={"px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm"}>
                {"Rất phù hợp"}
              </span>
            </td>
            <td className={"py-3.5 px-5"}>
              <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
                {"Phù hợp"}
              </span>
            </td>
            <td className={"py-3.5 px-5"}>
              <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
                {"Khá phù hợp"}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
  <div className={"flex flex-wrap items-center justify-between gap-4"}>
    <Link href={"/screens/ai-p14"} className={"px-5 py-3 rounded-md bg-secondary text-on-secondary font-label text-label-lg"}>
      {"Kết hợp các lịch trình theo ý thích"}
    </Link>
    <Link href={"/screens/ai-p16"} className={"px-6 py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
      {"Chọn Phương án A & Lưu chuyến đi"}
    </Link>
  </div>
</main>

<div className="mx-auto w-full max-w-6xl px-6 pb-8"><Link href="/screens/ai-p15" className="inline-flex rounded-lg border border-primary bg-white px-4 py-3 font-semibold text-primary">So sánh chi phí ước tính của 3 phương án →</Link></div>
    </div>
  );
}
