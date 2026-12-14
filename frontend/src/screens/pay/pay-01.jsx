import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"pay-01"}>



<main className={"flex-1 max-w-[1200px] w-full mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-xl"}>
  <section className={"text-center flex flex-col items-center gap-3 max-w-2xl mx-auto"}>
    <span className={"px-3 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm"}>
      {"Bảng giá minh hoạ (Sandbox) • Không phát sinh giao dịch thật"}
    </span>
    <h1 className={"font-headline text-headline-lg-mobile sm:text-headline-lg text-on-surface text-balance"}>
      {"Chọn gói phù hợp cho mọi hành trình"}
    </h1>
    <p className={"font-body text-body-md text-on-surface-muted"}>
      {"Minh bạch theo từng chuyến đi hoặc theo tháng. Luôn hiển thị rõ hạn mức lượt AI và không có phí ẩn."}
    </p>
  </section>
  <section className={"grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-stretch"}>
    <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-lg"}>
      <div className={"flex flex-col gap-3"}>
        <div className={"flex items-center justify-between"}>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            {"Free"}
          </h2>
          <span className={"px-2.5 py-0.5 rounded-full bg-background border border-border text-on-surface-muted font-label text-label-sm"}>
            {"Cơ bản"}
          </span>
        </div>
        <div className={"flex items-baseline gap-1"}>
          <span className={"font-mono text-headline-lg text-on-surface tabular-nums"}>
            {"0₫"}
          </span>
          <span className={"font-body text-body-md text-on-surface-muted"}>
            {"/ mãi mãi"}
          </span>
        </div>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Phù hợp cho người mới trải nghiệm lập lịch trình và khám phá cộng đồng."}
        </p>
        <ul className={"flex flex-col gap-2.5 pt-2 font-body text-body-md text-on-surface"}>
          <li className={"flex items-center gap-2"}>
            <span className={"material-symbols-outlined text-[18px] text-primary"} aria-hidden={"true"}>
              {"check_circle"}
            </span>
            {" Tối đa 2 chuyến đi đang hoạt động"}
          </li>
          <li className={"flex items-center gap-2"}>
            <span className={"material-symbols-outlined text-[18px] text-primary"} aria-hidden={"true"}>
              {"check_circle"}
            </span>
            {" 3 lượt tạo lịch trình AI / tháng"}
          </li>
          <li className={"flex items-center gap-2"}>
            <span className={"material-symbols-outlined text-[18px] text-primary"} aria-hidden={"true"}>
              {"check_circle"}
            </span>
            {" Chia tiền nhóm cơ bản & Checklist"}
          </li>
        </ul>
      </div>
      <Link href={"/register"} className={"w-full text-center px-4 py-2.5 rounded-md border border-border bg-surface text-on-surface hover:bg-background font-label text-label-lg"}>
        {"Bắt đầu miễn phí"}
      </Link>
    </article>
    <article className={"bg-surface border border-primary rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-lg"}>
      <div className={"flex flex-col gap-3"}>
        <div className={"flex items-center justify-between"}>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            {"Trip Pass"}
          </h2>
          <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
            {"Phổ biến cho nhóm"}
          </span>
        </div>
        <div className={"flex items-baseline gap-1"}>
          <span className={"font-mono text-headline-lg text-primary tabular-nums"}>
            {"29.000₫"}
          </span>
          <span className={"font-body text-body-md text-on-surface-muted"}>
            {"/ chuyến đi"}
          </span>
        </div>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Trả một lần cho 1 chuyến đi trọn vẹn cùng nhóm bạn, không lo gia hạn tháng."}
        </p>
        <ul className={"flex flex-col gap-2.5 pt-2 font-body text-body-md text-on-surface"}>
          <li className={"flex items-center gap-2"}>
            <span className={"material-symbols-outlined text-[18px] text-primary"} aria-hidden={"true"}>
              {"check_circle"}
            </span>
            {" 25 lượt AI tối ưu riêng cho chuyến đi"}
          </li>
          <li className={"flex items-center gap-2"}>
            <span className={"material-symbols-outlined text-[18px] text-primary"} aria-hidden={"true"}>
              {"check_circle"}
            </span>
            {" Tối đa 12 thành viên cộng tác"}
          </li>
          <li className={"flex items-center gap-2"}>
            <span className={"material-symbols-outlined text-[18px] text-primary"} aria-hidden={"true"}>
              {"check_circle"}
            </span>
            {" Xuất báo cáo tài chính PDF & Excel"}
          </li>
        </ul>
      </div>
      <Link href={"/screens/pay-05"} className={"w-full text-center px-4 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
        {"Chọn Trip Pass (Minh hoạ)"}
      </Link>
    </article>
    <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-lg"}>
      <div className={"flex flex-col gap-3"}>
        <div className={"flex items-center justify-between"}>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            {"Premium"}
          </h2>
          <span className={"px-2.5 py-0.5 rounded-full bg-accent-container text-on-accent-container font-label text-label-sm"}>
            {"Đi nhiều chuyến"}
          </span>
        </div>
        <div className={"flex items-baseline gap-1"}>
          <span className={"font-mono text-headline-lg text-on-surface tabular-nums"}>
            {"59.000₫"}
          </span>
          <span className={"font-body text-body-md text-on-surface-muted"}>
            {"/ tháng"}
          </span>
        </div>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Dành cho người thường xuyên du lịch, cần quản lý nhiều chuyến đi song song."}
        </p>
        <ul className={"flex flex-col gap-2.5 pt-2 font-body text-body-md text-on-surface"}>
          <li className={"flex items-center gap-2"}>
            <span className={"material-symbols-outlined text-[18px] text-primary"} aria-hidden={"true"}>
              {"check_circle"}
            </span>
            {" Không giới hạn số chuyến đi lưu trữ"}
          </li>
          <li className={"flex items-center gap-2"}>
            <span className={"material-symbols-outlined text-[18px] text-primary"} aria-hidden={"true"}>
              {"check_circle"}
            </span>
            {" 80 lượt AI / tháng (cộng dồn tối đa 160)"}
          </li>
          <li className={"flex items-center gap-2"}>
            <span className={"material-symbols-outlined text-[18px] text-primary"} aria-hidden={"true"}>
              {"check_circle"}
            </span>
            {" Toàn bộ tính năng nhóm, bản đồ & xuất file"}
          </li>
        </ul>
      </div>
      <Link href={"/screens/pay-05"} className={"w-full text-center px-4 py-2.5 rounded-md bg-secondary text-on-secondary hover:bg-primary hover:text-on-primary font-label text-label-lg"}>
        {"Chọn Premium (Minh hoạ)"}
      </Link>
    </article>
  </section>
  <div className={"text-center"}>
    <Link href={"/screens/pay-02"} className={"inline-flex items-center gap-2 font-label text-label-lg text-primary hover:underline"}>
      <span>
        {"Xem bảng so sánh chi tiết 12 tính năng giữa các gói"}
      </span>
      <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
        {"arrow_forward"}
      </span>
    </Link>
  </div>
</main>

    </div>
  );
}
