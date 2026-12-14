import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"ai-p15"}>



<main className={"flex-1 max-w-[1200px] w-full mx-auto p-6 lg:p-10 flex flex-col gap-6"}>
  <div className={"bg-warning-container/60 border border-warning/30 rounded-xl p-4 flex items-start gap-3"}>
    <span className={"material-symbols-outlined text-accent-text text-[20px] shrink-0 mt-0.5"} aria-hidden={"true"}>
      {"info"}
    </span>
    <p className={"font-body text-body-md text-on-warning-container"}>
      {"Tất cả số liệu dưới đây là "}
      <strong>
        {"chi phí ước tính tham khảo"}
      </strong>
      {" cho nhóm 4 người (4N3Đ). Giá phòng thực tế được kiểm tra và đặt trực tiếp qua đối tác liên kết (Booking.com, Agoda, Traveloka)."}
    </p>
  </div>
  <section className={"grid grid-cols-1 md:grid-cols-3 gap-5"}>
    <article className={"bg-primary-container/50 border-2 border-primary rounded-xl p-5 flex flex-col gap-3"}>
      <div className={"flex items-center justify-between"}>
        <span className={"px-2.5 py-0.5 rounded-full bg-surface text-primary font-label text-label-sm"}>
          {"Phương án A · Phù hợp nhất"}
        </span>
        <span className={"font-mono text-label-sm text-on-primary-container tabular-nums"}>
          {"94% hợp gu"}
        </span>
      </div>
      <h2 className={"font-title text-title-lg text-on-surface"}>
        {"Chữa lành & Săn mây"}
      </h2>
      <p className={"font-headline text-headline-md font-mono text-primary tabular-nums"}>
        {"12.800.000₫"}
      </p>
      <p className={"font-mono text-label-md text-on-primary-container tabular-nums"}>
        {"~3.200.000₫ / người (Tiết kiệm 1.2tr)"}
      </p>
    </article>
    <article className={"bg-surface border border-border rounded-xl p-5 flex flex-col gap-3"}>
      <div className={"flex items-center justify-between"}>
        <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
          {"Phương án B"}
        </span>
        <span className={"font-mono text-label-sm text-on-surface-muted tabular-nums"}>
          {"88% hợp gu"}
        </span>
      </div>
      <h2 className={"font-title text-title-lg text-on-surface"}>
        {"Khám phá & Thiên nhiên"}
      </h2>
      <p className={"font-headline text-headline-md font-mono text-on-surface tabular-nums"}>
        {"13.900.000₫"}
      </p>
      <p className={"font-mono text-label-md text-on-surface-muted tabular-nums"}>
        {"~3.475.000₫ / người (Sát hạn mức)"}
      </p>
    </article>
    <article className={"bg-surface border border-border rounded-xl p-5 flex flex-col gap-3"}>
      <div className={"flex items-center justify-between"}>
        <span className={"px-2.5 py-0.5 rounded-full bg-accent-container text-on-accent-container font-label text-label-sm"}>
          {"Phương án C"}
        </span>
        <span className={"font-mono text-label-sm text-on-surface-muted tabular-nums"}>
          {"85% hợp gu"}
        </span>
      </div>
      <h2 className={"font-title text-title-lg text-on-surface"}>
        {"Ẩm thực & Check-in"}
      </h2>
      <p className={"font-headline text-headline-md font-mono text-on-surface tabular-nums"}>
        {"13.400.000₫"}
      </p>
      <p className={"font-mono text-label-md text-on-surface-muted tabular-nums"}>
        {"~3.350.000₫ / người (Dư 600k)"}
      </p>
    </article>
  </section>
  <section className={"bg-surface border border-border rounded-xl overflow-hidden"}>
    <div className={"p-5 border-b border-border"}>
      <h2 className={"font-title text-title-lg text-on-surface"}>
        {"Phân bổ chi phí ước tính theo hạng mục (Nhóm 4 người)"}
      </h2>
    </div>
    <div className={"overflow-x-auto"}>
      <table className={"w-full text-left border-collapse"}>
        <thead className={"bg-background font-label text-label-sm text-on-surface-muted"}>
          <tr>
            <th className={"py-3.5 px-5"}>
              {"Hạng mục chi phí"}
            </th>
            <th className={"py-3.5 px-5 text-right"}>
              {"Phương án A (Chữa lành)"}
            </th>
            <th className={"py-3.5 px-5 text-right"}>
              {"Phương án B (Khám phá)"}
            </th>
            <th className={"py-3.5 px-5 text-right"}>
              {"Phương án C (Ẩm thực)"}
            </th>
          </tr>
        </thead>
        <tbody className={"divide-y divide-border font-body text-body-md"}>
          <tr>
            <td className={"py-3.5 px-5 font-semibold"}>
              {"Lưu trú ước tính (3 đêm)"}
            </td>
            <td className={"py-3.5 px-5 text-right font-mono tabular-nums"}>
              {"4.500.000₫"}
            </td>
            <td className={"py-3.5 px-5 text-right font-mono tabular-nums"}>
              {"4.200.000₫"}
            </td>
            <td className={"py-3.5 px-5 text-right font-mono tabular-nums"}>
              {"4.800.000₫"}
            </td>
          </tr>
          <tr>
            <td className={"py-3.5 px-5 font-semibold"}>
              {"Ăn uống & Cà phê"}
            </td>
            <td className={"py-3.5 px-5 text-right font-mono tabular-nums"}>
              {"3.800.000₫"}
            </td>
            <td className={"py-3.5 px-5 text-right font-mono tabular-nums"}>
              {"3.600.000₫"}
            </td>
            <td className={"py-3.5 px-5 text-right font-mono tabular-nums"}>
              {"4.600.000₫"}
            </td>
          </tr>
          <tr>
            <td className={"py-3.5 px-5 font-semibold"}>
              {"Di chuyển & Thuê xe"}
            </td>
            <td className={"py-3.5 px-5 text-right font-mono tabular-nums"}>
              {"2.600.000₫"}
            </td>
            <td className={"py-3.5 px-5 text-right font-mono tabular-nums"}>
              {"3.100.000₫"}
            </td>
            <td className={"py-3.5 px-5 text-right font-mono tabular-nums"}>
              {"2.400.000₫"}
            </td>
          </tr>
          <tr>
            <td className={"py-3.5 px-5 font-semibold"}>
              {"Vé tham quan & Trải nghiệm"}
            </td>
            <td className={"py-3.5 px-5 text-right font-mono tabular-nums"}>
              {"1.100.000₫"}
            </td>
            <td className={"py-3.5 px-5 text-right font-mono tabular-nums"}>
              {"2.200.000₫"}
            </td>
            <td className={"py-3.5 px-5 text-right font-mono tabular-nums"}>
              {"800.000₫"}
            </td>
          </tr>
          <tr>
            <td className={"py-3.5 px-5 font-semibold"}>
              {"Quỹ dự phòng (10%)"}
            </td>
            <td className={"py-3.5 px-5 text-right font-mono tabular-nums"}>
              {"800.000₫"}
            </td>
            <td className={"py-3.5 px-5 text-right font-mono tabular-nums"}>
              {"800.000₫"}
            </td>
            <td className={"py-3.5 px-5 text-right font-mono tabular-nums"}>
              {"800.000₫"}
            </td>
          </tr>
          <tr className={"bg-surface-subtle font-semibold"}>
            <td className={"py-4 px-5 text-on-surface"}>
              {"Tổng ước tính"}
            </td>
            <td className={"py-4 px-5 text-right font-mono text-primary tabular-nums"}>
              {"12.800.000₫"}
            </td>
            <td className={"py-4 px-5 text-right font-mono text-on-surface tabular-nums"}>
              {"13.900.000₫"}
            </td>
            <td className={"py-4 px-5 text-right font-mono text-on-surface tabular-nums"}>
              {"13.400.000₫"}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
  <div className={"flex flex-wrap items-center justify-between gap-3"}>
    <Link href={"/screens/ai-p14"} className={"px-5 py-2.5 rounded-md border border-border bg-surface font-label text-label-lg"}>
      {"Kết hợp & Tùy chỉnh (0 credit)"}
    </Link>
    <Link href={"/screens/ai-p16"} className={"px-6 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
      {"Chọn Phương án A & Áp dụng vào chuyến đi →"}
    </Link>
  </div>
</main>

    </div>
  );
}
