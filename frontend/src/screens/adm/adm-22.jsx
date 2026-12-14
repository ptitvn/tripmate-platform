import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"adm-22"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1240px] w-full mx-auto"}>
    <div className={"flex flex-wrap gap-2 border-b border-border pb-3"}>
      <Link href={"/screens/adm-20"} className={"px-3.5 py-2 rounded-md bg-surface border border-border text-on-surface font-label text-label-md"}>
        {"Lưu lượng & Độ trễ"}
      </Link>
      <Link href={"/screens/adm-21"} className={"px-3.5 py-2 rounded-md bg-surface border border-border text-on-surface font-label text-label-md"}>
        {"Hạn mức & AI Credits"}
      </Link>
      <Link href={"/screens/adm-22"} className={"px-3.5 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"}>
        {"Chi phí API AI"}
      </Link>
    </div>
    <section className={"grid grid-cols-2 lg:grid-cols-4 gap-gutter-md"}>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Chi phí AI tháng 12 (Ước tính)"}
        </span>
        <span className={"font-mono text-headline-sm text-accent-text tabular-nums"}>
          {"7,20tr₫"}
        </span>
        <span className={"font-label text-label-sm text-on-surface-muted tabular-nums"}>
          {"~288 USD • Ngân sách: 10tr₫"}
        </span>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Chi phí TB / Lịch trình AI"}
        </span>
        <span className={"font-mono text-headline-sm text-on-surface tabular-nums"}>
          {"390₫"}
        </span>
        <span className={"font-label text-label-sm text-primary"}>
          {"Giảm 18% nhờ cache prompt"}
        </span>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Ngân sách trần tháng"}
        </span>
        <span className={"font-mono text-headline-sm text-on-surface tabular-nums"}>
          {"72%"}
        </span>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Cảnh báo tự động ở 85%"}
        </span>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Tỷ lệ tiết kiệm Context Cache"}
        </span>
        <span className={"font-mono text-headline-sm text-primary tabular-nums"}>
          {"1,45tr₫"}
        </span>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"31% lượt gọi dùng cache"}
        </span>
      </article>
    </section>
    <section className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-4"}>
      <div className={"flex items-center justify-between"}>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Chi phí theo mô hình & Ngưỡng cảnh báo"}
        </h2>
        <span className={"font-mono text-label-sm text-on-surface-muted"}>
          {"Billing ID: gcp-proj-****881"}
        </span>
      </div>
      <div className={"grid grid-cols-1 md:grid-cols-3 gap-gutter-md"}>
        <div className={"p-4 rounded-lg bg-background border border-border flex flex-col gap-1"}>
          <span className={"font-mono text-label-md text-on-surface"}>
            {"gemini-2.5-pro"}
          </span>
          <span className={"font-mono text-headline-sm text-on-surface tabular-nums"}>
            {"5,10tr₫"}
          </span>
          <span className={"font-label text-label-sm text-on-surface-muted"}>
            {"70.8% tổng chi phí AI"}
          </span>
        </div>
        <div className={"p-4 rounded-lg bg-background border border-border flex flex-col gap-1"}>
          <span className={"font-mono text-label-md text-on-surface"}>
            {"gemini-2.5-flash"}
          </span>
          <span className={"font-mono text-headline-sm text-on-surface tabular-nums"}>
            {"1,85tr₫"}
          </span>
          <span className={"font-label text-label-sm text-on-surface-muted"}>
            {"25.7% tổng chi phí AI"}
          </span>
        </div>
        <div className={"p-4 rounded-lg bg-background border border-border flex flex-col gap-1"}>
          <span className={"font-mono text-label-md text-on-surface"}>
            {"gemini-2.5-flash-lite"}
          </span>
          <span className={"font-mono text-headline-sm text-on-surface tabular-nums"}>
            {"0,25tr₫"}
          </span>
          <span className={"font-label text-label-sm text-on-surface-muted"}>
            {"3.5% tổng chi phí AI"}
          </span>
        </div>
      </div>
    </section>
  </main>
</div>

    </div>
  );
}
