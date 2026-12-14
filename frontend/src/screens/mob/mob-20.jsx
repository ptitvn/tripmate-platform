import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"mob-20"}>

<header className={"sticky top-0 z-20 h-14 bg-surface border-b border-border px-4 flex items-center justify-between"}>
  <Link href={"/screens/mob-19"} aria-label={"Đóng"} className={"w-9 h-9 rounded-md border border-border flex items-center justify-center"}>
    <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
      {"close"}
    </span>
  </Link>
  <h1 className={"font-title text-title-md"}>
    {"Thêm khoản chi"}
  </h1>
  <span className={"w-9"}></span>
</header>

<main className={"flex-1 p-4 flex flex-col gap-4 pb-24"}>
  <div className={"bg-surface border border-border rounded-xl p-4 flex flex-col gap-2"}>
    <label htmlFor={"mob-20-exp-amount"} className={"font-label text-label-md text-on-surface-muted"}>
      {"Số tiền (VNĐ)"}
    </label>
    <input id={"mob-20-exp-amount"} type={"text"} inputMode={"numeric"} className={"w-full border-0 border-b border-border pb-2 font-headline text-headline-md font-mono tabular-nums focus:border-primary focus:ring-0 focus:outline-none"} defaultValue={"450.000"} />
  </div>
  <div className={"flex flex-col gap-1.5"}>
    <label htmlFor={"mob-20-exp-title"} className={"font-label text-label-lg"}>
      {"Tên khoản chi"}
    </label>
    <input id={"mob-20-exp-title"} type={"text"} className={"w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} defaultValue={"Cà phê sáng & Bánh mì xíu mại"} />
  </div>
  <div className={"flex flex-col gap-1.5"}>
    <label htmlFor={"mob-20-exp-category"} className={"font-label text-label-lg"}>
      {"Danh mục"}
    </label>
    <select id={"mob-20-exp-category"} className={"w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} defaultValue={"Ăn uống & Cà phê"}>
      <option>
        {"Ăn uống & Cà phê"}
      </option>
      <option>
        {"Lưu trú"}
      </option>
      <option>
        {"Di chuyển"}
      </option>
      <option>
        {"Vé tham quan"}
      </option>
    </select>
  </div>
  <div className={"flex flex-col gap-1.5"}>
    <label htmlFor={"mob-20-exp-payer"} className={"font-label text-label-lg"}>
      {"Người trả tiền"}
    </label>
    <select id={"mob-20-exp-payer"} className={"w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} defaultValue={"Minh Anh (Bạn)"}>
      <option>
        {"Minh Anh (Bạn)"}
      </option>
      <option>
        {"Quốc Bảo"}
      </option>
      <option>
        {"Thảo Nhi"}
      </option>
      <option>
        {"Hoàng Nam"}
      </option>
    </select>
  </div>
  <div className={"bg-surface border border-border rounded-xl p-4 flex items-center justify-between"}>
    <div>
      <h2 className={"font-title text-title-md"}>
        {"Chia đều cho 4 thành viên"}
      </h2>
      <p className={"font-mono text-label-sm text-primary tabular-nums"}>
        {"112.500₫ / người"}
      </p>
    </div>
    <Link href={"/screens/mob-21"} className={"font-label text-label-md text-primary"}>
      {"Tùy chỉnh"}
    </Link>
  </div>
</main>

<div className={"sticky bottom-0 bg-surface border-t border-border p-3"}>
  <Link href={"/screens/mob-19"} className={"block w-full py-3 rounded-md bg-primary text-on-primary font-label text-label-lg text-center"}>
    {"Lưu khoản chi"}
  </Link>
</div>

    </div>
  );
}
