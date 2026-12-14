import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"stay-09"}>



<main className={"flex-1 max-w-[820px] w-full mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg"}>
  <div>
    <h1 className={"font-headline text-headline-md text-on-surface"}>
      {"Chỉnh sửa thông tin chỗ ở"}
    </h1>
    <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
      {"Cập nhật mã đặt phòng, ngày nhận/trả hoặc chi phí phòng thực tế."}
    </p>
  </div>
  <section className={"bg-surface border border-border rounded-xl p-gutter-lg"}>
    <form className={"grid grid-cols-1 md:grid-cols-2 gap-gutter-md"} data-demo-action={"form"}>
      <div className={"md:col-span-2"}>
        <label htmlFor={"stay-09-e-name"} className={"block font-label text-label-md text-on-surface mb-1.5"}>
          {"Tên chỗ ở"}
        </label>
        <input id={"stay-09-e-name"} type={"text"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"LengKeng Homestay Đồi Thông"} />
      </div>
      <div>
        <label htmlFor={"stay-09-e-ref"} className={"block font-label text-label-md text-on-surface mb-1.5"}>
          {"Mã đặt phòng"}
        </label>
        <input id={"stay-09-e-ref"} type={"text"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border font-mono text-mono-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"BK-48291042"} />
      </div>
      <div>
        <label htmlFor={"stay-09-e-cost"} className={"block font-label text-label-md text-on-surface mb-1.5"}>
          {"Chi phí phòng (VNĐ)"}
        </label>
        <input id={"stay-09-e-cost"} type={"text"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border font-mono text-mono-md text-on-surface tabular-nums focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"3.600.000₫"} />
      </div>
      <div>
        <label htmlFor={"stay-09-e-in"} className={"block font-label text-label-md text-on-surface mb-1.5"}>
          {"Ngày nhận phòng"}
        </label>
        <input id={"stay-09-e-in"} type={"date"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border font-mono text-mono-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"2026-12-18"} />
      </div>
      <div>
        <label htmlFor={"stay-09-e-out"} className={"block font-label text-label-md text-on-surface mb-1.5"}>
          {"Ngày trả phòng"}
        </label>
        <input id={"stay-09-e-out"} type={"date"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border font-mono text-mono-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"2026-12-21"} />
      </div>
      <div className={"md:col-span-2 flex items-center justify-between pt-2"}>
        <button type={"button"} className={"px-4 py-2.5 rounded-md border border-error text-error font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Xoá chỗ ở"}
        </button>
        <div className={"flex items-center gap-3"}>
          <Link href={"/screens/stay-08"} className={"px-5 py-2.5 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"}>
            {"Huỷ"}
          </Link>
          <Link href={"/screens/stay-08"} className={"px-6 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
            {"Lưu cập nhật"}
          </Link>
        </div>
      </div>
    </form>
  </section>
</main>

    </div>
  );
}
