import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"stay-06"}>



<main className={"flex-1 max-w-[820px] w-full mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg"}>
  <div>
    <h1 className={"font-headline text-headline-md text-on-surface"}>
      {"Lưu thông tin chỗ ở đã đặt"}
    </h1>
    <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
      {"Nhập thông tin từ xác nhận của đối tác để đồng bộ vào lịch trình và ngân sách chuyến đi."}
    </p>
  </div>
  <section className={"bg-surface border border-border rounded-xl p-gutter-lg"}>
    <form className={"grid grid-cols-1 md:grid-cols-2 gap-gutter-md"} data-demo-action={"form"}>
      <div className={"md:col-span-2"}>
        <label htmlFor={"stay-06-b-name"} className={"block font-label text-label-md text-on-surface mb-1.5"}>
          {"Tên chỗ ở"}
        </label>
        <input id={"stay-06-b-name"} type={"text"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"LengKeng Homestay Đồi Thông"} />
      </div>
      <div className={"md:col-span-2"}>
        <label htmlFor={"stay-06-b-addr"} className={"block font-label text-label-md text-on-surface mb-1.5"}>
          {"Địa chỉ"}
        </label>
        <input id={"stay-06-b-addr"} type={"text"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"57/4 Hoàng Hoa Thám, Phường 3, TP. Đà Lạt"} />
      </div>
      <div>
        <label htmlFor={"stay-06-b-provider"} className={"block font-label text-label-md text-on-surface mb-1.5"}>
          {"Nền tảng đặt phòng"}
        </label>
        <select id={"stay-06-b-provider"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Booking.com"}>
          <option>
            {"Booking.com"}
          </option>
          <option>
            {"Agoda"}
          </option>
          <option>
            {"Traveloka"}
          </option>
          <option>
            {"Khác"}
          </option>
        </select>
      </div>
      <div>
        <label htmlFor={"stay-06-b-ref"} className={"block font-label text-label-md text-on-surface mb-1.5"}>
          {"Mã đặt phòng (Booking Reference)"}
        </label>
        <input id={"stay-06-b-ref"} type={"text"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border font-mono text-mono-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"BK-48291042"} />
      </div>
      <div>
        <label htmlFor={"stay-06-b-in"} className={"block font-label text-label-md text-on-surface mb-1.5"}>
          {"Ngày nhận phòng"}
        </label>
        <input id={"stay-06-b-in"} type={"date"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border font-mono text-mono-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"2026-12-18"} />
      </div>
      <div>
        <label htmlFor={"stay-06-b-out"} className={"block font-label text-label-md text-on-surface mb-1.5"}>
          {"Ngày trả phòng"}
        </label>
        <input id={"stay-06-b-out"} type={"date"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border font-mono text-mono-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"2026-12-21"} />
      </div>
      <div>
        <label htmlFor={"stay-06-b-guests"} className={"block font-label text-label-md text-on-surface mb-1.5"}>
          {"Số lượng khách"}
        </label>
        <input id={"stay-06-b-guests"} type={"number"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border font-mono text-mono-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"4"} />
      </div>
      <div>
        <label htmlFor={"stay-06-b-cost"} className={"block font-label text-label-md text-on-surface mb-1.5"}>
          {"Tổng chi phí phòng (VNĐ)"}
        </label>
        <input id={"stay-06-b-cost"} type={"text"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border font-mono text-mono-md text-on-surface tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"3.600.000₫"} />
      </div>
      <div className={"md:col-span-2"}>
        <label htmlFor={"stay-06-b-url"} className={"block font-label text-label-md text-on-surface mb-1.5"}>
          {"Liên kết đặt phòng trên đối tác"}
        </label>
        <input id={"stay-06-b-url"} type={"url"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"https://www.booking.com/myreservations.html"} />
      </div>
      <div className={"md:col-span-2 flex flex-col gap-2 p-3.5 rounded-lg bg-surface-subtle border border-border"}>
        <label className={"flex items-center gap-2.5 font-label text-label-md text-on-surface"}>
          <input type={"checkbox"} className={"rounded text-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultChecked={true} />
          <span>
            {"Thêm chi phí 3.600.000₫ vào Ngân sách chuyến đi (chia đều 4 người)"}
          </span>
        </label>
        <label className={"flex items-center gap-2.5 font-label text-label-md text-on-surface"}>
          <input type={"checkbox"} className={"rounded text-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultChecked={true} />
          <span>
            {"Thêm mốc nhận/trả phòng vào Lịch trình chuyến đi"}
          </span>
        </label>
      </div>
      <div className={"md:col-span-2 flex items-center justify-end gap-3 pt-2"}>
        <Link href={"/screens/stay-07"} className={"px-5 py-2.5 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"}>
          {"Huỷ"}
        </Link>
        <Link href={"/screens/stay-07"} className={"px-6 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
          {"Lưu vào chuyến đi"}
        </Link>
      </div>
    </form>
  </section>
</main>

    </div>
  );
}
