import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"pay-13"}>



<main className={"flex-1 max-w-[960px] w-full mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg"}>
  <div>
    <h1 className={"font-headline text-headline-lg-mobile sm:text-headline-md text-on-surface"}>
      {"Mua thêm gói lượt AI Travel Planner"}
    </h1>
    <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
      {"Bổ sung lượt tạo & tối ưu lịch trình AI mà không cần đổi gói tháng. Lượt mua thêm không hết hạn trong 12 tháng."}
    </p>
  </div>
  <section className={"grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch"}>
    <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col justify-between gap-4"}>
      <div>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Gói Nhỏ • 15 lượt"}
        </h2>
        <p className={"font-mono text-headline-md text-on-surface mt-2 tabular-nums"}>
          {"19.000₫"}
        </p>
        <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
          {"~1.266₫ / lượt AI"}
        </p>
      </div>
      <Link href={"/screens/pay-05"} className={"w-full text-center px-4 py-2.5 rounded-md border border-border bg-surface text-on-surface hover:bg-background font-label text-label-md"}>
        {"Chọn gói 15 lượt"}
      </Link>
    </article>
    <article className={"bg-surface border-2 border-primary rounded-xl p-gutter-lg flex flex-col justify-between gap-4"}>
      <div>
        <div className={"flex items-center justify-between gap-2"}>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            {"Gói Chuẩn • 40 lượt"}
          </h2>
          <span className={"px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
            {"Phổ biến"}
          </span>
        </div>
        <p className={"font-mono text-headline-md text-primary mt-2 tabular-nums"}>
          {"39.000₫"}
        </p>
        <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
          {"~975₫ / lượt AI"}
        </p>
      </div>
      <Link href={"/screens/pay-05"} className={"w-full text-center px-4 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"}>
        {"Chọn gói 40 lượt"}
      </Link>
    </article>
    <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col justify-between gap-4"}>
      <div>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Gói Nhóm • 100 lượt"}
        </h2>
        <p className={"font-mono text-headline-md text-on-surface mt-2 tabular-nums"}>
          {"79.000₫"}
        </p>
        <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
          {"~790₫ / lượt AI"}
        </p>
      </div>
      <Link href={"/screens/pay-05"} className={"w-full text-center px-4 py-2.5 rounded-md border border-border bg-surface text-on-surface hover:bg-background font-label text-label-md"}>
        {"Chọn gói 100 lượt"}
      </Link>
    </article>
  </section>
</main>

    </div>
  );
}
