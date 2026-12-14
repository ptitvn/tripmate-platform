import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"ai-p05"}>



<main className={"flex-1 max-w-[1200px] w-full mx-auto p-6 lg:p-10 flex flex-col gap-6"}>
  <div>
    <h1 className={"font-headline text-headline-md text-on-surface"}>
      {"Bạn quan tâm đến những trải nghiệm nào?"}
    </h1>
    <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
      {"Chọn nhiều hạng mục bên dưới và đánh dấu ưu tiên hàng đầu để AI phân bổ thời lượng hợp lý."}
    </p>
  </div>
  <div className={"grid grid-cols-2 sm:grid-cols-4 gap-3.5"}>
    <button type={"button"} className={"p-3.5 rounded-xl bg-primary-container border-2 border-primary text-left flex items-center justify-between gap-2"} data-choice={"multi"} aria-pressed={"true"}>
      <span className={"flex items-center gap-2.5 font-title text-title-md text-on-primary-container"}>
        <span className={"material-symbols-outlined text-primary text-[20px]"} aria-hidden={"true"}>
          {"forest"}
        </span>
        {"Thiên nhiên"}
      </span>
      <span className={"px-2 py-0.5 rounded-full bg-surface text-primary font-label text-label-sm"}>
        {"Ưu tiên 1"}
      </span>
    </button>
    <button type={"button"} className={"p-3.5 rounded-xl bg-surface border border-border hover:border-primary text-left flex items-center gap-2.5 font-title text-title-md"} data-choice={"multi"} aria-pressed={"true"}>
      <span className={"material-symbols-outlined text-primary text-[20px]"} aria-hidden={"true"}>
        {"beach_access"}
      </span>
      {"Biển và đảo"}
    </button>
    <button type={"button"} className={"p-3.5 rounded-xl bg-primary-container border-2 border-primary text-left flex items-center justify-between gap-2"} data-choice={"multi"} aria-pressed={"true"}>
      <span className={"flex items-center gap-2.5 font-title text-title-md text-on-primary-container"}>
        <span className={"material-symbols-outlined text-primary text-[20px]"} aria-hidden={"true"}>
          {"landscape"}
        </span>
        {"Núi rừng"}
      </span>
      <span className={"material-symbols-outlined text-primary text-[18px]"} aria-hidden={"true"}>
        {"check_circle"}
      </span>
    </button>
    <button type={"button"} className={"p-3.5 rounded-xl bg-primary-container border-2 border-primary text-left flex items-center justify-between gap-2"} data-choice={"multi"} aria-pressed={"true"}>
      <span className={"flex items-center gap-2.5 font-title text-title-md text-on-primary-container"}>
        <span className={"material-symbols-outlined text-primary text-[20px]"} aria-hidden={"true"}>
          {"restaurant"}
        </span>
        {"Ẩm thực địa phương"}
      </span>
      <span className={"px-2 py-0.5 rounded-full bg-surface text-primary font-label text-label-sm"}>
        {"Ưu tiên 2"}
      </span>
    </button>
    <button type={"button"} className={"p-3.5 rounded-xl bg-primary-container border-2 border-primary text-left flex items-center justify-between gap-2"} data-choice={"multi"} aria-pressed={"true"}>
      <span className={"flex items-center gap-2.5 font-title text-title-md text-on-primary-container"}>
        <span className={"material-symbols-outlined text-primary text-[20px]"} aria-hidden={"true"}>
          {"local_cafe"}
        </span>
        {"Cafe và nghỉ dưỡng"}
      </span>
      <span className={"material-symbols-outlined text-primary text-[18px]"} aria-hidden={"true"}>
        {"check_circle"}
      </span>
    </button>
    <button type={"button"} className={"p-3.5 rounded-xl bg-primary-container border-2 border-primary text-left flex items-center justify-between gap-2"} data-choice={"multi"} aria-pressed={"true"}>
      <span className={"flex items-center gap-2.5 font-title text-title-md text-on-primary-container"}>
        <span className={"material-symbols-outlined text-primary text-[20px]"} aria-hidden={"true"}>
          {"photo_camera"}
        </span>
        {"Check-in, chụp ảnh"}
      </span>
      <span className={"material-symbols-outlined text-primary text-[18px]"} aria-hidden={"true"}>
        {"check_circle"}
      </span>
    </button>
    <button type={"button"} className={"p-3.5 rounded-xl bg-surface border border-border hover:border-primary text-left flex items-center gap-2.5 font-title text-title-md"} data-choice={"multi"} aria-pressed={"true"}>
      <span className={"material-symbols-outlined text-primary text-[20px]"} aria-hidden={"true"}>
        {"shopping_bag"}
      </span>
      {"Mua sắm"}
    </button>
    <button type={"button"} className={"p-3.5 rounded-xl bg-surface border border-border hover:border-primary text-left flex items-center gap-2.5 font-title text-title-md"} data-choice={"multi"} aria-pressed={"true"}>
      <span className={"material-symbols-outlined text-primary text-[20px]"} aria-hidden={"true"}>
        {"museum"}
      </span>
      {"Lịch sử và văn hóa"}
    </button>
    <button type={"button"} className={"p-3.5 rounded-xl bg-surface border border-border hover:border-primary text-left flex items-center gap-2.5 font-title text-title-md"} data-choice={"multi"} aria-pressed={"true"}>
      <span className={"material-symbols-outlined text-primary text-[20px]"} aria-hidden={"true"}>
        {"temple_buddhist"}
      </span>
      {"Du lịch tâm linh"}
    </button>
    <button type={"button"} className={"p-3.5 rounded-xl bg-surface border border-border hover:border-primary text-left flex items-center gap-2.5 font-title text-title-md"} data-choice={"multi"} aria-pressed={"true"}>
      <span className={"material-symbols-outlined text-primary text-[20px]"} aria-hidden={"true"}>
        {"camping"}
      </span>
      {"Camping"}
    </button>
    <button type={"button"} className={"p-3.5 rounded-xl bg-surface border border-border hover:border-primary text-left flex items-center gap-2.5 font-title text-title-md"} data-choice={"multi"} aria-pressed={"true"}>
      <span className={"material-symbols-outlined text-primary text-[20px]"} aria-hidden={"true"}>
        {"hiking"}
      </span>
      {"Trekking"}
    </button>
    <button type={"button"} className={"p-3.5 rounded-xl bg-surface border border-border hover:border-primary text-left flex items-center gap-2.5 font-title text-title-md"} data-choice={"multi"} aria-pressed={"true"}>
      <span className={"material-symbols-outlined text-primary text-[20px]"} aria-hidden={"true"}>
        {"paragliding"}
      </span>
      {"Hoạt động mạo hiểm"}
    </button>
    <button type={"button"} className={"p-3.5 rounded-xl bg-surface border border-border hover:border-primary text-left flex items-center gap-2.5 font-title text-title-md"} data-choice={"multi"} aria-pressed={"true"}>
      <span className={"material-symbols-outlined text-primary text-[20px]"} aria-hidden={"true"}>
        {"attractions"}
      </span>
      {"Công viên giải trí"}
    </button>
    <button type={"button"} className={"p-3.5 rounded-xl bg-surface border border-border hover:border-primary text-left flex items-center gap-2.5 font-title text-title-md"} data-choice={"multi"} aria-pressed={"true"}>
      <span className={"material-symbols-outlined text-primary text-[20px]"} aria-hidden={"true"}>
        {"nightlife"}
      </span>
      {"Vui chơi về đêm"}
    </button>
    <button type={"button"} className={"p-3.5 rounded-xl bg-surface border border-border hover:border-primary text-left flex items-center gap-2.5 font-title text-title-md"} data-choice={"multi"} aria-pressed={"true"}>
      <span className={"material-symbols-outlined text-primary text-[20px]"} aria-hidden={"true"}>
        {"celebration"}
      </span>
      {"Lễ hội và sự kiện"}
    </button>
    <button type={"button"} className={"p-3.5 rounded-xl bg-surface border border-border hover:border-primary text-left flex items-center gap-2.5 font-title text-title-md"} data-choice={"multi"} aria-pressed={"true"}>
      <span className={"material-symbols-outlined text-primary text-[20px]"} aria-hidden={"true"}>
        {"storefront"}
      </span>
      {"Cuộc sống địa phương"}
    </button>
  </div>
  <div className={"bg-surface border border-border rounded-xl p-4 flex flex-col sm:flex-row items-center gap-3"}>
    <label htmlFor={"ai-p05-custom-interest"} className={"font-label text-label-md shrink-0"}>
      {"Sở thích khác:"}
    </label>
    <input id={"ai-p05-custom-interest"} type={"text"} placeholder={"Ví dụ: Săn mây bình minh, vườn dâu tây, workshop làm gốm..."} className={"flex-1 w-full rounded-lg border border-border bg-background px-3.5 py-2 font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} />
    <button type={"button"} className={"px-4 py-2 rounded-md bg-secondary text-on-secondary font-label text-label-md shrink-0"} data-choice={"multi"} aria-pressed={"false"}>
      {"+ Thêm"}
    </button>
  </div>
  <div className={"flex items-center justify-between pt-2"}>
    <Link href={"/screens/ai-p04"} className={"px-5 py-2.5 rounded-md border border-border bg-surface font-label text-label-lg"}>
      {"Quay lại"}
    </Link>
    <Link href={"/screens/ai-p06"} className={"px-6 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
      {"Tiếp tục: Chỗ ở & Tiện nghi →"}
    </Link>
  </div>
</main>

    </div>
  );
}
