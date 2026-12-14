import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"pay-03"}>



<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1040px] w-full mx-auto"}>
    <section className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col md:flex-row md:items-center justify-between gap-gutter-md"}>
      <div className={"flex flex-col gap-1.5"}>
        <div className={"flex items-center gap-2"}>
          <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
            {"Đang sử dụng"}
          </span>
          <span className={"font-mono text-label-md text-on-surface-muted tabular-nums"}>
            {"Gia hạn: 09/01/2027"}
          </span>
        </div>
        <h2 className={"font-headline text-headline-md text-on-surface"}>
          {"Gói Free (0₫)"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Bạn đang dùng 2 / 2 chuyến đi miễn phí và còn 1 / 3 lượt AI trong tháng."}
        </p>
      </div>
      <div className={"flex flex-wrap gap-2 shrink-0"}>
        <Link href={"/screens/pay-13"} className={"px-4 py-2.5 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"}>
          {"Mua thêm lượt AI"}
        </Link>
        <Link href={"/screens/pay-04"} className={"px-4 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"}>
          {"Nâng cấp gói"}
        </Link>
      </div>
    </section>
    <section className={"grid grid-cols-1 md:grid-cols-2 gap-gutter-lg"}>
      <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-3"}>
        <div className={"flex items-center justify-between"}>
          <h3 className={"font-title text-title-md text-on-surface"}>
            {"Hạn mức AI tháng 12"}
          </h3>
          <span className={"font-mono text-label-md text-primary tabular-nums"}>
            {"2 / 3 lượt đã dùng"}
          </span>
        </div>
        <div className={"w-full h-2.5 rounded-full bg-secondary overflow-hidden"}>
          <div className={"h-full bg-primary rounded-full"} style={{"width": "67%"}}></div>
        </div>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Làm mới hạn mức vào 01/01/2027 hoặc nâng cấp lên Trip Pass / Premium để có thêm lượt AI."}
        </p>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-3"}>
        <div className={"flex items-center justify-between"}>
          <h3 className={"font-title text-title-md text-on-surface"}>
            {"Trip Pass đang kích hoạt"}
          </h3>
          <span className={"font-mono text-label-md text-on-surface-muted tabular-nums"}>
            {"0 chuyến"}
          </span>
        </div>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Chưa có chuyến đi nào mở khoá Trip Pass (29.000₫/chuyến). Phù hợp khi bạn cần xuất PDF/Excel cho nhóm."}
        </p>
        <Link href={"/screens/pay-04"} className={"self-start font-label text-label-md text-primary hover:underline"}>
          {"Mở khoá cho chuyến Đà Lạt 4N3Đ"}
        </Link>
      </article>
    </section>
  </main>
</div>

    </div>
  );
}
