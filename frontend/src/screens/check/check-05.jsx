import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"check-05"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1200px] w-full mx-auto"}>
    <nav aria-label={"Phân hệ Chuẩn bị"} className={"flex items-center gap-2 overflow-x-auto pb-1"}>
      <Link href={"/checklist"} className={"px-3.5 py-2 rounded-full bg-surface border border-border text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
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
      <Link href={"/screens/check-05"} aria-current={"page"} className={"px-3.5 py-2 rounded-full bg-secondary text-on-secondary border border-primary/20 font-label text-label-md shrink-0"}>
        {"Phân công nhóm"}
      </Link>
      <Link href={"/screens/check-06"} className={"px-3.5 py-2 rounded-full bg-surface border border-border text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
        {"Lộ trình trước đi"}
      </Link>
    </nav>
    <div>
      <h1 className={"font-headline text-headline-lg-mobile sm:text-headline-md text-on-surface"}>
        {"Phân công nhiệm vụ thành viên"}
      </h1>
      <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
        {"Theo dõi khối lượng đồ dùng chung và hạn chót của từng thành viên trong chuyến Đà Lạt 4N3Đ."}
      </p>
    </div>
    <section className={"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch"}>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-3"}>
        <div className={"flex items-center gap-3"}>
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrD4NLQHt559AeNUSxi78X2x-Nhz9_bmIBgGvjxLmt8dE5RxJChnaluPfkD5U3n8b4lDgUCmu6itJPdlo-FfOBZTzxfNqCkkbbxibibDs2oWw0wM2Qc3ulk16hgmgbvuBRiKd639Pm_0KQPnIRKarJkE5XFi-sSNbrh63O1Kzvao2qX0AjeJ5iau1MBHUA38kTFL7Tfs3bmOTMqHqxfXmC8bW1ep00SUHP4CtDWs3mP0TWN946k"} alt={"Minh Anh"} className={"w-10 h-10 rounded-full object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
          <div className={"min-w-0"}>
            <h2 className={"font-title text-title-md text-on-surface truncate"}>
              {"Minh Anh"}
            </h2>
            <span className={"font-label text-label-sm text-primary"}>
              {"Trưởng nhóm"}
            </span>
          </div>
        </div>
        <div className={"flex items-center justify-between font-mono text-label-md tabular-nums"}>
          <span className={"text-on-surface-muted"}>
            {"10 / 12 mục"}
          </span>
          <span className={"text-primary"}>
            {"83%"}
          </span>
        </div>
        <div className={"w-full h-2 rounded-full bg-secondary overflow-hidden"}>
          <div className={"h-full bg-primary rounded-full"} style={{"width": "83%"}}></div>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-3"}>
        <div className={"flex items-center gap-3"}>
          <span className={"w-10 h-10 rounded-full bg-secondary text-on-secondary font-label text-label-lg flex items-center justify-center shrink-0"}>
            {"TK"}
          </span>
          <div className={"min-w-0"}>
            <h2 className={"font-title text-title-md text-on-surface truncate"}>
              {"Tuấn Kiệt"}
            </h2>
            <span className={"font-label text-label-sm text-on-surface-muted"}>
              {"Phương tiện & Lều"}
            </span>
          </div>
        </div>
        <div className={"flex items-center justify-between font-mono text-label-md tabular-nums"}>
          <span className={"text-on-surface-muted"}>
            {"8 / 11 mục"}
          </span>
          <span className={"text-primary"}>
            {"73%"}
          </span>
        </div>
        <div className={"w-full h-2 rounded-full bg-secondary overflow-hidden"}>
          <div className={"h-full bg-primary rounded-full"} style={{"width": "73%"}}></div>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-3"}>
        <div className={"flex items-center gap-3"}>
          <span className={"w-10 h-10 rounded-full bg-accent-container text-on-accent-container font-label text-label-lg flex items-center justify-center shrink-0"}>
            {"TV"}
          </span>
          <div className={"min-w-0"}>
            <h2 className={"font-title text-title-md text-on-surface truncate"}>
              {"Thảo Vy"}
            </h2>
            <span className={"font-label text-label-sm text-on-surface-muted"}>
              {"Y tế & Đồ cá nhân"}
            </span>
          </div>
        </div>
        <div className={"flex items-center justify-between font-mono text-label-md tabular-nums"}>
          <span className={"text-on-surface-muted"}>
            {"9 / 13 mục"}
          </span>
          <span className={"text-primary"}>
            {"69%"}
          </span>
        </div>
        <div className={"w-full h-2 rounded-full bg-secondary overflow-hidden"}>
          <div className={"h-full bg-primary rounded-full"} style={{"width": "69%"}}></div>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-3"}>
        <div className={"flex items-center gap-3"}>
          <span className={"w-10 h-10 rounded-full bg-secondary text-on-secondary font-label text-label-lg flex items-center justify-center shrink-0"}>
            {"HN"}
          </span>
          <div className={"min-w-0"}>
            <h2 className={"font-title text-title-md text-on-surface truncate"}>
              {"Hoàng Nam"}
            </h2>
            <span className={"font-label text-label-sm text-on-surface-muted"}>
              {"Thiết bị & Leo núi"}
            </span>
          </div>
        </div>
        <div className={"flex items-center justify-between font-mono text-label-md tabular-nums"}>
          <span className={"text-on-surface-muted"}>
            {"7 / 12 mục"}
          </span>
          <span className={"text-accent-text"}>
            {"58%"}
          </span>
        </div>
        <div className={"w-full h-2 rounded-full bg-secondary overflow-hidden"}>
          <div className={"h-full bg-accent rounded-full"} style={{"width": "58%"}}></div>
        </div>
      </article>
    </section>
    <section className={"bg-surface border border-border rounded-xl overflow-hidden"}>
      <div className={"p-gutter-md border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2"}>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Danh sách đầu việc được giao"}
        </h2>
        <select aria-label={"Lọc theo thành viên"} className={"px-3 py-2 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
          <option>
            {"Tất cả thành viên"}
          </option>
          <option>
            {"Minh Anh"}
          </option>
          <option>
            {"Tuấn Kiệt"}
          </option>
          <option>
            {"Thảo Vy"}
          </option>
          <option>
            {"Hoàng Nam"}
          </option>
        </select>
      </div>
      <div className={"overflow-x-auto"}>
        <table className={"w-full text-left border-collapse"}>
          <thead>
            <tr className={"bg-background border-b border-border font-label text-label-md text-on-surface-muted"}>
              <th className={"py-3 px-4"}>
                {"Nhiệm vụ / Vật dụng"}
              </th>
              <th className={"py-3 px-4"}>
                {"Danh mục"}
              </th>
              <th className={"py-3 px-4"}>
                {"Phụ trách"}
              </th>
              <th className={"py-3 px-4"}>
                {"Hạn chót"}
              </th>
              <th className={"py-3 px-4"}>
                {"Trạng thái"}
              </th>
            </tr>
          </thead>
          <tbody className={"divide-y divide-border font-body text-body-md"}>
            <tr>
              <td className={"py-3.5 px-4 font-medium text-on-surface"}>
                {"Xác nhận nhận 2 xe máy tại bến xe Đà Lạt"}
              </td>
              <td className={"py-3.5 px-4 text-on-surface-muted"}>
                {"Chuẩn bị phương tiện"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
                  {"Tuấn Kiệt"}
                </span>
              </td>
              <td className={"py-3.5 px-4 font-mono text-label-md tabular-nums"}>
                {"15/12/2026"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm"}>
                  {"Đang chờ"}
                </span>
              </td>
            </tr>
            <tr>
              <td className={"py-3.5 px-4 font-medium text-on-surface"}>
                {"Mua bộ thuốc say xe, băng cá nhân, hạ sốt"}
              </td>
              <td className={"py-3.5 px-4 text-on-surface-muted"}>
                {"Thuốc và vật dụng y tế"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-accent-container text-on-accent-container font-label text-label-sm"}>
                  {"Thảo Vy"}
                </span>
              </td>
              <td className={"py-3.5 px-4 font-mono text-label-md tabular-nums"}>
                {"12/12/2026"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm"}>
                  {"Sắp đến hạn"}
                </span>
              </td>
            </tr>
            <tr>
              <td className={"py-3.5 px-4 font-medium text-on-surface"}>
                {"Mang 2 đèn pin đội đầu & gậy trekking"}
              </td>
              <td className={"py-3.5 px-4 text-on-surface-muted"}>
                {"Đồ dùng leo núi"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
                  {"Hoàng Nam"}
                </span>
              </td>
              <td className={"py-3.5 px-4 font-mono text-label-md tabular-nums"}>
                {"16/12/2026"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-background border border-border text-on-surface-muted font-label text-label-sm"}>
                  {"Chưa xong"}
                </span>
              </td>
            </tr>
            <tr>
              <td className={"py-3.5 px-4 font-medium text-on-surface-muted line-through"}>
                {"Lưu mã đặt phòng LengKeng Homestay"}
              </td>
              <td className={"py-3.5 px-4 text-on-surface-muted"}>
                {"Đặt phòng và vé"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
                  {"Minh Anh"}
                </span>
              </td>
              <td className={"py-3.5 px-4 font-mono text-label-md tabular-nums"}>
                {"05/12/2026"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
                  {"Đã hoàn tất"}
                </span>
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
