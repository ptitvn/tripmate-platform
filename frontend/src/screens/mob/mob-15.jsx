import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"mob-15"}>

<header className={"sticky top-0 z-20 h-14 bg-surface border-b border-border px-4 flex items-center justify-between"}>
  <Link href={"/screens/mob-13"} aria-label={"Quay lại"} className={"w-9 h-9 rounded-md border border-border flex items-center justify-center"}>
    <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
      {"arrow_back"}
    </span>
  </Link>
  <div className={"text-center"}>
    <h1 className={"font-title text-title-md"}>
      {"Hồ sơ AI Cá nhân hóa"}
    </h1>
    <p className={"font-label text-label-sm text-primary"}>
      {"Thu thập miễn phí · 0 credit"}
    </p>
  </div>
  <span className={"px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-mono text-label-sm tabular-nums"}>
    {"12 cr"}
  </span>
</header>

<main className={"flex-1 p-4 flex flex-col gap-4 pb-24"}>
  <section className={"bg-surface border border-border rounded-xl p-3.5 flex flex-col gap-2.5"}>
    <div className={"flex items-center justify-between"}>
      <span className={"font-title text-title-md"}>
        {"Đà Lạt 4N3Đ · 20/12 – 23/12"}
      </span>
      <span className={"font-mono text-label-sm text-primary tabular-nums"}>
        {"7 / 7 mục"}
      </span>
    </div>
    <div className={"w-full h-1.5 rounded-full bg-background overflow-hidden"}>
      <div className={"h-full bg-primary rounded-full"} style={{"width": "100%"}}></div>
    </div>
    <div className={"flex gap-1.5 overflow-x-auto pb-0.5"}>
      <span className={"px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm shrink-0"}>
        {"1. Đồng hành"}
      </span>
      <span className={"px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm shrink-0"}>
        {"2. Phong cách"}
      </span>
      <span className={"px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm shrink-0"}>
        {"3. Sở thích"}
      </span>
      <span className={"px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm shrink-0"}>
        {"4. Ngân sách"}
      </span>
      <span className={"px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm shrink-0"}>
        {"5. Chỗ ở"}
      </span>
      <span className={"px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm shrink-0"}>
        {"6. Ẩm thực"}
      </span>
      <span className={"px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm shrink-0"}>
        {"7. Ghim/Tránh"}
      </span>
    </div>
  </section>
  <section className={"bg-surface border border-border rounded-xl p-4 flex flex-col gap-2.5"}>
    <h2 className={"font-title text-title-md"}>
      {"1. Bạn đồng hành"}
    </h2>
    <div className={"grid grid-cols-2 gap-2"}>
      <button type={"button"} className={"py-2.5 px-3 rounded-lg border-2 border-primary bg-primary-container text-on-primary-container font-label text-label-md text-left"} data-choice={"multi"} aria-pressed={"true"}>
        {"Nhóm bạn (4 người)"}
      </button>
      <button type={"button"} className={"py-2.5 px-3 rounded-lg border border-border bg-background font-label text-label-md text-left"} data-choice={"multi"} aria-pressed={"false"}>
        {"Cặp đôi (2 người)"}
      </button>
      <button type={"button"} className={"py-2.5 px-3 rounded-lg border border-border bg-background font-label text-label-md text-left"} data-choice={"multi"} aria-pressed={"false"}>
        {"Gia đình có trẻ nhỏ"}
      </button>
      <button type={"button"} className={"py-2.5 px-3 rounded-lg border border-border bg-background font-label text-label-md text-left"} data-choice={"multi"} aria-pressed={"false"}>
        {"Đi một mình"}
      </button>
    </div>
  </section>
  <section className={"bg-surface border border-border rounded-xl p-4 flex flex-col gap-2.5"}>
    <h2 className={"font-title text-title-md"}>
      {"2. Phong cách & Nhịp độ trải nghiệm"}
    </h2>
    <div className={"grid grid-cols-3 gap-2"}>
      <button type={"button"} className={"py-2.5 px-2 rounded-lg border border-border bg-background font-label text-label-sm"} data-choice={"multi"} aria-pressed={"false"}>
        {"Chữa lành"}
      </button>
      <button type={"button"} className={"py-2.5 px-2 rounded-lg border-2 border-primary bg-primary-container text-on-primary-container font-label text-label-sm"} data-choice={"multi"} aria-pressed={"true"}>
        {"Cân bằng"}
      </button>
      <button type={"button"} className={"py-2.5 px-2 rounded-lg border border-border bg-background font-label text-label-sm"} data-choice={"multi"} aria-pressed={"false"}>
        {"Khám phá dày"}
      </button>
    </div>
  </section>
  <section className={"bg-surface border border-border rounded-xl p-4 flex flex-col gap-2.5"}>
    <h2 className={"font-title text-title-md"}>
      {"3. Sở thích ưu tiên"}
    </h2>
    <div className={"flex flex-wrap gap-2"}>
      <span className={"px-3 py-1.5 rounded-full bg-primary-container border border-primary text-on-primary-container font-label text-label-sm"}>
        {"Thiên nhiên & Săn mây"}
      </span>
      <span className={"px-3 py-1.5 rounded-full bg-primary-container border border-primary text-on-primary-container font-label text-label-sm"}>
        {"Cafe view đồi"}
      </span>
      <span className={"px-3 py-1.5 rounded-full bg-primary-container border border-primary text-on-primary-container font-label text-label-sm"}>
        {"Ẩm thực địa phương"}
      </span>
      <span className={"px-3 py-1.5 rounded-full bg-background border border-border font-label text-label-sm"}>
        {"Chụp ảnh check-in"}
      </span>
      <span className={"px-3 py-1.5 rounded-full bg-background border border-border font-label text-label-sm"}>
        {"Chợ đêm"}
      </span>
    </div>
  </section>
  <section className={"bg-surface border border-border rounded-xl p-4 flex flex-col gap-2.5"}>
    <div className={"flex items-center justify-between"}>
      <label htmlFor={"mob-15-mob-ai-budget"} className={"font-title text-title-md"}>
        {"4. Ngân sách ước tính / người"}
      </label>
      <span className={"font-mono text-mono-md text-primary tabular-nums"}>
        {"3.500.000₫"}
      </span>
    </div>
    <input id={"mob-15-mob-ai-budget"} type={"range"} min={"1500000"} max={"10000000"} step={"500000"} className={"w-full accent-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"} defaultValue={"3500000"} />
  </section>
  <section className={"bg-surface border border-border rounded-xl p-4 flex flex-col gap-3"}>
    <div>
      <h2 className={"font-title text-title-md"}>
        {"5. Chỗ ở mong muốn"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted mt-0.5"}>
        {"Homestay / Villa · Gần trung tâm · 1.2tr – 1.8tr/đêm"}
      </p>
    </div>
    <div className={"pt-3 border-t border-border"}>
      <h2 className={"font-title text-title-md"}>
        {"6. Ẩm thực & Kiêng kỵ"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted mt-0.5"}>
        {"Đặc sản địa phương, ăn vặt chợ đêm · Không ăn cay quá"}
      </p>
    </div>
  </section>
  <section className={"bg-surface border border-border rounded-xl p-4 flex flex-col gap-2.5"}>
    <h2 className={"font-title text-title-md"}>
      {"7. Điểm nhất định ghé & Muốn tránh"}
    </h2>
    <div className={"flex flex-wrap gap-1.5"}>
      <span className={"px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
        {"Ghim: Đồi chè Cầu Đất"}
      </span>
      <span className={"px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
        {"Ghim: Túi Mơ To"}
      </span>
      <span className={"px-2.5 py-1 rounded-full bg-error-container text-on-error-container font-label text-label-sm"}>
        {"Tránh: Điểm quá đông"}
      </span>
    </div>
  </section>
</main>

<div className={"sticky bottom-0 bg-surface border-t border-border p-3 flex items-center gap-3"}>
  <div className={"flex flex-col shrink-0"}>
    <span className={"font-label text-label-sm text-on-surface-muted"}>
      {"Tạo 3 phương án"}
    </span>
    <span className={"font-mono text-label-lg text-primary tabular-nums"}>
      {"3 AI credits"}
    </span>
  </div>
  <Link href={"/screens/mob-16"} className={"flex-1 py-3 rounded-md bg-primary text-on-primary font-label text-label-lg text-center flex items-center justify-center gap-1.5"}>
    <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
      {"auto_awesome"}
    </span>
    <span>
      {"Tạo 3 lịch trình cá nhân hóa"}
    </span>
  </Link>
</div>

    </div>
  );
}
