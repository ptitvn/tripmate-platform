import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"ai-p08"}>



<main className={"flex-1 max-w-[1120px] w-full mx-auto p-6 lg:p-10 flex flex-col gap-6"}>
  <div>
    <h1 className={"font-headline text-headline-md text-on-surface"}>
      {"Địa điểm nhất định phải ghé hoặc muốn tránh"}
    </h1>
    <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
      {"Ghim các điểm bạn đã chấm sẵn để AI xếp vào khung giờ đẹp nhất, đồng thời loại bỏ các địa điểm không phù hợp."}
    </p>
  </div>
  <div className={"grid grid-cols-1 lg:grid-cols-2 gap-6"}>
    <section className={"bg-surface border border-border rounded-xl p-5 flex flex-col gap-4"}>
      <div className={"flex items-center justify-between"}>
        <div className={"flex items-center gap-2"}>
          <span className={"material-symbols-outlined text-primary text-[22px]"} aria-hidden={"true"}>
            {"push_pin"}
          </span>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            {"Nhất định phải ghé (Must-visit)"}
          </h2>
        </div>
        <span className={"font-mono text-label-sm text-primary tabular-nums"}>
          {"Đã ghim 3"}
        </span>
      </div>
      <div className={"flex gap-2"}>
        <input type={"text"} aria-label={"Tìm địa điểm muốn ghé"} placeholder={"Tìm địa điểm tại Đà Lạt..."} className={"flex-1 rounded-lg border border-border bg-background px-3.5 py-2 font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"} />
        <button type={"button"} className={"px-4 py-2 rounded-md bg-secondary text-on-secondary font-label text-label-md shrink-0"} data-demo-action={"placeholder"}>
          {"+ Ghim"}
        </button>
      </div>
      <div className={"flex flex-col gap-2.5"}>
        <div className={"p-3 rounded-lg bg-surface border-2 border-primary flex items-center justify-between gap-3"}>
          <div>
            <p className={"font-title text-title-md text-on-primary-container"}>
              {"Đồi chè Cầu Đất Farm"}
            </p>
            <p className={"font-body text-body-md text-on-primary-container"}>
              {"Ưu tiên buổi sáng sớm 06:00 – 08:30"}
            </p>
          </div>
          <button type={"button"} aria-label={"Bỏ ghim Đồi chè Cầu Đất"} className={"text-on-surface-muted hover:text-error"} data-demo-action={"placeholder"}>
            <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
              {"close"}
            </span>
          </button>
        </div>
        <div className={"p-3 rounded-lg bg-surface border-2 border-primary flex items-center justify-between gap-3"}>
          <div>
            <p className={"font-title text-title-md text-on-primary-container"}>
              {"Tiệm Cà Phê Túi Mơ To"}
            </p>
            <p className={"font-body text-body-md text-on-primary-container"}>
              {"Khung giờ hoàng hôn 16:00 – 17:30"}
            </p>
          </div>
          <button type={"button"} aria-label={"Bỏ ghim Túi Mơ To"} className={"text-on-surface-muted hover:text-error"} data-demo-action={"placeholder"}>
            <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
              {"close"}
            </span>
          </button>
        </div>
        <div className={"p-3 rounded-lg bg-surface border-2 border-primary flex items-center justify-between gap-3"}>
          <div>
            <p className={"font-title text-title-md text-on-primary-container"}>
              {"Hồ Tuyền Lâm"}
            </p>
            <p className={"font-body text-body-md text-on-primary-container"}>
              {"Chèo SUP hoặc dạo ven hồ"}
            </p>
          </div>
          <button type={"button"} aria-label={"Bỏ ghim Hồ Tuyền Lâm"} className={"text-on-surface-muted hover:text-error"} data-demo-action={"placeholder"}>
            <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
              {"close"}
            </span>
          </button>
        </div>
      </div>
    </section>
    <section className={"bg-surface border border-border rounded-xl p-5 flex flex-col gap-4"}>
      <div className={"flex items-center justify-between"}>
        <div className={"flex items-center gap-2"}>
          <span className={"material-symbols-outlined text-error text-[22px]"} aria-hidden={"true"}>
            {"block"}
          </span>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            {"Điểm & hoạt động muốn tránh"}
          </h2>
        </div>
        <span className={"font-mono text-label-sm text-on-surface-muted tabular-nums"}>
          {"Đã chọn 2"}
        </span>
      </div>
      <div className={"flex gap-2"}>
        <input type={"text"} aria-label={"Thêm địa điểm muốn tránh"} placeholder={"Nhập địa điểm hoặc loại hình muốn tránh..."} className={"flex-1 rounded-lg border border-border bg-background px-3.5 py-2 font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"} />
        <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-background font-label text-label-md shrink-0"} data-demo-action={"placeholder"}>
          {"+ Loại trừ"}
        </button>
      </div>
      <div className={"flex flex-wrap gap-2"}>
        <span className={"inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-error-container text-on-error-container font-label text-label-md"}>
          <span>
            {"Điểm du lịch quá đông đúc"}
          </span>
          <button type={"button"} aria-label={"Xóa"} data-demo-action={"placeholder"}>
            <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
              {"close"}
            </span>
          </button>
        </span>
        <span className={"inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-error-container text-on-error-container font-label text-label-md"}>
          <span>
            {"Leo núi dốc gắt buổi trưa"}
          </span>
          <button type={"button"} aria-label={"Xóa"} data-demo-action={"placeholder"}>
            <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
              {"close"}
            </span>
          </button>
        </span>
      </div>
      <div className={"p-4 rounded-xl bg-background border border-border mt-auto flex items-start gap-2.5"}>
        <span className={"material-symbols-outlined text-primary text-[20px] shrink-0 mt-0.5"} aria-hidden={"true"}>
          {"tips_and_updates"}
        </span>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Bạn có thể bỏ trống mục này nếu muốn AI tự do đề xuất các điểm mới mẻ nhất theo phong cách đã chọn."}
        </p>
      </div>
    </section>
  </div>
  <div className={"flex items-center justify-between pt-2"}>
    <Link href={"/screens/ai-p07"} className={"px-5 py-2.5 rounded-md border border-border bg-surface font-label text-label-lg"}>
      {"Quay lại"}
    </Link>
    <Link href={"/screens/ai-p09"} className={"px-6 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
      {"Tiếp tục: Tóm tắt hồ sơ (Bước 8/8) →"}
    </Link>
  </div>
</main>

    </div>
  );
}
