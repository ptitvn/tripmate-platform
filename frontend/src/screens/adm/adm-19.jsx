import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"adm-19"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1240px] w-full mx-auto"}>
    <div className={"flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3"}>
      <div className={"flex flex-wrap gap-2"}>
        <Link href={"/screens/adm-17"} className={"px-3.5 py-2 rounded-md bg-surface border border-border text-on-surface font-label text-label-md"}>
          {"Đơn hàng thanh toán"}
        </Link>
        <Link href={"/screens/adm-19"} className={"px-3.5 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"}>
          {"Phân tích doanh thu"}
        </Link>
      </div>
      <select aria-label={"Khoảng thời gian"} className={"rounded-md border border-border bg-surface px-3 py-1.5 text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
        <option>
          {"6 tháng gần nhất (T7 – T12/2026)"}
        </option>
        <option>
          {"30 ngày gần nhất"}
        </option>
        <option>
          {"Năm 2026"}
        </option>
      </select>
    </div>
    <section className={"grid grid-cols-2 lg:grid-cols-4 gap-gutter-md"}>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Doanh thu tháng (MRR)"}
        </span>
        <span className={"font-mono text-headline-sm text-primary tabular-nums"}>
          {"38,45tr₫"}
        </span>
        <span className={"font-label text-label-sm text-primary tabular-nums"}>
          {"+14.2% so với T11"}
        </span>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Chi phí vận hành & API"}
        </span>
        <span className={"font-mono text-headline-sm text-accent-text tabular-nums"}>
          {"11,80tr₫"}
        </span>
        <span className={"font-label text-label-sm text-on-surface-muted tabular-nums"}>
          {"AI: 7,20tr • Maps/Cloud: 4,60tr"}
        </span>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Lợi nhuận gộp ước tính"}
        </span>
        <span className={"font-mono text-headline-sm text-on-surface tabular-nums"}>
          {"26,65tr₫"}
        </span>
        <span className={"font-label text-label-sm text-primary tabular-nums"}>
          {"Biên gộp 69.3%"}
        </span>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Tỷ lệ gia hạn Premium"}
        </span>
        <span className={"font-mono text-headline-sm text-on-surface tabular-nums"}>
          {"84.6%"}
        </span>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Churn tháng: 4.1%"}
        </span>
      </article>
    </section>
    <section className={"grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg"}>
      <article className={"lg:col-span-8 bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
        <div className={"flex flex-wrap items-center justify-between gap-2"}>
          <div>
            <h2 className={"font-title text-title-lg text-on-surface"}>
              {"So sánh Doanh thu vs Chi phí vận hành"}
            </h2>
            <p className={"font-body text-body-md text-on-surface-muted"}>
              {"Đơn vị: triệu đồng (Dữ liệu mô phỏng)."}
            </p>
          </div>
          <div className={"flex items-center gap-4 font-label text-label-sm"}>
            <span className={"flex items-center gap-1.5"}>
              <span className={"w-3 h-3 rounded-sm bg-primary inline-block"}></span>
              {"Doanh thu"}
            </span>
            <span className={"flex items-center gap-1.5"}>
              <span className={"w-3 h-3 rounded-sm bg-accent inline-block"}></span>
              {"Chi phí API & Hạ tầng"}
            </span>
          </div>
        </div>
        <div className={"flex flex-col gap-2 pt-2"}>
          <div className={"grid grid-cols-6 gap-3 items-end min-h-[168px] border-b border-border pb-1"}>
            <div className={"flex justify-center items-end gap-1"}>
              <div className={"w-4 bg-primary/70 rounded-t h-20"}></div>
              <div className={"w-4 bg-accent rounded-t h-7"}></div>
            </div>
            <div className={"flex justify-center items-end gap-1"}>
              <div className={"w-4 bg-primary/75 rounded-t h-24"}></div>
              <div className={"w-4 bg-accent rounded-t h-8"}></div>
            </div>
            <div className={"flex justify-center items-end gap-1"}>
              <div className={"w-4 bg-primary/80 rounded-t h-28"}></div>
              <div className={"w-4 bg-accent rounded-t h-9"}></div>
            </div>
            <div className={"flex justify-center items-end gap-1"}>
              <div className={"w-4 bg-primary/85 rounded-t h-32"}></div>
              <div className={"w-4 bg-accent rounded-t h-10"}></div>
            </div>
            <div className={"flex justify-center items-end gap-1"}>
              <div className={"w-4 bg-primary/90 rounded-t h-36"}></div>
              <div className={"w-4 bg-accent rounded-t h-11"}></div>
            </div>
            <div className={"flex justify-center items-end gap-1"}>
              <div className={"w-4 bg-primary rounded-t h-40"}></div>
              <div className={"w-4 bg-accent rounded-t h-12"}></div>
            </div>
          </div>
          <div className={"grid grid-cols-6 gap-3 text-center"}>
            <span className={"font-mono text-label-sm text-on-surface-muted"}>
              {"T7"}
            </span>
            <span className={"font-mono text-label-sm text-on-surface-muted"}>
              {"T8"}
            </span>
            <span className={"font-mono text-label-sm text-on-surface-muted"}>
              {"T9"}
            </span>
            <span className={"font-mono text-label-sm text-on-surface-muted"}>
              {"T10"}
            </span>
            <span className={"font-mono text-label-sm text-on-surface-muted"}>
              {"T11"}
            </span>
            <span className={"font-mono text-label-sm text-primary"}>
              {"T12"}
            </span>
          </div>
        </div>
      </article>
      <article className={"lg:col-span-4 bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-4"}>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Cơ cấu nguồn thu T12"}
        </h2>
        <div className={"flex flex-col gap-3"}>
          <div className={"flex flex-col gap-1"}>
            <div className={"flex justify-between font-label text-label-md"}>
              <span>
                {"Gói Premium (59k/tháng)"}
              </span>
              <span className={"font-mono tabular-nums"}>
                {"25,25tr₫ (65.7%)"}
              </span>
            </div>
            <div className={"h-2 rounded-full bg-background overflow-hidden"}>
              <div className={"h-full bg-primary w-[66%]"}></div>
            </div>
          </div>
          <div className={"flex flex-col gap-1"}>
            <div className={"flex justify-between font-label text-label-md"}>
              <span>
                {"Trip Pass (29k/chuyến)"}
              </span>
              <span className={"font-mono tabular-nums"}>
                {"6,21tr₫ (16.1%)"}
              </span>
            </div>
            <div className={"h-2 rounded-full bg-background overflow-hidden"}>
              <div className={"h-full bg-primary/70 w-[16%]"}></div>
            </div>
          </div>
          <div className={"flex flex-col gap-1"}>
            <div className={"flex justify-between font-label text-label-md"}>
              <span>
                {"Gói AI Credits bổ sung"}
              </span>
              <span className={"font-mono tabular-nums"}>
                {"4,19tr₫ (10.9%)"}
              </span>
            </div>
            <div className={"h-2 rounded-full bg-background overflow-hidden"}>
              <div className={"h-full bg-accent w-[11%]"}></div>
            </div>
          </div>
          <div className={"flex flex-col gap-1"}>
            <div className={"flex justify-between font-label text-label-md"}>
              <span>
                {"Hoa hồng đặt phòng (Ước tính)"}
              </span>
              <span className={"font-mono tabular-nums"}>
                {"2,80tr₫ (7.3%)"}
              </span>
            </div>
            <div className={"h-2 rounded-full bg-background overflow-hidden"}>
              <div className={"h-full bg-on-surface-muted w-[7%]"}></div>
            </div>
          </div>
        </div>
      </article>
    </section>
  </main>
</div>

    </div>
  );
}
