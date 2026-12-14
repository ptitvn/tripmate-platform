
export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"adm-08"}>



<main className={"flex-1 max-w-[880px] w-full mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg"}>
  <h1 className={"font-headline text-headline-lg-mobile sm:text-headline-md text-on-surface"}>
    {"Chỉnh sửa địa điểm: Đồi chè Cầu Đất"}
  </h1>
  <section className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
    <div className={"grid grid-cols-1 sm:grid-cols-2 gap-gutter-md"}>
      <label className={"flex flex-col gap-1"}>
        <span className={"font-label text-label-md"}>
          {"Tên địa điểm"}
        </span>
        <input type={"text"} className={"px-3.5 py-2.5 rounded-md bg-background border border-border font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Đồi chè Cầu Đất"} />
      </label>
      <label className={"flex flex-col gap-1"}>
        <span className={"font-label text-label-md"}>
          {"Tỉnh / Thành phố"}
        </span>
        <select className={"px-3.5 py-2.5 rounded-md bg-background border border-border font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
          <option>
            {"Lâm Đồng"}
          </option>
          <option>
            {"Quảng Nam"}
          </option>
        </select>
      </label>
    </div>
    <label className={"flex flex-col gap-1"}>
      <span className={"font-label text-label-md"}>
        {"Mô tả biên tập"}
      </span>
      <textarea rows={"4"} className={"px-3.5 py-2.5 rounded-md bg-background border border-border font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Điểm săn mây nổi tiếng cách trung tâm Đà Lạt 25 km, phù hợp tham quan từ 05:30 sáng."} />
    </label>
  </section>
</main>

    </div>
  );
}
