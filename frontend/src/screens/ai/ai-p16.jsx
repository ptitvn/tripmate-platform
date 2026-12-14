import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"ai-p16"}>



<main className={"flex-1 max-w-[960px] w-full mx-auto p-6 lg:p-10 flex flex-col gap-6"}>
  <section className={"bg-primary-container border border-primary/20 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"}>
    <div>
      <span className={"px-2.5 py-0.5 rounded-full bg-surface text-primary font-label text-label-sm"}>
        {"Sẵn sàng chuyển đổi"}
      </span>
      <h2 className={"font-headline text-headline-sm text-on-primary-container mt-2"}>
        {"Đà Lạt 4N3Đ · Chữa lành & Săn mây (Tùy chỉnh)"}
      </h2>
      <p className={"font-mono text-body-md text-on-primary-container tabular-nums mt-1"}>
        {"20/12 – 23/12/2026 · 4 thành viên · Ngân sách ước tính 13.150.000₫"}
      </p>
    </div>
    <div className={"text-left sm:text-right shrink-0"}>
      <span className={"font-label text-label-sm text-on-primary-container"}>
        {"Chi phí lưu"}
      </span>
      <p className={"font-mono text-title-lg text-on-primary-container font-bold"}>
        {"0 AI credit"}
      </p>
    </div>
  </section>
  <section className={"bg-surface border border-border rounded-xl p-6 flex flex-col gap-4"}>
    <h2 className={"font-title text-title-lg text-on-surface"}>
      {"Tùy chọn đồng bộ khi tạo chuyến đi"}
    </h2>
    <div className={"flex flex-col gap-3"}>
      <label className={"p-4 rounded-xl bg-surface border-2 border-primary flex items-start gap-3 cursor-pointer"}>
        <input type={"checkbox"} className={"mt-1 rounded text-primary focus:ring-primary"} defaultChecked={true} />
        <div>
          <p className={"font-title text-title-md text-on-surface"}>
            {"Khởi tạo lịch trình 4 ngày & 14 điểm đến"}
          </p>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Tự động đưa toàn bộ hoạt động đã kết hợp vào trình lập lịch trình để bạn chỉnh sửa thủ công bất cứ lúc nào."}
          </p>
        </div>
      </label>
      <label className={"p-4 rounded-xl bg-surface border-2 border-primary flex items-start gap-3 cursor-pointer"}>
        <input type={"checkbox"} className={"mt-1 rounded text-primary focus:ring-primary"} defaultChecked={true} />
        <div>
          <p className={"font-title text-title-md text-on-surface"}>
            {"Tạo khung ngân sách ước tính 13.150.000₫"}
          </p>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Phân bổ sẵn hạn mức Lưu trú, Ăn uống, Di chuyển, Vé tham quan trong mục Ngân sách & Chia tiền nhóm."}
          </p>
        </div>
      </label>
      <label className={"p-4 rounded-xl bg-background border border-border flex items-start gap-3 cursor-pointer"}>
        <input type={"checkbox"} className={"mt-1 rounded text-primary focus:ring-primary"} defaultChecked={true} />
        <div>
          <p className={"font-title text-title-md text-on-surface"}>
            {"Tạo danh sách hành lý gợi ý theo thời tiết Đà Lạt tháng 12"}
          </p>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Thêm sẵn các vật dụng giữ ấm, áo khoác săn mây vào mục Checklist chuẩn bị."}
          </p>
        </div>
      </label>
    </div>
  </section>
  <div className={"flex flex-wrap items-center justify-between gap-3 pt-2"}>
    <Link href={"/screens/ai-05"} className={"px-5 py-2.5 rounded-md border border-border bg-surface font-label text-label-lg"}>
      {"Lưu vào lịch sử AI"}
    </Link>
    <Link href={"/trips/overview"} className={"px-6 py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg inline-flex items-center gap-2"}>
      <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
        {"check_circle"}
      </span>
      <span>
        {"Áp dụng & Mở chuyến đi ngay"}
      </span>
    </Link>
  </div>
</main>

    </div>
  );
}
