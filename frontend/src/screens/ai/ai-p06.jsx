import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"ai-p06"}>



<main className={"flex-1 max-w-[1120px] w-full mx-auto p-6 lg:p-10 flex flex-col gap-6"}>
  <div>
    <h1 className={"font-headline text-headline-md text-on-surface"}>
      {"Bạn ưu tiên phong cách lưu trú nào?"}
    </h1>
    <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
      {"AI dùng thông tin này để gợi ý khu vực lưu trú thuận đường và ước tính ngân sách phòng phù hợp (đặt phòng thực tế qua đối tác liên kết)."}
    </p>
  </div>
  <section className={"flex flex-col gap-3"}>
    <h2 className={"font-title text-title-lg text-on-surface"}>
      {"Loại hình chỗ ở mong muốn"}
    </h2>
    <div className={"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"}>
      <button type={"button"} className={"p-4 rounded-xl bg-primary-container border-2 border-primary text-left flex flex-col gap-2"} data-choice={"multi"} aria-pressed={"true"}>
        <div className={"flex items-center justify-between"}>
          <span className={"material-symbols-outlined text-primary text-[24px]"} aria-hidden={"true"}>
            {"cottage"}
          </span>
          <span className={"material-symbols-outlined text-primary text-[18px]"} aria-hidden={"true"}>
            {"check_circle"}
          </span>
        </div>
        <span className={"font-title text-title-md text-on-primary-container"}>
          {"Homestay / Villa"}
        </span>
        <span className={"font-body text-body-md text-on-primary-container"}>
          {"Ấm cúng, phù hợp nhóm bạn 4 người sinh hoạt chung"}
        </span>
      </button>
      <button type={"button"} className={"p-4 rounded-xl bg-surface border border-border hover:border-primary text-left flex flex-col gap-2"} data-choice={"multi"} aria-pressed={"true"}>
        <span className={"material-symbols-outlined text-primary text-[24px]"} aria-hidden={"true"}>
          {"hotel"}
        </span>
        <span className={"font-title text-title-md text-on-surface"}>
          {"Khách sạn Boutique"}
        </span>
        <span className={"font-body text-body-md text-on-surface-muted"}>
          {"Thiết kế đẹp, dịch vụ lễ tân 24/7 gần trung tâm"}
        </span>
      </button>
      <button type={"button"} className={"p-4 rounded-xl bg-surface border border-border hover:border-primary text-left flex flex-col gap-2"} data-choice={"multi"} aria-pressed={"true"}>
        <span className={"material-symbols-outlined text-primary text-[24px]"} aria-hidden={"true"}>
          {"villa"}
        </span>
        <span className={"font-title text-title-md text-on-surface"}>
          {"Resort nghỉ dưỡng"}
        </span>
        <span className={"font-body text-body-md text-on-surface-muted"}>
          {"Không gian rộng, nhiều tiện ích thư giãn trọn gói"}
        </span>
      </button>
      <button type={"button"} className={"p-4 rounded-xl bg-surface border border-border hover:border-primary text-left flex flex-col gap-2"} data-choice={"multi"} aria-pressed={"true"}>
        <span className={"material-symbols-outlined text-primary text-[24px]"} aria-hidden={"true"}>
          {"apartment"}
        </span>
        <span className={"font-title text-title-md text-on-surface"}>
          {"Căn hộ dịch vụ"}
        </span>
        <span className={"font-body text-body-md text-on-surface-muted"}>
          {"Có bếp riêng, linh hoạt giờ giấc di chuyển"}
        </span>
      </button>
    </div>
  </section>
  <div className={"grid grid-cols-1 lg:grid-cols-2 gap-6"}>
    <section className={"bg-surface border border-border rounded-xl p-5 flex flex-col gap-4"}>
      <h2 className={"font-title text-title-lg text-on-surface"}>
        {"Vị trí ưu tiên"}
      </h2>
      <div className={"flex flex-wrap gap-2.5"}>
        <button type={"button"} className={"px-4 py-2 rounded-full bg-primary-container border border-primary text-on-primary-container font-label text-label-md"} data-choice={"multi"} aria-pressed={"true"}>
          {"Gần trung tâm & Chợ đêm"}
        </button>
        <button type={"button"} className={"px-4 py-2 rounded-full bg-background border border-border text-on-surface font-label text-label-md hover:border-primary"} data-choice={"multi"} aria-pressed={"true"}>
          {"Đồi thông yên tĩnh"}
        </button>
        <button type={"button"} className={"px-4 py-2 rounded-full bg-background border border-border text-on-surface font-label text-label-md hover:border-primary"} data-choice={"multi"} aria-pressed={"true"}>
          {"Ven hồ Tuyền Lâm"}
        </button>
        <button type={"button"} className={"px-4 py-2 rounded-full bg-background border border-border text-on-surface font-label text-label-md hover:border-primary"} data-choice={"multi"} aria-pressed={"true"}>
          {"Dễ gọi xe & gửi xe máy"}
        </button>
      </div>
      <div className={"pt-2 border-t border-border flex flex-col gap-2"}>
        <div className={"flex items-center justify-between"}>
          <label htmlFor={"ai-p06-stay-budget"} className={"font-label text-label-lg text-on-surface"}>
            {"Ngân sách phòng ước tính / đêm"}
          </label>
          <span className={"font-mono text-mono-md text-primary tabular-nums"}>
            {"1.200.000₫ – 1.800.000₫"}
          </span>
        </div>
        <input id={"ai-p06-stay-budget"} type={"range"} min={"400000"} max={"5000000"} step={"100000"} className={"w-full accent-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"} defaultValue={"1500000"} />
        <div className={"flex justify-between font-mono text-label-sm text-on-surface-muted tabular-nums"}>
          <span>
            {"400k"}
          </span>
          <span>
            {"2.5tr"}
          </span>
          <span>
            {"5tr+"}
          </span>
        </div>
      </div>
    </section>
    <section className={"bg-surface border border-border rounded-xl p-5 flex flex-col gap-4"}>
      <h2 className={"font-title text-title-lg text-on-surface"}>
        {"Tiện nghi quan trọng"}
      </h2>
      <div className={"grid grid-cols-2 gap-3"}>
        <label className={"flex items-center gap-2.5 p-3 rounded-lg bg-surface border-2 border-primary cursor-pointer"}>
          <input type={"checkbox"} className={"rounded text-primary focus:ring-primary"} defaultChecked={true} />
          <span className={"font-body text-body-md text-on-surface"}>
            {"Bãi đậu xe miễn phí"}
          </span>
        </label>
        <label className={"flex items-center gap-2.5 p-3 rounded-lg bg-surface border-2 border-primary cursor-pointer"}>
          <input type={"checkbox"} className={"rounded text-primary focus:ring-primary"} defaultChecked={true} />
          <span className={"font-body text-body-md text-on-surface"}>
            {"Bao gồm ăn sáng"}
          </span>
        </label>
        <label className={"flex items-center gap-2.5 p-3 rounded-lg bg-background border border-border cursor-pointer"}>
          <input type={"checkbox"} className={"rounded text-primary focus:ring-primary"} />
          <span className={"font-body text-body-md text-on-surface"}>
            {"Bếp nấu ăn / BBQ"}
          </span>
        </label>
        <label className={"flex items-center gap-2.5 p-3 rounded-lg bg-surface border-2 border-primary cursor-pointer"}>
          <input type={"checkbox"} className={"rounded text-primary focus:ring-primary"} defaultChecked={true} />
          <span className={"font-body text-body-md text-on-surface"}>
            {"Wi-Fi tốc độ cao"}
          </span>
        </label>
        <label className={"flex items-center gap-2.5 p-3 rounded-lg bg-background border border-border cursor-pointer"}>
          <input type={"checkbox"} className={"rounded text-primary focus:ring-primary"} />
          <span className={"font-body text-body-md text-on-surface"}>
            {"Hỗ trợ nhận phòng sớm"}
          </span>
        </label>
        <label className={"flex items-center gap-2.5 p-3 rounded-lg bg-background border border-border cursor-pointer"}>
          <input type={"checkbox"} className={"rounded text-primary focus:ring-primary"} />
          <span className={"font-body text-body-md text-on-surface"}>
            {"Phòng cách âm tốt"}
          </span>
        </label>
      </div>
    </section>
  </div>
  <div className={"flex items-center justify-between pt-2"}>
    <Link href={"/screens/ai-p05"} className={"px-5 py-2.5 rounded-md border border-border bg-surface font-label text-label-lg"}>
      {"Quay lại"}
    </Link>
    <Link href={"/screens/ai-p07"} className={"px-6 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
      {"Tiếp tục: Sở thích ẩm thực →"}
    </Link>
  </div>
</main>

    </div>
  );
}
