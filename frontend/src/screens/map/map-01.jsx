import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"map-01"}>



<main className={"flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-[calc(1024px-4rem)]"} data-stitch-vh={"min-h-[calc(1024px-4rem)]===min-h-[calc(100vh-4rem)]"}>
  <section className={"lg:col-span-4 bg-surface border-r border-border p-gutter-md flex flex-col gap-gutter-md"}>
    <div className={"relative"}>
      <label htmlFor={"map-01-map-search-input"} className={"sr-only"}>
        {"Tìm địa điểm trên bản đồ"}
      </label>
      <span className={"material-symbols-outlined text-[18px] text-on-surface-muted absolute left-3 top-3 pointer-events-none"} aria-hidden={"true"}>
        {"search"}
      </span>
      <input id={"map-01-map-search-input"} type={"search"} placeholder={"Tìm tỉnh thành, quán ăn, điểm tham quan..."} className={"w-full pl-9 pr-3 py-2.5 rounded-md bg-background border border-primary font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Hồ Xuân Hương, Đà Lạt"} />
      <div className={"mt-2 bg-surface border border-border rounded-lg shadow-sm divide-y divide-border"}>
        <Link href={"/screens/map-02"} className={"p-3 flex items-center gap-3 hover:bg-background"}>
          <span className={"material-symbols-outlined text-[20px] text-primary"} aria-hidden={"true"}>
            {"location_on"}
          </span>
          <div>
            <p className={"font-label text-label-lg text-on-surface"}>
              {"Hồ Xuân Hương, Phường 1, Đà Lạt"}
            </p>
            <p className={"font-body text-body-md text-on-surface-muted"}>
              {"Điểm tham quan trung tâm • Lâm Đồng"}
            </p>
          </div>
        </Link>
        <Link href={"/screens/map-04"} className={"p-3 flex items-center gap-3 hover:bg-background"}>
          <span className={"material-symbols-outlined text-[20px] text-on-surface-muted"} aria-hidden={"true"}>
            {"restaurant"}
          </span>
          <div>
            <p className={"font-label text-label-lg text-on-surface"}>
              {"Quán ăn quanh Hồ Xuân Hương"}
            </p>
            <p className={"font-body text-body-md text-on-surface-muted"}>
              {"Tìm theo danh mục ẩm thực"}
            </p>
          </div>
        </Link>
        <Link href={"/screens/map-05"} className={"p-3 flex items-center gap-3 hover:bg-background"}>
          <span className={"material-symbols-outlined text-[20px] text-on-surface-muted"} aria-hidden={"true"}>
            {"hotel"}
          </span>
          <div>
            <p className={"font-label text-label-lg text-on-surface"}>
              {"Homestay gần Hồ Xuân Hương"}
            </p>
            <p className={"font-body text-body-md text-on-surface-muted"}>
              {"Chỗ ở tham khảo cho nhóm"}
            </p>
          </div>
        </Link>
      </div>
    </div>
    <div className={"p-3.5 rounded-lg bg-secondary border border-border flex flex-col gap-1"}>
      <span className={"font-label text-label-md text-on-secondary"}>
        {"Tích hợp bản đồ"}
      </span>
      <p className={"font-body text-body-md text-on-secondary"}>
        {"Hiện hỗ trợ Google Maps Embed; tính năng tìm kiếm Places API & chỉ đường đa chặng sẽ mở rộng ở giai đoạn tiếp theo."}
      </p>
    </div>
  </section>
  <section aria-label={"Khu vực bản đồ tương tác"} className={"lg:col-span-8 relative bg-background min-h-[420px] overflow-hidden p-gutter-md flex flex-col justify-between"} style={{"backgroundImage": "linear-gradient(to right, #E2E8F0 1px, transparent 1px), linear-gradient(to bottom, #E2E8F0 1px, transparent 1px)", "backgroundSize": "48px 48px"}}>
    <div className={"flex flex-wrap items-center justify-between gap-2 z-10"}>
      <span className={"px-3 py-1.5 rounded-full bg-surface border border-border font-label text-label-md text-on-surface"}>
        {"Khu vực: TP. Đà Lạt"}
      </span>
      <div className={"flex items-center gap-1 bg-surface border border-border rounded-lg p-1"}>
        <button type={"button"} aria-label={"Phóng to"} className={"w-8 h-8 rounded flex items-center justify-center text-on-surface hover:bg-background"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
            {"add"}
          </span>
        </button>
        <button type={"button"} aria-label={"Thu nhỏ"} className={"w-8 h-8 rounded flex items-center justify-center text-on-surface hover:bg-background"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
            {"remove"}
          </span>
        </button>
        <button type={"button"} aria-label={"Định vị"} className={"w-8 h-8 rounded flex items-center justify-center text-primary hover:bg-background"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
            {"my_location"}
          </span>
        </button>
      </div>
    </div>
    <div className={"relative flex-1 flex items-center justify-center my-6"}>
      <Link href={"/screens/map-03"} className={"inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-primary text-on-primary shadow-sm font-label text-label-md"}>
        <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
          {"location_on"}
        </span>
        <span>
          {"Hồ Xuân Hương"}
        </span>
      </Link>
    </div>
    <div className={"flex justify-end z-10"}>
      <Link href={"/screens/sys-06"} className={"px-3 py-1.5 rounded-md bg-surface border border-border font-label text-label-sm text-on-surface-muted hover:text-on-surface"}>
        {"Xem trạng thái lỗi bản đồ"}
      </Link>
    </div>
  </section>
</main>

    </div>
  );
}
