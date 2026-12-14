import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"check-01"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1200px] w-full mx-auto"}>
    <nav aria-label={"Điều hướng trong chuyến đi"} className={"flex items-center gap-2 overflow-x-auto pb-1 border-b border-border"}>
      <Link href={"/trips/overview"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Tổng quan"}
      </Link>
      <Link href={"/itinerary"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Lịch trình"}
      </Link>
      <Link href={"/screens/trip-10"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Địa điểm đã lưu"}
      </Link>
      <Link href={"/screens/stay-07"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Chỗ ở"}
      </Link>
      <Link href={"/budget"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Ngân sách"}
      </Link>
      <Link href={"/checklist"} aria-current={"page"} className={"px-3.5 py-2 rounded-md bg-secondary text-on-secondary font-label text-label-lg shrink-0"}>
        {"Chuẩn bị"}
      </Link>
      <Link href={"/screens/trip-13"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Tài liệu"}
      </Link>
      <Link href={"/screens/trip-14"} className={"px-3.5 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-lg shrink-0"}>
        {"Cài đặt"}
      </Link>
    </nav>
    <div className={"flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"}>
      <div>
        <h1 className={"font-headline text-headline-lg-mobile sm:text-headline-md text-on-surface text-balance"}>
          {"Chuẩn bị & Hành lý chuyến đi"}
        </h1>
        <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
          {"Đà Lạt 4N3Đ • Khởi hành 18/12/2026 • Còn 9 ngày để hoàn tất mọi đầu việc."}
        </p>
      </div>
      <div className={"flex flex-wrap items-center gap-2 shrink-0"}>
        <Link href={"/screens/check-03"} className={"inline-flex items-center gap-2 px-3.5 py-2.5 rounded-md border border-border bg-surface text-on-surface hover:bg-background font-label text-label-lg"}>
          <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
            {"style"}
          </span>
          <span>
            {"Dùng mẫu có sẵn"}
          </span>
        </Link>
        <Link href={"/screens/check-04"} className={"inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
          <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
            {"add"}
          </span>
          <span>
            {"Tạo danh sách mới"}
          </span>
        </Link>
      </div>
    </div>
    <nav aria-label={"Phân hệ Chuẩn bị"} className={"flex items-center gap-2 overflow-x-auto pb-1"}>
      <Link href={"/checklist"} aria-current={"page"} className={"px-3.5 py-2 rounded-full bg-secondary text-on-secondary border border-primary/20 font-label text-label-md shrink-0"}>
        {"Tổng quan"}
      </Link>
      <Link href={"/screens/check-02"} className={"px-3.5 py-2 rounded-full bg-surface border border-border text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Theo danh mục (10)"}
      </Link>
      <Link href={"/screens/check-03"} className={"px-3.5 py-2 rounded-full bg-surface border border-border text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Mẫu hành lý"}
      </Link>
      <Link href={"/screens/check-04"} className={"px-3.5 py-2 rounded-full bg-surface border border-border text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Tạo tuỳ chỉnh"}
      </Link>
      <Link href={"/screens/check-05"} className={"px-3.5 py-2 rounded-full bg-surface border border-border text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Phân công nhóm"}
      </Link>
      <Link href={"/screens/check-06"} className={"px-3.5 py-2 rounded-full bg-surface border border-border text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Lộ trình trước đi"}
      </Link>
    </nav>
    <section className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
      <div className={"flex flex-col sm:flex-row sm:items-center justify-between gap-2"}>
        <div>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            {"Tiến độ chuẩn bị toàn nhóm"}
          </h2>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Đã hoàn thành 34 trên tổng số 48 vật dụng và đầu việc trước khởi hành."}
          </p>
        </div>
        <span className={"font-mono text-headline-sm text-primary tabular-nums"}>
          {"71%"}
        </span>
      </div>
      <div className={"w-full h-3 rounded-full bg-secondary overflow-hidden"} role={"progressbar"} aria-valuenow={"71"} aria-valuemin={"0"} aria-valuemax={"100"} aria-label={"Tiến độ hoàn thành 71%"}>
        <div className={"h-full bg-primary rounded-full"} style={{"width": "71%"}}></div>
      </div>
      <div className={"grid grid-cols-2 lg:grid-cols-4 gap-gutter-md pt-2"}>
        <div className={"p-gutter-md rounded-lg bg-background border border-border flex flex-col gap-1"}>
          <span className={"font-label text-label-md text-on-surface-muted"}>
            {"Tổng đầu việc"}
          </span>
          <span className={"font-mono text-headline-sm text-on-surface tabular-nums"}>
            {"48"}
          </span>
        </div>
        <div className={"p-gutter-md rounded-lg bg-background border border-border flex flex-col gap-1"}>
          <span className={"font-label text-label-md text-on-surface-muted"}>
            {"Đã hoàn tất"}
          </span>
          <span className={"font-mono text-headline-sm text-primary tabular-nums"}>
            {"34"}
          </span>
        </div>
        <div className={"p-gutter-md rounded-lg bg-background border border-border flex flex-col gap-1"}>
          <span className={"font-label text-label-md text-on-surface-muted"}>
            {"Cần chuẩn bị"}
          </span>
          <span className={"font-mono text-headline-sm text-on-surface tabular-nums"}>
            {"14"}
          </span>
        </div>
        <div className={"p-gutter-md rounded-lg bg-warning-container border border-border flex flex-col gap-1"}>
          <span className={"font-label text-label-md text-on-warning-container"}>
            {"Sắp đến hạn (48h)"}
          </span>
          <span className={"font-mono text-headline-sm text-accent-text tabular-nums"}>
            {"3"}
          </span>
        </div>
      </div>
    </section>
    <section className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col md:flex-row items-stretch md:items-center justify-between gap-gutter-sm"}>
      <div className={"flex flex-wrap items-center gap-2"}>
        <button type={"button"} className={"px-3 py-1.5 rounded-full bg-secondary text-on-secondary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Tất cả (48)"}
        </button>
        <button type={"button"} className={"px-3 py-1.5 rounded-full bg-background border border-border text-on-surface-muted hover:text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Chưa xong (14)"}
        </button>
        <button type={"button"} className={"px-3 py-1.5 rounded-full bg-background border border-border text-on-surface-muted hover:text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Của tôi (12)"}
        </button>
        <button type={"button"} className={"px-3 py-1.5 rounded-full bg-background border border-border text-on-surface-muted hover:text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Sắp đến hạn (3)"}
        </button>
      </div>
      <div className={"flex items-center gap-2"}>
        <input type={"search"} placeholder={"Tìm vật dụng, danh mục..."} className={"w-full md:w-64 px-3.5 py-2 rounded-md bg-background border border-border text-on-surface placeholder:text-on-surface-muted font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} />
        <Link href={"/screens/check-02"} className={"px-3.5 py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md shrink-0"}>
          {"+ Thêm mục"}
        </Link>
      </div>
    </section>
    <section className={"flex flex-col gap-gutter-md"}>
      <div className={"flex items-center justify-between"}>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Tiến độ theo danh mục thiết yếu"}
        </h2>
        <Link href={"/screens/check-02"} className={"font-label text-label-lg text-primary hover:underline"}>
          {"Xem đủ 10 danh mục"}
        </Link>
      </div>
      <div className={"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch"}>
        <Link href={"/screens/check-02"} className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col justify-between gap-3 hover:border-primary/40"}>
          <div className={"flex items-start justify-between gap-2"}>
            <div className={"flex items-center gap-2.5"}>
              <span className={"w-9 h-9 rounded-lg bg-secondary text-primary flex items-center justify-center shrink-0"}>
                <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
                  {"badge"}
                </span>
              </span>
              <div>
                <h3 className={"font-title text-title-md text-on-surface"}>
                  {"Giấy tờ cá nhân"}
                </h3>
                <p className={"font-body text-body-md text-on-surface-muted"}>
                  {"CCCD, bằng lái A1, bảo hiểm"}
                </p>
              </div>
            </div>
            <span className={"font-mono text-label-md text-primary tabular-nums"}>
              {"100%"}
            </span>
          </div>
          <div className={"flex flex-col gap-1.5"}>
            <div className={"w-full h-2 rounded-full bg-secondary overflow-hidden"}>
              <div className={"h-full bg-primary rounded-full"} style={{"width": "100%"}}></div>
            </div>
            <span className={"font-label text-label-sm text-on-surface-muted tabular-nums"}>
              {"5 / 5 mục đã xong"}
            </span>
          </div>
        </Link>
        <Link href={"/screens/check-02"} className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col justify-between gap-3 hover:border-primary/40"}>
          <div className={"flex items-start justify-between gap-2"}>
            <div className={"flex items-center gap-2.5"}>
              <span className={"w-9 h-9 rounded-lg bg-secondary text-primary flex items-center justify-center shrink-0"}>
                <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
                  {"checkroom"}
                </span>
              </span>
              <div>
                <h3 className={"font-title text-title-md text-on-surface"}>
                  {"Quần áo"}
                </h3>
                <p className={"font-body text-body-md text-on-surface-muted"}>
                  {"Áo ấm, giày đi bộ, khăn choàng"}
                </p>
              </div>
            </div>
            <span className={"font-mono text-label-md text-primary tabular-nums"}>
              {"75%"}
            </span>
          </div>
          <div className={"flex flex-col gap-1.5"}>
            <div className={"w-full h-2 rounded-full bg-secondary overflow-hidden"}>
              <div className={"h-full bg-primary rounded-full"} style={{"width": "75%"}}></div>
            </div>
            <span className={"font-label text-label-sm text-on-surface-muted tabular-nums"}>
              {"6 / 8 mục đã xong"}
            </span>
          </div>
        </Link>
        <Link href={"/screens/check-02"} className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col justify-between gap-3 hover:border-primary/40"}>
          <div className={"flex items-start justify-between gap-2"}>
            <div className={"flex items-center gap-2.5"}>
              <span className={"w-9 h-9 rounded-lg bg-secondary text-primary flex items-center justify-center shrink-0"}>
                <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
                  {"devices"}
                </span>
              </span>
              <div>
                <h3 className={"font-title text-title-md text-on-surface"}>
                  {"Thiết bị điện tử"}
                </h3>
                <p className={"font-body text-body-md text-on-surface-muted"}>
                  {"Sạc dự phòng, máy ảnh, ổ cắm"}
                </p>
              </div>
            </div>
            <span className={"font-mono text-label-md text-primary tabular-nums"}>
              {"67%"}
            </span>
          </div>
          <div className={"flex flex-col gap-1.5"}>
            <div className={"w-full h-2 rounded-full bg-secondary overflow-hidden"}>
              <div className={"h-full bg-primary rounded-full"} style={{"width": "67%"}}></div>
            </div>
            <span className={"font-label text-label-sm text-on-surface-muted tabular-nums"}>
              {"4 / 6 mục đã xong"}
            </span>
          </div>
        </Link>
        <Link href={"/screens/check-02"} className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col justify-between gap-3 hover:border-primary/40"}>
          <div className={"flex items-start justify-between gap-2"}>
            <div className={"flex items-center gap-2.5"}>
              <span className={"w-9 h-9 rounded-lg bg-secondary text-primary flex items-center justify-center shrink-0"}>
                <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
                  {"medical_services"}
                </span>
              </span>
              <div>
                <h3 className={"font-title text-title-md text-on-surface"}>
                  {"Thuốc và vật dụng y tế"}
                </h3>
                <p className={"font-body text-body-md text-on-surface-muted"}>
                  {"Say xe, hạ sốt, băng cá nhân"}
                </p>
              </div>
            </div>
            <span className={"font-mono text-label-md text-accent-text tabular-nums"}>
              {"40%"}
            </span>
          </div>
          <div className={"flex flex-col gap-1.5"}>
            <div className={"w-full h-2 rounded-full bg-secondary overflow-hidden"}>
              <div className={"h-full bg-accent rounded-full"} style={{"width": "40%"}}></div>
            </div>
            <span className={"font-label text-label-sm text-on-surface-muted tabular-nums"}>
              {"2 / 5 mục đã xong"}
            </span>
          </div>
        </Link>
        <Link href={"/screens/check-02"} className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col justify-between gap-3 hover:border-primary/40"}>
          <div className={"flex items-start justify-between gap-2"}>
            <div className={"flex items-center gap-2.5"}>
              <span className={"w-9 h-9 rounded-lg bg-secondary text-primary flex items-center justify-center shrink-0"}>
                <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
                  {"confirmation_number"}
                </span>
              </span>
              <div>
                <h3 className={"font-title text-title-md text-on-surface"}>
                  {"Đặt phòng và vé"}
                </h3>
                <p className={"font-body text-body-md text-on-surface-muted"}>
                  {"Homestay, vé xe khách, thuê xe máy"}
                </p>
              </div>
            </div>
            <span className={"font-mono text-label-md text-primary tabular-nums"}>
              {"100%"}
            </span>
          </div>
          <div className={"flex flex-col gap-1.5"}>
            <div className={"w-full h-2 rounded-full bg-secondary overflow-hidden"}>
              <div className={"h-full bg-primary rounded-full"} style={{"width": "100%"}}></div>
            </div>
            <span className={"font-label text-label-sm text-on-surface-muted tabular-nums"}>
              {"4 / 4 mục đã xong"}
            </span>
          </div>
        </Link>
        <Link href={"/screens/check-02"} className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col justify-between gap-3 hover:border-primary/40"}>
          <div className={"flex items-start justify-between gap-2"}>
            <div className={"flex items-center gap-2.5"}>
              <span className={"w-9 h-9 rounded-lg bg-secondary text-primary flex items-center justify-center shrink-0"}>
                <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
                  {"fact_check"}
                </span>
              </span>
              <div>
                <h3 className={"font-title text-title-md text-on-surface"}>
                  {"Công việc trước khởi hành"}
                </h3>
                <p className={"font-body text-body-md text-on-surface-muted"}>
                  {"Khóa cửa, sạc pin, gửi lịch trình"}
                </p>
              </div>
            </div>
            <span className={"font-mono text-label-md text-primary tabular-nums"}>
              {"50%"}
            </span>
          </div>
          <div className={"flex flex-col gap-1.5"}>
            <div className={"w-full h-2 rounded-full bg-secondary overflow-hidden"}>
              <div className={"h-full bg-primary rounded-full"} style={{"width": "50%"}}></div>
            </div>
            <span className={"font-label text-label-sm text-on-surface-muted tabular-nums"}>
              {"3 / 6 mục đã xong"}
            </span>
          </div>
        </Link>
      </div>
    </section>
    <section className={"grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-stretch"}>
      <div className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
        <div className={"flex items-center justify-between"}>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            {"Phân công thành viên"}
          </h2>
          <Link href={"/screens/check-05"} className={"font-label text-label-md text-primary hover:underline"}>
            {"Chi tiết phân công"}
          </Link>
        </div>
        <div className={"flex flex-col gap-3"}>
          <div className={"flex items-center justify-between gap-3 p-3 rounded-lg bg-background border border-border"}>
            <div className={"flex items-center gap-3 min-w-0"}>
              <img src={"https://lh3.googleusercontent.com/aida/ALJJyrD4NLQHt559AeNUSxi78X2x-Nhz9_bmIBgGvjxLmt8dE5RxJChnaluPfkD5U3n8b4lDgUCmu6itJPdlo-FfOBZTzxfNqCkkbbxibibDs2oWw0wM2Qc3ulk16hgmgbvuBRiKd639Pm_0KQPnIRKarJkE5XFi-sSNbrh63O1Kzvao2qX0AjeJ5iau1MBHUA38kTFL7Tfs3bmOTMqHqxfXmC8bW1ep00SUHP4CtDWs3mP0TWN946k"} alt={"Minh Anh"} className={"w-9 h-9 rounded-full object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
              <div className={"min-w-0"}>
                <p className={"font-label text-label-lg text-on-surface truncate"}>
                  {"Minh Anh (Trưởng nhóm)"}
                </p>
                <p className={"font-body text-body-md text-on-surface-muted tabular-nums"}>
                  {"10 / 12 mục • 83%"}
                </p>
              </div>
            </div>
            <div className={"w-24 h-2 rounded-full bg-secondary overflow-hidden shrink-0"}>
              <div className={"h-full bg-primary rounded-full"} style={{"width": "83%"}}></div>
            </div>
          </div>
          <div className={"flex items-center justify-between gap-3 p-3 rounded-lg bg-background border border-border"}>
            <div className={"flex items-center gap-3 min-w-0"}>
              <span className={"w-9 h-9 rounded-full bg-secondary text-on-secondary font-label text-label-md flex items-center justify-center shrink-0"}>
                {"TK"}
              </span>
              <div className={"min-w-0"}>
                <p className={"font-label text-label-lg text-on-surface truncate"}>
                  {"Tuấn Kiệt"}
                </p>
                <p className={"font-body text-body-md text-on-surface-muted tabular-nums"}>
                  {"8 / 11 mục • 73%"}
                </p>
              </div>
            </div>
            <div className={"w-24 h-2 rounded-full bg-secondary overflow-hidden shrink-0"}>
              <div className={"h-full bg-primary rounded-full"} style={{"width": "73%"}}></div>
            </div>
          </div>
          <div className={"flex items-center justify-between gap-3 p-3 rounded-lg bg-background border border-border"}>
            <div className={"flex items-center gap-3 min-w-0"}>
              <span className={"w-9 h-9 rounded-full bg-accent-container text-on-accent-container font-label text-label-md flex items-center justify-center shrink-0"}>
                {"TV"}
              </span>
              <div className={"min-w-0"}>
                <p className={"font-label text-label-lg text-on-surface truncate"}>
                  {"Thảo Vy"}
                </p>
                <p className={"font-body text-body-md text-on-surface-muted tabular-nums"}>
                  {"9 / 13 mục • 69%"}
                </p>
              </div>
            </div>
            <div className={"w-24 h-2 rounded-full bg-secondary overflow-hidden shrink-0"}>
              <div className={"h-full bg-primary rounded-full"} style={{"width": "69%"}}></div>
            </div>
          </div>
        </div>
      </div>
      <div className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
        <div className={"flex items-center justify-between"}>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            {"Việc gấp sắp đến hạn"}
          </h2>
          <Link href={"/screens/check-06"} className={"font-label text-label-md text-primary hover:underline"}>
            {"Xem lộ trình"}
          </Link>
        </div>
        <div className={"flex flex-col gap-3"}>
          <label className={"flex items-center justify-between gap-3 p-3 rounded-lg bg-background border border-border cursor-pointer"}>
            <span className={"flex items-center gap-3 min-w-0"}>
              <input type={"checkbox"} className={"rounded-sm text-primary focus:ring-primary"} />
              <span className={"font-body text-body-md text-on-surface truncate"}>
                {"Mua bộ thuốc say xe & miếng dán giữ nhiệt"}
              </span>
            </span>
            <span className={"px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm shrink-0 tabular-nums"}>
              {"Hạn 12/12"}
            </span>
          </label>
          <label className={"flex items-center justify-between gap-3 p-3 rounded-lg bg-background border border-border cursor-pointer"}>
            <span className={"flex items-center gap-3 min-w-0"}>
              <input type={"checkbox"} className={"rounded-sm text-primary focus:ring-primary"} />
              <span className={"font-body text-body-md text-on-surface truncate"}>
                {"Kiểm tra phanh & lốp xe máy thuê trước"}
              </span>
            </span>
            <span className={"px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm shrink-0 tabular-nums"}>
              {"Hạn 15/12"}
            </span>
          </label>
          <label className={"flex items-center justify-between gap-3 p-3 rounded-lg bg-background border border-border cursor-pointer"}>
            <span className={"flex items-center gap-3 min-w-0"}>
              <input type={"checkbox"} className={"rounded-sm text-primary focus:ring-primary"} />
              <span className={"font-body text-body-md text-on-surface truncate"}>
                {"Sạc đầy 2 pin dự phòng & thẻ nhớ máy ảnh"}
              </span>
            </span>
            <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm shrink-0 tabular-nums"}>
              {"Hạn 17/12"}
            </span>
          </label>
        </div>
      </div>
    </section>
  </main>
</div>

    </div>
  );
}
