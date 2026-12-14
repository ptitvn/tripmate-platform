import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"adm-07"}>



<main className={"flex-1 max-w-[880px] w-full mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg"}>
  <h1 className={"font-headline text-headline-lg-mobile sm:text-headline-md text-on-surface"}>
    {"Thêm địa điểm du lịch mới"}
  </h1>
  <section className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
    <div className={"grid grid-cols-1 sm:grid-cols-2 gap-gutter-md"}>
      <label className={"flex flex-col gap-1"}>
        <span className={"font-label text-label-md"}>
          {"Tên địa điểm"}
        </span>
        <input type={"text"} placeholder={"Ví dụ: Đèo Ô Quy Hồ"} className={"px-3.5 py-2.5 rounded-md bg-background border border-border font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} />
      </label>
      <label className={"flex flex-col gap-1"}>
        <span className={"font-label text-label-md"}>
          {"Tỉnh / Thành phố"}
        </span>
        <select className={"px-3.5 py-2.5 rounded-md bg-background border border-border font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
          <option>
            {"Lào Cai"}
          </option>
          <option>
            {"Lâm Đồng"}
          </option>
          <option>
            {"Hà Giang"}
          </option>
        </select>
      </label>
      <label className={"flex flex-col gap-1"}>
        <span className={"font-label text-label-md"}>
          {"Danh mục"}
        </span>
        <select className={"px-3.5 py-2.5 rounded-md bg-background border border-border font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
          <option>
            {"Thiên nhiên & Săn mây"}
          </option>
          <option>
            {"Di sản & Văn hoá"}
          </option>
          <option>
            {"Biển đảo"}
          </option>
        </select>
      </label>
      <label className={"flex flex-col gap-1"}>
        <span className={"font-label text-label-md"}>
          {"Toạ độ (Vĩ độ, Kinh độ)"}
        </span>
        <input type={"text"} placeholder={"22.3564, 103.7705"} className={"px-3.5 py-2.5 rounded-md bg-background border border-border font-mono text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} />
      </label>
    </div>
    <label className={"flex flex-col gap-1"}>
      <span className={"font-label text-label-md"}>
        {"Mô tả biên tập"}
      </span>
      <textarea rows={"4"} placeholder={"Mô tả thời điểm đẹp nhất, lưu ý di chuyển và giá vé tham khảo..."} className={"px-3.5 py-2.5 rounded-md bg-background border border-border font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={""} />
    </label>
  </section>
  <section id={"adm-07-dest-preview-card"} className={"hidden bg-surface border-2 border-primary rounded-xl p-gutter-lg flex flex-col gap-3"}>
    <div className={"flex items-center justify-between"}>
      <span className={"px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm"}>
        {"Bản xem trước hiển thị"}
      </span>
      <Link href={"/screens/adm-06"} className={"font-label text-label-md text-primary hover:underline"}>
        {"Xác nhận & Xuất bản →"}
      </Link>
    </div>
    <h2 className={"font-title text-title-lg text-on-surface"}>
      {"Đèo Ô Quy Hồ • Lào Cai"}
    </h2>
    <p className={"font-body text-body-md text-on-surface-muted"}>
      {"Thiên nhiên & Săn mây · Toạ độ 22.3564, 103.7705 · Sẵn sàng xuất bản lên hệ thống Khám phá."}
    </p>
  </section>
</main>

    </div>
  );
}
