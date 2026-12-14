import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"fin-02"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl max-w-[1160px] w-full mx-auto flex flex-col gap-gutter-lg"}>
    <nav aria-label={"Điều hướng tài chính"} className={"flex items-center gap-1 overflow-x-auto border-b border-border pb-1"}>
      <Link href={"/budget"} className={"px-3 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Tổng quan"}
      </Link>
      <Link href={"/screens/fin-02"} aria-current={"page"} className={"px-3 py-2 rounded-md bg-secondary text-on-secondary font-label text-label-md shrink-0"}>
        {"Phân bổ danh mục"}
      </Link>
      <Link href={"/screens/fin-03"} className={"px-3 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Danh sách chi tiêu"}
      </Link>
      <Link href={"/split"} className={"px-3 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Chia tiền nhóm"}
      </Link>
      <Link href={"/screens/fin-07"} className={"px-3 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Số dư thành viên"}
      </Link>
      <Link href={"/screens/fin-08"} className={"px-3 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Gợi ý tất toán"}
      </Link>
      <Link href={"/screens/fin-09"} className={"px-3 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Lịch sử tất toán"}
      </Link>
      <Link href={"/screens/fin-10"} className={"px-3 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Báo cáo"}
      </Link>
    </nav>
    <div className={"p-gutter-md rounded-xl bg-warning-container border border-warning flex items-start justify-between gap-3"}>
      <div className={"flex items-start gap-3"}>
        <span className={"material-symbols-outlined text-[20px] text-on-warning-container shrink-0 mt-0.5"} aria-hidden={"true"}>
          {"warning"}
        </span>
        <div>
          <p className={"font-label text-label-lg text-on-warning-container"}>
            {"Cảnh báo vượt hạn mức danh mục Ăn uống (+12%)"}
          </p>
          <p className={"font-body text-body-md text-on-warning-container"}>
            {"Đã chi 4.480.000₫ / 4.000.000₫ dự kiến. Bạn có thể điều chỉnh từ mục Dự phòng sang để cân bằng tổng ngân sách."}
          </p>
        </div>
      </div>
      <button type={"button"} className={"px-3 py-1.5 rounded-md bg-surface text-on-surface border border-border font-label text-label-md shrink-0"} data-demo-action={"placeholder"}>
        {"Cân bằng"}
      </button>
    </div>
    <div className={"grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start"}>
      <section className={"lg:col-span-5 bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
        <div className={"flex items-center justify-between"}>
          <h1 className={"font-title text-title-lg text-on-surface"}>
            {"Cơ cấu ngân sách"}
          </h1>
          <span className={"font-mono text-mono-md text-on-surface tabular-nums"}>
            {"18.000.000₫"}
          </span>
        </div>
        <div className={"flex items-center justify-center py-4"}>
          <div className={"relative w-52 h-52 rounded-full flex items-center justify-center"} style={{"background": "conic-gradient(#087F73 0% 30%, #F59E0B 30% 52%, #16A34A 52% 70%, #0EA5E9 70% 82%, #8B5CF6 82% 89%, #EC4899 89% 94%, #64748B 94% 97%, #CBD5E1 97% 100%)"}}>
            <div className={"w-32 h-32 rounded-full bg-surface flex flex-col items-center justify-center text-center px-2"}>
              <span className={"font-label text-label-sm text-on-surface-muted"}>
                {"Đã chi thực tế"}
              </span>
              <span className={"font-mono text-title-lg text-on-surface tabular-nums"}>
                {"13.420.000₫"}
              </span>
              <span className={"font-label text-label-sm text-primary tabular-nums"}>
                {"74,5% ngân sách"}
              </span>
            </div>
          </div>
        </div>
        <div className={"grid grid-cols-2 gap-2 pt-2 border-t border-border font-body text-body-md"}>
          <div className={"flex items-center gap-2"}>
            <span className={"w-3 h-3 rounded-full bg-primary shrink-0"}></span>
            <span className={"text-on-surface"}>
              {"Chỗ ở (30%)"}
            </span>
          </div>
          <div className={"flex items-center gap-2"}>
            <span className={"w-3 h-3 rounded-full bg-accent shrink-0"}></span>
            <span className={"text-on-surface"}>
              {"Ăn uống (22%)"}
            </span>
          </div>
          <div className={"flex items-center gap-2"}>
            <span className={"w-3 h-3 rounded-full bg-success shrink-0"}></span>
            <span className={"text-on-surface"}>
              {"Di chuyển (18%)"}
            </span>
          </div>
          <div className={"flex items-center gap-2"}>
            <span className={"w-3 h-3 rounded-full shrink-0"} style={{"background": "#0EA5E9"}}></span>
            <span className={"text-on-surface"}>
              {"Tham quan (12%)"}
            </span>
          </div>
        </div>
      </section>
      <section className={"lg:col-span-7 bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
        <div className={"flex items-center justify-between pb-2 border-b border-border"}>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            {"8 danh mục chi tiêu"}
          </h2>
          <span className={"font-label text-label-md text-on-surface-muted"}>
            {"Hạn mức & Thực chi"}
          </span>
        </div>
        <div className={"flex flex-col gap-4"}>
          <div className={"flex flex-col gap-1.5"}>
            <div className={"flex items-center justify-between"}>
              <span className={"font-label text-label-lg text-on-surface"}>
                {"1. Chỗ ở"}
              </span>
              <span className={"font-mono text-mono-md text-on-surface tabular-nums"}>
                {"3.600.000₫ / 5.400.000₫"}
              </span>
            </div>
            <div className={"h-2.5 rounded-full bg-background overflow-hidden"}>
              <div className={"h-full bg-primary rounded-full"} style={{"width": "67%"}}></div>
            </div>
          </div>
          <div className={"flex flex-col gap-1.5"}>
            <div className={"flex items-center justify-between"}>
              <span className={"font-label text-label-lg text-error"}>
                {"2. Ăn uống (Vượt 12%)"}
              </span>
              <span className={"font-mono text-mono-md text-error tabular-nums"}>
                {"4.480.000₫ / 4.000.000₫"}
              </span>
            </div>
            <div className={"h-2.5 rounded-full bg-error-container overflow-hidden"}>
              <div className={"h-full bg-error rounded-full"} style={{"width": "100%"}}></div>
            </div>
          </div>
          <div className={"flex flex-col gap-1.5"}>
            <div className={"flex items-center justify-between"}>
              <span className={"font-label text-label-lg text-on-surface"}>
                {"3. Di chuyển"}
              </span>
              <span className={"font-mono text-mono-md text-on-surface tabular-nums"}>
                {"2.600.000₫ / 3.200.000₫"}
              </span>
            </div>
            <div className={"h-2.5 rounded-full bg-background overflow-hidden"}>
              <div className={"h-full bg-primary rounded-full"} style={{"width": "81%"}}></div>
            </div>
          </div>
          <div className={"flex flex-col gap-1.5"}>
            <div className={"flex items-center justify-between"}>
              <span className={"font-label text-label-lg text-on-surface"}>
                {"4. Tham quan"}
              </span>
              <span className={"font-mono text-mono-md text-on-surface tabular-nums"}>
                {"1.440.000₫ / 2.200.000₫"}
              </span>
            </div>
            <div className={"h-2.5 rounded-full bg-background overflow-hidden"}>
              <div className={"h-full bg-primary rounded-full"} style={{"width": "65%"}}></div>
            </div>
          </div>
          <div className={"flex flex-col gap-1.5"}>
            <div className={"flex items-center justify-between"}>
              <span className={"font-label text-label-lg text-on-surface"}>
                {"5. Mua sắm"}
              </span>
              <span className={"font-mono text-mono-md text-on-surface tabular-nums"}>
                {"650.000₫ / 1.200.000₫"}
              </span>
            </div>
            <div className={"h-2.5 rounded-full bg-background overflow-hidden"}>
              <div className={"h-full bg-primary rounded-full"} style={{"width": "54%"}}></div>
            </div>
          </div>
          <div className={"flex flex-col gap-1.5"}>
            <div className={"flex items-center justify-between"}>
              <span className={"font-label text-label-lg text-on-surface"}>
                {"6. Giải trí"}
              </span>
              <span className={"font-mono text-mono-md text-on-surface tabular-nums"}>
                {"450.000₫ / 900.000₫"}
              </span>
            </div>
            <div className={"h-2.5 rounded-full bg-background overflow-hidden"}>
              <div className={"h-full bg-primary rounded-full"} style={{"width": "50%"}}></div>
            </div>
          </div>
          <div className={"flex flex-col gap-1.5"}>
            <div className={"flex items-center justify-between"}>
              <span className={"font-label text-label-lg text-on-surface"}>
                {"7. Chi phí khác"}
              </span>
              <span className={"font-mono text-mono-md text-on-surface tabular-nums"}>
                {"200.000₫ / 500.000₫"}
              </span>
            </div>
            <div className={"h-2.5 rounded-full bg-background overflow-hidden"}>
              <div className={"h-full bg-primary rounded-full"} style={{"width": "40%"}}></div>
            </div>
          </div>
          <div className={"flex flex-col gap-1.5"}>
            <div className={"flex items-center justify-between"}>
              <span className={"font-label text-label-lg text-on-surface"}>
                {"8. Dự phòng"}
              </span>
              <span className={"font-mono text-mono-md text-on-surface tabular-nums"}>
                {"0₫ / 600.000₫"}
              </span>
            </div>
            <div className={"h-2.5 rounded-full bg-background overflow-hidden"}>
              <div className={"h-full bg-primary rounded-full"} style={{"width": "0%"}}></div>
            </div>
          </div>
        </div>
      </section>
    </div>
  </main>
</div>

    </div>
  );
}
