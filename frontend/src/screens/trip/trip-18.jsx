
export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"trip-18"}>



<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl max-w-[1120px] w-full mx-auto flex flex-col gap-gutter-lg"}>
    <section className={"grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg"}>
      <div className={"lg:col-span-7 flex flex-col gap-gutter-md"}>
        <h1 className={"font-headline text-headline-sm text-on-surface"}>
          {"Ghi chú chung của nhóm"}
        </h1>
        <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-2"}>
          <div className={"flex items-center justify-between"}>
            <h2 className={"font-title text-title-md text-on-surface"}>
              {"Kinh nghiệm đi Đồi chè Cầu Đất sáng sớm"}
            </h2>
            <span className={"font-label text-label-md text-on-surface-muted"}>
              {"Minh Anh • 10/12"}
            </span>
          </div>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Đường đèo sáng sớm có sương dày, nên xuất phát lúc 05:15 bằng xe máy số hoặc taxi nhóm. Mang theo áo gió và găng tay."}
          </p>
        </article>
        <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-2"}>
          <div className={"flex items-center justify-between"}>
            <h2 className={"font-title text-title-md text-on-surface"}>
              {"Mã khóa cổng & Wi-Fi LengKeng Homestay"}
            </h2>
            <span className={"font-label text-label-md text-on-surface-muted"}>
              {"Thảo Vy • 11/12"}
            </span>
          </div>
          <p className={"font-body text-body-md text-on-surface-muted font-mono"}>
            {"Cổng: #2026* • Wi-Fi: LengKeng_5G (Pass: dalatmuathu)"}
          </p>
        </article>
      </div>
      <div className={"lg:col-span-5 bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md h-fit"}>
        <div className={"flex items-center gap-2"}>
          <span className={"w-9 h-9 rounded-lg bg-error-container text-on-error-container flex items-center justify-center"}>
            <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
              {"emergency"}
            </span>
          </span>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            {"Thông tin khẩn cấp tại Đà Lạt"}
          </h2>
        </div>
        <div className={"divide-y divide-border font-body text-body-md"}>
          <div className={"py-2.5 flex items-center justify-between"}>
            <span className={"text-on-surface"}>
              {"Cấp cứu y tế / Công an / PCCC"}
            </span>
            <span className={"font-mono text-mono-md text-error tabular-nums"}>
              {"115 / 113 / 114"}
            </span>
          </div>
          <div className={"py-2.5 flex items-center justify-between"}>
            <span className={"text-on-surface"}>
              {"Bệnh viện Đa khoa Lâm Đồng"}
            </span>
            <span className={"font-mono text-mono-md text-on-surface tabular-nums"}>
              {"0263 3822 154"}
            </span>
          </div>
          <div className={"py-2.5 flex items-center justify-between"}>
            <span className={"text-on-surface"}>
              {"Chủ nhà LengKeng Homestay"}
            </span>
            <span className={"font-mono text-mono-md text-primary tabular-nums"}>
              {"0908 412 889"}
            </span>
          </div>
          <div className={"py-2.5 flex items-center justify-between"}>
            <span className={"text-on-surface"}>
              {"Cứu hộ xe máy Đà Lạt 24/7"}
            </span>
            <span className={"font-mono text-mono-md text-primary tabular-nums"}>
              {"0919 773 210"}
            </span>
          </div>
        </div>
      </div>
    </section>
  </main>
</div>

    </div>
  );
}
