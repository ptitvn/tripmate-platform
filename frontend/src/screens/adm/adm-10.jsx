
export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"adm-10"}>



<main className={"flex-1 max-w-[1040px] w-full mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg"}>
  <div>
    <h1 className={"font-headline text-headline-lg-mobile sm:text-headline-md text-on-surface"}>
      {"Quản lý danh mục địa điểm"}
    </h1>
    <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
      {"Phân loại điểm đến dùng cho bộ lọc Khám phá, Bản đồ và AI Travel Planner."}
    </p>
  </div>
  <section className={"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md"}>
    <article className={"bg-surface border border-border rounded-xl p-gutter-md flex items-center justify-between"}>
      <div>
        <h2 className={"font-title text-title-md text-on-surface"}>
          {"Thiên nhiên & Săn mây"}
        </h2>
        <p className={"font-mono text-label-md text-on-surface-muted tabular-nums"}>
          {"312 địa điểm"}
        </p>
      </div>
      <span className={"px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
        {"Bật"}
      </span>
    </article>
    <article className={"bg-surface border border-border rounded-xl p-gutter-md flex items-center justify-between"}>
      <div>
        <h2 className={"font-title text-title-md text-on-surface"}>
          {"Biển đảo & Nghỉ dưỡng"}
        </h2>
        <p className={"font-mono text-label-md text-on-surface-muted tabular-nums"}>
          {"248 địa điểm"}
        </p>
      </div>
      <span className={"px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
        {"Bật"}
      </span>
    </article>
    <article className={"bg-surface border border-border rounded-xl p-gutter-md flex items-center justify-between"}>
      <div>
        <h2 className={"font-title text-title-md text-on-surface"}>
          {"Ẩm thực bản địa"}
        </h2>
        <p className={"font-mono text-label-md text-on-surface-muted tabular-nums"}>
          {"415 địa điểm"}
        </p>
      </div>
      <span className={"px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
        {"Bật"}
      </span>
    </article>
  </section>
</main>

    </div>
  );
}
