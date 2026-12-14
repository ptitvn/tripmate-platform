import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"ai-p09"}>



<main className={"flex-1 max-w-[1120px] w-full mx-auto p-6 lg:p-10 flex flex-col gap-6"}>
  <div>
    <h1 className={"font-headline text-headline-md text-on-surface"}>
      {"Tóm tắt hồ sơ chuyến đi của bạn"}
    </h1>
    <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
      {"Kiểm tra lại toàn bộ thông tin để AI thiết kế 3 phương án lịch trình phù hợp nhất."}
    </p>
  </div>
  <div className={"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"}>
    <article className={"bg-surface border border-border rounded-xl p-5 flex flex-col gap-2"}>
      <div className={"flex justify-between items-center"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Điểm đến & Thời gian"}
        </span>
        <Link href={"/screens/ai-p02"} className={"font-label text-label-sm text-primary hover:underline"}>
          {"Sửa"}
        </Link>
      </div>
      <h2 className={"font-title text-title-md"}>
        {"Đà Lạt, Lâm Đồng"}
      </h2>
      <p className={"font-mono text-body-md text-on-surface-muted tabular-nums"}>
        {"20/12 – 23/12/2026 (4N3Đ) · Từ TP.HCM"}
      </p>
    </article>
    <article className={"bg-surface border border-border rounded-xl p-5 flex flex-col gap-2"}>
      <div className={"flex justify-between items-center"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Bạn đồng hành"}
        </span>
        <Link href={"/screens/ai-p03"} className={"font-label text-label-sm text-primary hover:underline"}>
          {"Sửa"}
        </Link>
      </div>
      <h2 className={"font-title text-title-md"}>
        {"Nhóm bạn (4 người lớn)"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Không có trẻ em · Không cần hỗ trợ tiếp cận"}
      </p>
    </article>
    <article className={"bg-surface border border-border rounded-xl p-5 flex flex-col gap-2"}>
      <div className={"flex justify-between items-center"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Phong cách trải nghiệm"}
        </span>
        <Link href={"/screens/ai-p04"} className={"font-label text-label-sm text-primary hover:underline"}>
          {"Sửa"}
        </Link>
      </div>
      <h2 className={"font-title text-title-md"}>
        {"Linh hoạt & Cân bằng"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Kết hợp tham quan buổi sáng và cà phê thư giãn"}
      </p>
    </article>
    <article className={"bg-surface border border-border rounded-xl p-5 flex flex-col gap-2"}>
      <div className={"flex justify-between items-center"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Sở thích ưu tiên"}
        </span>
        <Link href={"/screens/ai-p05"} className={"font-label text-label-sm text-primary hover:underline"}>
          {"Sửa"}
        </Link>
      </div>
      <h2 className={"font-title text-title-md"}>
        {"Thiên nhiên, Ẩm thực, Cafe"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Núi rừng · Check-in chụp ảnh · Săn mây"}
      </p>
    </article>
    <article className={"bg-surface border border-border rounded-xl p-5 flex flex-col gap-2"}>
      <div className={"flex justify-between items-center"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Nhịp độ & Ngân sách"}
        </span>
        <Link href={"/screens/ai-p02"} className={"font-label text-label-sm text-primary hover:underline"}>
          {"Sửa"}
        </Link>
      </div>
      <h2 className={"font-title text-title-md font-mono tabular-nums"}>
        {"14.000.000₫ (~3.5tr/người)"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Nhịp độ cân bằng · Dự phòng khẩn cấp 10%"}
      </p>
    </article>
    <article className={"bg-surface border border-border rounded-xl p-5 flex flex-col gap-2"}>
      <div className={"flex justify-between items-center"}>
        <span className={"font-label text-label-sm text-on-surface-muted"}>
          {"Lưu trú & Di chuyển"}
        </span>
        <Link href={"/ai-planner"} className={"font-label text-label-sm text-primary hover:underline"}>
          {"Sửa"}
        </Link>
      </div>
      <h2 className={"font-title text-title-md"}>
        {"Homestay / Villa · Xe máy"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Ăn uống đa dạng, ưu tiên quán địa phương"}
      </p>
    </article>
  </div>
  <section className={"bg-surface border border-border rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"}>
    <div>
      <span className={"font-label text-label-md text-on-primary-container bg-primary-container px-2.5 py-1 rounded-full"}>
        {"Chi phí dự kiến: 3 AI credits"}
      </span>
      <p className={"font-body text-body-md text-on-surface-muted mt-2"}>
        {"Hệ thống sẽ thiết kế 3 phương án riêng biệt (Chữa lành, Khám phá, Ẩm thực) để bạn so sánh và kết hợp."}
      </p>
    </div>
    <Link href={"/screens/ai-p11"} className={"inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg shrink-0"}>
      <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
        {"auto_awesome"}
      </span>
      <span>
        {"Tạo 3 lịch trình dành riêng cho tôi"}
      </span>
    </Link>
  </section>
</main>

    </div>
  );
}
