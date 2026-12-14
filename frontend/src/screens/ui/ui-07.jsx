import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"ui-07"}>

<header className={"h-16 bg-surface border-b border-border px-gutter-lg flex items-center justify-between"}>
  <div className={"flex items-center gap-2.5"}>
    <span className={"w-8 h-8 rounded-md bg-primary text-on-primary flex items-center justify-center"}>
      <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
        {"layers"}
      </span>
    </span>
    <span className={"font-headline text-title-md text-on-surface"}>
      {"TripMate AI • Thư viện Component: Dropdowns, Overlay & Drawers (5)"}
    </span>
  </div>
  <span className={"px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-mono text-label-sm"}>
    {"Figma Handoff"}
  </span>
</header>

<main className={"max-w-[1280px] w-full mx-auto p-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl"}>
  <section className={"lg:col-span-5 flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-primary uppercase"}>
      {"38. Notification Dropdown • Thông báo"}
    </span>
    <div role={"menu"} aria-label={"Thông báo"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden"}>
      <div className={"px-4 py-3 border-b border-border flex items-center justify-between"}>
        <span className={"font-title text-title-md"}>
          {"Thông báo (2 mới)"}
        </span>
        <button type={"button"} className={"font-label text-label-sm text-primary"} data-demo-action={"placeholder"}>
          {"Đánh dấu đã đọc"}
        </button>
      </div>
      <div className={"divide-y divide-border"}>
        <div className={"p-3.5 bg-primary-container/20 flex flex-col gap-0.5"}>
          <span className={"font-label text-label-md text-on-surface"}>
            {"Quốc Bảo vừa thêm khoản chi 1.200.000₫"}
          </span>
          <span className={"font-label text-label-sm text-on-surface-muted"}>
            {"5 phút trước • Đà Lạt 4N3Đ"}
          </span>
        </div>
        <div className={"p-3.5 flex flex-col gap-0.5"}>
          <span className={"font-label text-label-md text-on-surface"}>
            {"Lịch trình AI Phú Quốc đã tạo xong"}
          </span>
          <span className={"font-label text-label-sm text-on-surface-muted"}>
            {"2 giờ trước"}
          </span>
        </div>
      </div>
      <div className={"px-4 py-2.5 bg-background border-t border-border text-center"}>
        <Link href={"/notifications"} className={"font-label text-label-sm text-primary"}>
          {"Xem tất cả thông báo"}
        </Link>
      </div>
    </div>
  </section>
  <section className={"lg:col-span-3 flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-primary uppercase"}>
      {"39. Profile Dropdown • Hồ sơ"}
    </span>
    <div role={"menu"} aria-label={"Menu tài khoản"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden"}>
      <div className={"p-3.5 border-b border-border flex items-center gap-2.5"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrD4NLQHt559AeNUSxi78X2x-Nhz9_bmIBgGvjxLmt8dE5RxJChnaluPfkD5U3n8b4lDgUCmu6itJPdlo-FfOBZTzxfNqCkkbbxibibDs2oWw0wM2Qc3ulk16hgmgbvuBRiKd639Pm_0KQPnIRKarJkE5XFi-sSNbrh63O1Kzvao2qX0AjeJ5iau1MBHUA38kTFL7Tfs3bmOTMqHqxfXmC8bW1ep00SUHP4CtDWs3mP0TWN946k"} alt={"Ảnh đại diện Minh Anh"} className={"w-9 h-9 rounded-full object-cover"} loading={"lazy"} decoding={"async"} />
        <div className={"min-w-0"}>
          <div className={"font-title text-title-md truncate"}>
            {"Minh Anh"}
          </div>
          <div className={"font-label text-label-sm text-primary"}>
            {"Gói Premium"}
          </div>
        </div>
      </div>
      <div className={"p-1.5 flex flex-col font-label text-label-md"}>
        <Link href={"/profile"} className={"px-3 py-2 rounded-md hover:bg-background"}>
          {"Hồ sơ cá nhân"}
        </Link>
        <Link href={"/screens/pay-03"} className={"px-3 py-2 rounded-md hover:bg-background"}>
          {"Gói dịch vụ & Credits"}
        </Link>
        <Link href={"/settings"} className={"px-3 py-2 rounded-md hover:bg-background"}>
          {"Cài đặt tài khoản"}
        </Link>
        <button type={"button"} className={"px-3 py-2 rounded-md hover:bg-error-container/50 text-error text-left"} data-demo-action={"placeholder"}>
          {"Đăng xuất"}
        </button>
      </div>
    </div>
  </section>
  <section className={"lg:col-span-4 flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-primary uppercase"}>
      {"40. Global Search Overlay • Tìm kiếm toàn cục"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-label={"Tìm kiếm nhanh"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden"}>
      <div className={"p-3 border-b border-border flex items-center gap-2"}>
        <span className={"material-symbols-outlined text-on-surface-muted text-[20px]"} aria-hidden={"true"}>
          {"search"}
        </span>
        <input type={"search"} aria-label={"Tìm nhanh"} className={"flex-1 border-0 bg-transparent text-body-md focus:ring-0 focus:outline-none"} defaultValue={"Đà Lạt"} />
        <button type={"button"} aria-label={"Đóng tìm kiếm"} className={"px-2 py-0.5 rounded bg-background border border-border font-mono text-label-sm text-on-surface-muted"} data-demo-action={"placeholder"}>
          {"ESC"}
        </button>
      </div>
      <div className={"p-3 flex flex-col gap-2"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Chuyến đi của bạn"}
        </span>
        <Link href={"/trips/overview"} className={"p-2 rounded-md hover:bg-background font-label text-label-md text-on-surface"}>
          {"Đà Lạt Săn Mây 4N3Đ"}
        </Link>
        <span className={"font-label text-label-sm text-on-surface-muted pt-1"}>
          {"Địa điểm nổi bật"}
        </span>
        <Link href={"/explore/destination"} className={"p-2 rounded-md hover:bg-background font-label text-label-md text-primary"}>
          {"Đồi chè Cầu Đất • Lâm Đồng"}
        </Link>
      </div>
    </div>
  </section>
  <section className={"lg:col-span-6 flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-primary uppercase"}>
      {"41. Filter Drawer • Ngăn kéo bộ lọc"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-07-cmp-filter-drawer"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden flex flex-col"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <h2 id={"ui-07-cmp-filter-drawer"} className={"font-title text-title-lg text-on-surface"}>
          {"Bộ lọc nâng cao"}
        </h2>
        <button type={"button"} aria-label={"Đóng bộ lọc"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg flex flex-col gap-4"}>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"ui-07-fd-budget"} className={"font-label text-label-md"}>
            {"Ngân sách tối đa / người"}
          </label>
          <select id={"ui-07-fd-budget"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
            <option>
              {"Dưới 3.000.000₫"}
            </option>
            <option>
              {"3.000.000₫ – 6.000.000₫"}
            </option>
          </select>
        </div>
        <div className={"flex flex-wrap gap-2"}>
          <span className={"px-3 py-1 rounded-full bg-primary text-on-primary font-label text-label-sm"}>
            {"Nghỉ dưỡng"}
          </span>
          <span className={"px-3 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
            {"Ẩm thực"}
          </span>
          <span className={"px-3 py-1 rounded-full border border-border text-on-surface font-label text-label-sm"}>
            {"Săn mây"}
          </span>
        </div>
      </div>
      <div className={"px-gutter-lg py-3.5 bg-background border-t border-border flex items-center justify-between"}>
        <button type={"button"} className={"font-label text-label-md text-on-surface-muted"} data-demo-action={"placeholder"}>
          {"Đặt lại"}
        </button>
        <button type={"button"} className={"px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Áp dụng (24 kết quả)"}
        </button>
      </div>
    </div>
  </section>
  <section className={"lg:col-span-6 flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-primary uppercase"}>
      {"42. Mobile Navigation Drawer • Menu di động"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-label={"Menu điều hướng di động"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden max-w-sm"}>
      <div className={"px-4 py-3.5 border-b border-border flex items-center justify-between"}>
        <span className={"font-headline text-title-md text-primary"}>
          {"TripMate AI"}
        </span>
        <button type={"button"} aria-label={"Đóng menu"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <nav aria-label={"Điều hướng di động"} className={"p-3 flex flex-col gap-1 font-label text-label-md"}>
        <Link href={"/dashboard"} className={"px-3 py-2.5 rounded-md bg-primary-container text-on-primary-container"}>
          {"Tổng quan"}
        </Link>
        <Link href={"/explore"} className={"px-3 py-2.5 rounded-md hover:bg-background"}>
          {"Khám phá điểm đến"}
        </Link>
        <Link href={"/ai-planner"} className={"px-3 py-2.5 rounded-md hover:bg-background"}>
          {"AI Travel Planner"}
        </Link>
        <Link href={"/community"} className={"px-3 py-2.5 rounded-md hover:bg-background"}>
          {"Cộng đồng du lịch"}
        </Link>
        <Link href={"/pricing"} className={"px-3 py-2.5 rounded-md hover:bg-background"}>
          {"Bảng giá & Gói"}
        </Link>
      </nav>
    </div>
  </section>
</main>

    </div>
  );
}
