import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"tab-04"}>

<header className={"sticky top-0 z-20 h-16 bg-surface border-b border-border px-6 flex items-center justify-between"}>
  <div className={"flex items-center gap-3"}>
    <Link href={"/screens/tab-01"} aria-label={"Quay lại"} className={"w-9 h-9 rounded-md border border-border flex items-center justify-center"}>
      <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
        {"arrow_back"}
      </span>
    </Link>
    <h1 className={"font-title text-title-md"}>
      {"Ngân sách · Đà Lạt 4N3Đ"}
    </h1>
  </div>
  <div className={"flex gap-2"}>
    <Link href={"/screens/mob-22"} className={"px-3.5 py-2 rounded-md border border-border font-label text-label-md"}>
      {"Quyết toán"}
    </Link>
    <Link href={"/screens/mob-20"} className={"px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"}>
      {"+ Thêm khoản chi"}
    </Link>
  </div>
</header>

<main className={"flex-1 p-6 flex flex-col gap-6"}>
  <section className={"grid grid-cols-3 gap-4"}>
    <div className={"bg-surface border border-border rounded-xl p-4"}>
      <span className={"font-label text-label-sm text-on-surface-muted"}>
        {"Tổng đã chi"}
      </span>
      <p className={"font-headline text-headline-sm font-mono tabular-nums mt-1"}>
        {"8.680.000₫"}
      </p>
    </div>
    <div className={"bg-surface border border-border rounded-xl p-4"}>
      <span className={"font-label text-label-sm text-on-surface-muted"}>
        {"Ngân sách dự kiến"}
      </span>
      <p className={"font-headline text-headline-sm font-mono tabular-nums mt-1"}>
        {"14.000.000₫"}
      </p>
    </div>
    <div className={"bg-primary-container border border-primary/20 rounded-xl p-4"}>
      <span className={"font-label text-label-sm text-on-primary-container"}>
        {"Bạn cần thu lại"}
      </span>
      <p className={"font-headline text-headline-sm font-mono text-on-primary-container tabular-nums mt-1"}>
        {"+2.180.000₫"}
      </p>
    </div>
  </section>
  <section className={"bg-surface border border-border rounded-xl overflow-hidden"}>
    <div className={"p-4 border-b border-border flex items-center justify-between"}>
      <h2 className={"font-title text-title-md"}>
        {"Lịch sử chi tiêu nhóm"}
      </h2>
      <span className={"font-mono text-label-sm text-on-surface-muted tabular-nums"}>
        {"3 khoản gần nhất"}
      </span>
    </div>
    <div className={"overflow-x-auto"}>
      <table className={"w-full text-left border-collapse"}>
        <thead className={"bg-background font-label text-label-sm text-on-surface-muted"}>
          <tr>
            <th className={"py-3 px-4"}>
              {"Khoản chi"}
            </th>
            <th className={"py-3 px-4"}>
              {"Người trả"}
            </th>
            <th className={"py-3 px-4"}>
              {"Cách chia"}
            </th>
            <th className={"py-3 px-4 text-right"}>
              {"Số tiền"}
            </th>
          </tr>
        </thead>
        <tbody className={"divide-y divide-border font-body text-body-md"}>
          <tr>
            <td className={"py-3 px-4 font-semibold"}>
              {"Ana Mandara Villas (3 đêm)"}
            </td>
            <td className={"py-3 px-4"}>
              {"Minh Anh"}
            </td>
            <td className={"py-3 px-4"}>
              {"Chia đều 4 người"}
            </td>
            <td className={"py-3 px-4 text-right font-mono tabular-nums"}>
              {"4.350.000₫"}
            </td>
          </tr>
          <tr>
            <td className={"py-3 px-4 font-semibold"}>
              {"Thuê xe máy 3 ngày"}
            </td>
            <td className={"py-3 px-4"}>
              {"Quốc Bảo"}
            </td>
            <td className={"py-3 px-4"}>
              {"Chia đều 4 người"}
            </td>
            <td className={"py-3 px-4 text-right font-mono tabular-nums"}>
              {"1.080.000₫"}
            </td>
          </tr>
          <tr>
            <td className={"py-3 px-4 font-semibold"}>
              {"Lẩu gà lá é Tao Ngộ"}
            </td>
            <td className={"py-3 px-4"}>
              {"Thảo Nhi"}
            </td>
            <td className={"py-3 px-4"}>
              {"Chia đều 4 người"}
            </td>
            <td className={"py-3 px-4 text-right font-mono tabular-nums"}>
              {"450.000₫"}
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
