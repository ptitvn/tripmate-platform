import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"fin-07"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl max-w-[1160px] w-full mx-auto flex flex-col gap-gutter-lg"}>
    <nav aria-label={"Điều hướng tài chính"} className={"flex items-center gap-1 overflow-x-auto border-b border-border pb-1"}>
      <Link href={"/budget"} className={"px-3 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Tổng quan"}
      </Link>
      <Link href={"/screens/fin-02"} className={"px-3 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Phân bổ danh mục"}
      </Link>
      <Link href={"/screens/fin-03"} className={"px-3 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Danh sách chi tiêu"}
      </Link>
      <Link href={"/split"} className={"px-3 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Chia tiền nhóm"}
      </Link>
      <Link href={"/screens/fin-07"} aria-current={"page"} className={"px-3 py-2 rounded-md bg-secondary text-on-secondary font-label text-label-md shrink-0"}>
        {"Số dư thành viên"}
      </Link>
      <Link href={"/screens/fin-08"} className={"px-3 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Gợi ý tất toán"}
      </Link>
      <Link href={"/screens/fin-09"} className={"px-3 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Lịch sử tất toán"}
      </Link>
      <Link href={"/screens/fin-10"} className={"px-3 py-2 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Báo cáo"}
      </Link>
    </nav>
    <div>
      <h1 className={"font-headline text-headline-md text-on-surface"}>
        {"Bảng cân đối công nợ cá nhân"}
      </h1>
      <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
        {"Tổng hợp số tiền mỗi thành viên đã ứng trước, phần chi tiêu phải chịu và chênh lệch cần thu hoặc trả."}
      </p>
    </div>
    <section className={"bg-surface border border-border rounded-xl overflow-hidden"}>
      <div className={"overflow-x-auto"}>
        <table className={"w-full text-left border-collapse"}>
          <thead>
            <tr className={"border-b border-border bg-background font-label text-label-md text-on-surface-muted"}>
              <th className={"py-3 px-4"}>
                {"Thành viên"}
              </th>
              <th className={"py-3 px-4 text-right"}>
                {"Đã chi trả"}
              </th>
              <th className={"py-3 px-4 text-right"}>
                {"Phần phải chịu"}
              </th>
              <th className={"py-3 px-4 text-right"}>
                {"Số tiền được nhận"}
              </th>
              <th className={"py-3 px-4 text-right"}>
                {"Số tiền còn nợ"}
              </th>
            </tr>
          </thead>
          <tbody className={"divide-y divide-border font-body text-body-md"}>
            <tr>
              <td className={"py-4 px-4"}>
                <div className={"flex items-center gap-3"}>
                  <img src={"https://lh3.googleusercontent.com/aida/ALJJyrD4NLQHt559AeNUSxi78X2x-Nhz9_bmIBgGvjxLmt8dE5RxJChnaluPfkD5U3n8b4lDgUCmu6itJPdlo-FfOBZTzxfNqCkkbbxibibDs2oWw0wM2Qc3ulk16hgmgbvuBRiKd639Pm_0KQPnIRKarJkE5XFi-sSNbrh63O1Kzvao2qX0AjeJ5iau1MBHUA38kTFL7Tfs3bmOTMqHqxfXmC8bW1ep00SUHP4CtDWs3mP0TWN946k"} alt={"Nguyễn Minh Anh"} className={"w-9 h-9 rounded-full object-cover"} loading={"lazy"} decoding={"async"} />
                  <div>
                    <p className={"font-title text-title-md text-on-surface"}>
                      {"Nguyễn Minh Anh (Bạn)"}
                    </p>
                    <p className={"font-label text-label-sm text-primary"}>
                      {"Chủ chi chính"}
                    </p>
                  </div>
                </div>
              </td>
              <td className={"py-4 px-4 text-right font-mono text-mono-md text-on-surface tabular-nums"}>
                {"5.820.000₫"}
              </td>
              <td className={"py-4 px-4 text-right font-mono text-mono-md text-on-surface-muted tabular-nums"}>
                {"3.355.000₫"}
              </td>
              <td className={"py-4 px-4 text-right font-mono text-mono-md text-primary tabular-nums"}>
                {"+2.465.000₫"}
              </td>
              <td className={"py-4 px-4 text-right font-mono text-mono-md text-on-surface-muted tabular-nums"}>
                {"0₫"}
              </td>
            </tr>
            <tr>
              <td className={"py-4 px-4"}>
                <div className={"flex items-center gap-3"}>
                  <span className={"w-9 h-9 rounded-full bg-secondary text-on-secondary font-label text-label-md flex items-center justify-center"}>
                    {"TV"}
                  </span>
                  <div>
                    <p className={"font-title text-title-md text-on-surface"}>
                      {"Trần Thảo Vy"}
                    </p>
                    <p className={"font-label text-label-sm text-on-surface-muted"}>
                      {"Biên tập viên"}
                    </p>
                  </div>
                </div>
              </td>
              <td className={"py-4 px-4 text-right font-mono text-mono-md text-on-surface tabular-nums"}>
                {"4.100.000₫"}
              </td>
              <td className={"py-4 px-4 text-right font-mono text-mono-md text-on-surface-muted tabular-nums"}>
                {"3.355.000₫"}
              </td>
              <td className={"py-4 px-4 text-right font-mono text-mono-md text-primary tabular-nums"}>
                {"+745.000₫"}
              </td>
              <td className={"py-4 px-4 text-right font-mono text-mono-md text-on-surface-muted tabular-nums"}>
                {"0₫"}
              </td>
            </tr>
            <tr>
              <td className={"py-4 px-4"}>
                <div className={"flex items-center gap-3"}>
                  <span className={"w-9 h-9 rounded-full bg-accent-container text-on-accent-container font-label text-label-md flex items-center justify-center"}>
                    {"HN"}
                  </span>
                  <div>
                    <p className={"font-title text-title-md text-on-surface"}>
                      {"Lê Hoàng Nam"}
                    </p>
                    <p className={"font-label text-label-sm text-on-surface-muted"}>
                      {"Biên tập viên"}
                    </p>
                  </div>
                </div>
              </td>
              <td className={"py-4 px-4 text-right font-mono text-mono-md text-on-surface tabular-nums"}>
                {"2.600.000₫"}
              </td>
              <td className={"py-4 px-4 text-right font-mono text-mono-md text-on-surface-muted tabular-nums"}>
                {"3.355.000₫"}
              </td>
              <td className={"py-4 px-4 text-right font-mono text-mono-md text-on-surface-muted tabular-nums"}>
                {"0₫"}
              </td>
              <td className={"py-4 px-4 text-right font-mono text-mono-md text-error tabular-nums"}>
                {"-755.000₫"}
              </td>
            </tr>
            <tr>
              <td className={"py-4 px-4"}>
                <div className={"flex items-center gap-3"}>
                  <span className={"w-9 h-9 rounded-full bg-background border border-border text-on-surface font-label text-label-md flex items-center justify-center"}>
                    {"QB"}
                  </span>
                  <div>
                    <p className={"font-title text-title-md text-on-surface"}>
                      {"Phạm Quốc Bảo"}
                    </p>
                    <p className={"font-label text-label-sm text-on-surface-muted"}>
                      {"Chỉ xem"}
                    </p>
                  </div>
                </div>
              </td>
              <td className={"py-4 px-4 text-right font-mono text-mono-md text-on-surface tabular-nums"}>
                {"900.000₫"}
              </td>
              <td className={"py-4 px-4 text-right font-mono text-mono-md text-on-surface-muted tabular-nums"}>
                {"3.355.000₫"}
              </td>
              <td className={"py-4 px-4 text-right font-mono text-mono-md text-on-surface-muted tabular-nums"}>
                {"0₫"}
              </td>
              <td className={"py-4 px-4 text-right font-mono text-mono-md text-error tabular-nums"}>
                {"-2.455.000₫"}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </main>
</div>

    </div>
  );
}
