
export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"trip-01"}>





<main className={"flex-1 max-w-[960px] w-full mx-auto px-gutter-md py-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start"}>
  <section className={"lg:col-span-7 bg-surface border border-border rounded-xl p-gutter-xl flex flex-col gap-gutter-lg"}>
    <div className={"flex flex-col gap-1"}>
      <h1 className={"font-headline text-headline-sm text-on-surface"}>
        {"Bạn muốn đi đâu?"}
      </h1>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Đặt tên cho chuyến đi và chọn điểm đến chính."}
      </p>
    </div>
    <form className={"flex flex-col gap-gutter-md"} data-next-route={"/screens/trip-02"}>
      <label className={"flex flex-col gap-1.5"}>
        <span className={"font-label text-label-md text-on-surface"}>
          {"Tên chuyến đi"}
        </span>
        <input type={"text"} required={true} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Đà Lạt 4N3Đ cùng nhóm Đại học"} />
      </label>
      <label className={"flex flex-col gap-1.5"}>
        <span className={"font-label text-label-md text-on-surface"}>
          {"Tìm điểm đến chính"}
        </span>
        <div className={"relative flex items-center"}>
          <span className={"material-symbols-outlined text-[20px] text-primary absolute left-3 pointer-events-none"} aria-hidden={"true"}>
            {"location_on"}
          </span>
          <input type={"search"} required={true} className={"w-full pl-10 pr-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Thành phố Đà Lạt, Lâm Đồng"} />
        </div>
      </label>
      <div className={"flex flex-wrap gap-2"}>
        <button type={"button"} className={"px-3 py-1.5 rounded-full bg-secondary text-on-secondary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Đà Lạt"}
        </button>
        <button type={"button"} className={"px-3 py-1.5 rounded-full bg-background border border-border text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Hà Giang"}
        </button>
        <button type={"button"} className={"px-3 py-1.5 rounded-full bg-background border border-border text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Hội An"}
        </button>
        <button type={"button"} className={"px-3 py-1.5 rounded-full bg-background border border-border text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Phú Quốc"}
        </button>
      </div>
      <div className={"pt-gutter-md border-t border-border flex items-center justify-end"}>
        <button type={"submit"} className={"inline-flex items-center gap-2 px-gutter-lg py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
          <span>
            {"Tiếp tục: Chọn ngày đi"}
          </span>
          <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
            {"arrow_forward"}
          </span>
        </button>
      </div>
    </form>
  </section>
  <aside className={"lg:col-span-5 bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
    <h2 className={"font-title text-title-md text-on-surface"}>
      {"Xem trước trên Google Maps"}
    </h2>
    <div className={"h-56 rounded-lg bg-secondary border border-border flex flex-col items-center justify-center gap-2 p-4 text-center"}>
      <span className={"material-symbols-outlined text-[36px] text-primary"} aria-hidden={"true"}>
        {"pin_drop"}
      </span>
      <p className={"font-label text-label-lg text-on-secondary"}>
        {"TP. Đà Lạt, Lâm Đồng"}
      </p>
      <p className={"font-body text-body-md text-on-secondary"}>
        {"11.9404° N, 108.4583° E"}
      </p>
    </div>
  </aside>
</main>

    </div>
  );
}
