import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"ai-p07"}>



<main className={"flex-1 max-w-[1120px] w-full mx-auto p-6 lg:p-10 flex flex-col gap-6"}>
  <div>
    <h1 className={"font-headline text-headline-md text-on-surface"}>
      {"Khẩu vị & thói quen ăn uống của nhóm bạn"}
    </h1>
    <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
      {"Giúp AI gợi ý đúng quán địa phương, khung giờ ăn hợp lý và tránh món kiêng kỵ cho từng thành viên."}
    </p>
  </div>
  <div className={"grid grid-cols-1 lg:grid-cols-2 gap-6"}>
    <section className={"bg-surface border border-border rounded-xl p-5 flex flex-col gap-4"}>
      <h2 className={"font-title text-title-lg text-on-surface"}>
        {"Phong cách ẩm thực yêu thích"}
      </h2>
      <div className={"grid grid-cols-2 gap-3"}>
        <button type={"button"} className={"p-3.5 rounded-xl bg-primary-container border-2 border-primary text-left flex items-center justify-between gap-2"} data-choice={"multi"} aria-pressed={"true"}>
          <span className={"font-title text-title-md text-on-primary-container"}>
            {"Đặc sản địa phương"}
          </span>
          <span className={"material-symbols-outlined text-primary text-[18px]"} aria-hidden={"true"}>
            {"check_circle"}
          </span>
        </button>
        <button type={"button"} className={"p-3.5 rounded-xl bg-primary-container border-2 border-primary text-left flex items-center justify-between gap-2"} data-choice={"multi"} aria-pressed={"true"}>
          <span className={"font-title text-title-md text-on-primary-container"}>
            {"Ẩm thực đường phố"}
          </span>
          <span className={"material-symbols-outlined text-primary text-[18px]"} aria-hidden={"true"}>
            {"check_circle"}
          </span>
        </button>
        <button type={"button"} className={"p-3.5 rounded-xl bg-primary-container border-2 border-primary text-left flex items-center justify-between gap-2"} data-choice={"multi"} aria-pressed={"true"}>
          <span className={"font-title text-title-md text-on-primary-container"}>
            {"Quán cà phê view đẹp"}
          </span>
          <span className={"material-symbols-outlined text-primary text-[18px]"} aria-hidden={"true"}>
            {"check_circle"}
          </span>
        </button>
        <button type={"button"} className={"p-3.5 rounded-xl bg-surface border border-border hover:border-primary text-left font-title text-title-md text-on-surface"} data-choice={"multi"} aria-pressed={"true"}>
          {"Lẩu & Nướng buổi tối"}
        </button>
        <button type={"button"} className={"p-3.5 rounded-xl bg-surface border border-border hover:border-primary text-left font-title text-title-md text-on-surface"} data-choice={"multi"} aria-pressed={"true"}>
          {"Nhà hàng gia đình"}
        </button>
        <button type={"button"} className={"p-3.5 rounded-xl bg-surface border border-border hover:border-primary text-left font-title text-title-md text-on-surface"} data-choice={"multi"} aria-pressed={"true"}>
          {"Fine dining / Chill bar"}
        </button>
      </div>
    </section>
    <section className={"bg-surface border border-border rounded-xl p-5 flex flex-col gap-4"}>
      <h2 className={"font-title text-title-lg text-on-surface"}>
        {"Mức chi tiêu ăn uống ước tính / bữa"}
      </h2>
      <div className={"grid grid-cols-1 sm:grid-cols-3 gap-3"}>
        <button type={"button"} className={"p-3.5 rounded-xl bg-surface border border-border hover:border-primary text-left flex flex-col gap-1"} data-choice={"multi"} aria-pressed={"true"}>
          <span className={"font-title text-title-md text-on-surface"}>
            {"Tiết kiệm"}
          </span>
          <span className={"font-mono text-label-md text-on-surface-muted tabular-nums"}>
            {"40k – 80k/người"}
          </span>
        </button>
        <button type={"button"} className={"p-3.5 rounded-xl bg-primary-container border-2 border-primary text-left flex flex-col gap-1"} data-choice={"multi"} aria-pressed={"true"}>
          <span className={"font-title text-title-md text-on-primary-container"}>
            {"Cân bằng"}
          </span>
          <span className={"font-mono text-label-md text-on-primary-container tabular-nums"}>
            {"80k – 200k/người"}
          </span>
        </button>
        <button type={"button"} className={"p-3.5 rounded-xl bg-surface border border-border hover:border-primary text-left flex flex-col gap-1"} data-choice={"multi"} aria-pressed={"true"}>
          <span className={"font-title text-title-md text-on-surface"}>
            {"Trải nghiệm cao"}
          </span>
          <span className={"font-mono text-label-md text-on-surface-muted tabular-nums"}>
            {"250k+/người"}
          </span>
        </button>
      </div>
      <div className={"pt-3 border-t border-border flex flex-col gap-2.5"}>
        <h3 className={"font-label text-label-lg text-on-surface"}>
          {"Lưu ý chế độ ăn & dị ứng"}
        </h3>
        <div className={"flex flex-wrap gap-2"}>
          <button type={"button"} className={"px-3.5 py-1.5 rounded-full bg-primary-container border border-primary text-on-primary-container font-label text-label-md"} data-choice={"multi"} aria-pressed={"true"}>
            {"Không ăn cay quá"}
          </button>
          <button type={"button"} className={"px-3.5 py-1.5 rounded-full bg-background border border-border text-on-surface font-label text-label-md"} data-choice={"multi"} aria-pressed={"false"}>
            {"Có người ăn chay"}
          </button>
          <button type={"button"} className={"px-3.5 py-1.5 rounded-full bg-background border border-border text-on-surface font-label text-label-md"} data-choice={"multi"} aria-pressed={"false"}>
            {"Dị ứng hải sản"}
          </button>
          <button type={"button"} className={"px-3.5 py-1.5 rounded-full bg-background border border-border text-on-surface font-label text-label-md"} data-choice={"multi"} aria-pressed={"false"}>
            {"Tránh đồ uống có cồn"}
          </button>
        </div>
        <input type={"text"} aria-label={"Ghi chú món ăn yêu thích hoặc kiêng kỵ"} placeholder={"Ví dụ: Muốn thử bánh ướt lòng gà, lẩu gà lá é, tránh quán quá đông..."} className={"mt-1 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"} />
      </div>
    </section>
  </div>
  <div className={"flex items-center justify-between pt-2"}>
    <Link href={"/screens/ai-p06"} className={"px-5 py-2.5 rounded-md border border-border bg-surface font-label text-label-lg"}>
      {"Quay lại"}
    </Link>
    <Link href={"/screens/ai-p08"} className={"px-6 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
      {"Tiếp tục: Điểm nhất định ghé →"}
    </Link>
  </div>
</main>

    </div>
  );
}
