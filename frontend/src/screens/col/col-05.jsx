import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"col-05"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl max-w-[960px] w-full mx-auto flex flex-col gap-gutter-lg"}>
    <div className={"flex flex-col sm:flex-row sm:items-center justify-between gap-3"}>
      <div>
        <h1 className={"font-headline text-headline-md text-on-surface"}>
          {"Nhật ký thay đổi nhóm"}
        </h1>
        <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
          {"Theo dõi toàn bộ cập nhật lịch trình, chi tiêu và phân quyền của các thành viên."}
        </p>
      </div>
    </div>
    <div className={"flex items-center gap-2 overflow-x-auto pb-1"}>
      <button type={"button"} className={"px-3.5 py-2 rounded-md bg-secondary text-on-secondary font-label text-label-md shrink-0"} data-demo-action={"placeholder"}>
        {"Tất cả"}
      </button>
      <button type={"button"} className={"px-3.5 py-2 rounded-md bg-surface border border-border text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"} data-demo-action={"placeholder"}>
        {"Lịch trình"}
      </button>
      <button type={"button"} className={"px-3.5 py-2 rounded-md bg-surface border border-border text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"} data-demo-action={"placeholder"}>
        {"Chi tiêu"}
      </button>
      <button type={"button"} className={"px-3.5 py-2 rounded-md bg-surface border border-border text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"} data-demo-action={"placeholder"}>
        {"Thành viên"}
      </button>
    </div>
    <section className={"bg-surface border border-border rounded-xl overflow-hidden"}>
      <div className={"px-gutter-md py-3 bg-background border-b border-border"}>
        <h2 className={"font-label text-label-md text-on-surface-muted uppercase"}>
          {"Hôm nay • 02/06/2026"}
        </h2>
      </div>
      <div className={"divide-y divide-border"}>
        <div className={"p-gutter-md flex items-start justify-between gap-4"}>
          <div className={"flex items-start gap-3"}>
            <span className={"w-10 h-10 rounded-full bg-secondary text-on-secondary font-label text-label-md flex items-center justify-center shrink-0"}>
              {"TV"}
            </span>
            <div>
              <p className={"font-body text-body-md text-on-surface"}>
                <strong className={"font-semibold"}>
                  {"Trần Thảo Vy"}
                </strong>
                {" đã thêm "}
                <strong className={"font-semibold"}>
                  {"Lẩu gà lá é Tao Ngộ"}
                </strong>
                {" vào Ngày 1 (19:00).\n                "}
              </p>
              <p className={"font-body text-body-md text-on-surface-muted mt-0.5"}>
                {"14:20 • Lịch trình"}
              </p>
            </div>
          </div>
          <Link href={"/itinerary"} className={"font-label text-label-md text-primary hover:underline shrink-0"}>
            {"Xem ngày 1"}
          </Link>
        </div>
        <div className={"p-gutter-md flex items-start justify-between gap-4"}>
          <div className={"flex items-start gap-3"}>
            <span className={"w-10 h-10 rounded-full bg-accent-container text-on-accent-container font-label text-label-md flex items-center justify-center shrink-0"}>
              {"HN"}
            </span>
            <div>
              <p className={"font-body text-body-md text-on-surface"}>
                <strong className={"font-semibold"}>
                  {"Lê Hoàng Nam"}
                </strong>
                {" đã ghi khoản chi mới "}
                <strong className={"font-semibold"}>
                  {"Đặt cọc homestay Rừng Thông"}
                </strong>
                {" ("}
                <span className={"font-mono tabular-nums"}>
                  {"1.800.000₫"}
                </span>
                {", chia đều 4 người).\n                "}
              </p>
              <p className={"font-body text-body-md text-on-surface-muted mt-0.5"}>
                {"11:05 • Chi tiêu"}
              </p>
            </div>
          </div>
          <Link href={"/budget"} className={"font-label text-label-md text-primary hover:underline shrink-0"}>
            {"Xem chi tiêu"}
          </Link>
        </div>
        <div className={"p-gutter-md flex items-start justify-between gap-4"}>
          <div className={"flex items-start gap-3"}>
            <img src={"https://lh3.googleusercontent.com/aida/ALJJyrD4NLQHt559AeNUSxi78X2x-Nhz9_bmIBgGvjxLmt8dE5RxJChnaluPfkD5U3n8b4lDgUCmu6itJPdlo-FfOBZTzxfNqCkkbbxibibDs2oWw0wM2Qc3ulk16hgmgbvuBRiKd639Pm_0KQPnIRKarJkE5XFi-sSNbrh63O1Kzvao2qX0AjeJ5iau1MBHUA38kTFL7Tfs3bmOTMqHqxfXmC8bW1ep00SUHP4CtDWs3mP0TWN946k"} alt={"Nguyễn Minh Anh"} className={"w-10 h-10 rounded-full object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
            <div>
              <p className={"font-body text-body-md text-on-surface"}>
                <strong className={"font-semibold"}>
                  {"Nguyễn Minh Anh"}
                </strong>
                {" đã mở bình chọn "}
                <strong className={"font-semibold"}>
                  {"Điểm check-in buổi sáng Ngày 2"}
                </strong>
                {" với 3 lựa chọn.\n                "}
              </p>
              <p className={"font-body text-body-md text-on-surface-muted mt-0.5"}>
                {"09:30 • Bình chọn"}
              </p>
            </div>
          </div>
          <Link href={"/screens/col-04"} className={"font-label text-label-md text-primary hover:underline shrink-0"}>
            {"Xem bình chọn"}
          </Link>
        </div>
      </div>
      <div className={"px-gutter-md py-3 bg-background border-y border-border"}>
        <h2 className={"font-label text-label-md text-on-surface-muted uppercase"}>
          {"Hôm qua • 01/06/2026"}
        </h2>
      </div>
      <div className={"divide-y divide-border"}>
        <div className={"p-gutter-md flex items-start justify-between gap-4"}>
          <div className={"flex items-start gap-3"}>
            <span className={"w-10 h-10 rounded-full bg-background border border-border text-on-surface font-label text-label-md flex items-center justify-center shrink-0"}>
              {"QB"}
            </span>
            <div>
              <p className={"font-body text-body-md text-on-surface"}>
                <strong className={"font-semibold"}>
                  {"Phạm Quốc Bảo"}
                </strong>
                {" đã tham gia chuyến đi với vai trò "}
                <strong className={"font-semibold"}>
                  {"Chỉ xem"}
                </strong>
                {".\n                "}
              </p>
              <p className={"font-body text-body-md text-on-surface-muted mt-0.5"}>
                {"20:15 • Thành viên"}
              </p>
            </div>
          </div>
          <Link href={"/screens/col-01"} className={"font-label text-label-md text-primary hover:underline shrink-0"}>
            {"Thành viên"}
          </Link>
        </div>
      </div>
    </section>
  </main>
</div>

    </div>
  );
}
