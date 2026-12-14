
export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"adm-03"}>



<main className={"flex-1 max-w-[960px] w-full mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg"}>
  <section className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4"}>
    <div className={"flex items-center gap-4"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrD4NLQHt559AeNUSxi78X2x-Nhz9_bmIBgGvjxLmt8dE5RxJChnaluPfkD5U3n8b4lDgUCmu6itJPdlo-FfOBZTzxfNqCkkbbxibibDs2oWw0wM2Qc3ulk16hgmgbvuBRiKd639Pm_0KQPnIRKarJkE5XFi-sSNbrh63O1Kzvao2qX0AjeJ5iau1MBHUA38kTFL7Tfs3bmOTMqHqxfXmC8bW1ep00SUHP4CtDWs3mP0TWN946k"} alt={"USR-1042"} className={"w-16 h-16 rounded-full object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
      <div>
        <div className={"flex items-center gap-2"}>
          <h1 className={"font-headline text-headline-sm text-on-surface"}>
            {"Minh Anh"}
          </h1>
          <span id={"adm-03-user-status-badge"} className={"px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
            {"Hoạt động"}
          </span>
        </div>
        <p className={"font-mono text-label-md text-on-surface-muted"}>
          {"USR-1042 • m***@tripmate.vn • Tham gia 03/2026"}
        </p>
        <p id={"adm-03-user-status-toast"} className={"hidden font-label text-label-sm text-primary mt-1"}>
          {"Đã cập nhật trạng thái tài khoản thành công."}
        </p>
      </div>
    </div>
    <div className={"flex items-center gap-2 shrink-0"}>
      <button type={"button"} id={"adm-03-toggle-user-status-btn"} className={"px-4 py-2 rounded-md border border-error text-error font-label text-label-md"} data-demo-action={"placeholder"}>
        {"Tạm khoá tài khoản"}
      </button>
    </div>
  </section>
  <section className={"grid grid-cols-1 md:grid-cols-3 gap-gutter-md"}>
    <div className={"bg-surface border border-border rounded-xl p-gutter-md"}>
      <span className={"font-label text-label-sm text-on-surface-muted"}>
        {"Gói hiện tại"}
      </span>
      <p className={"font-title text-title-lg text-primary mt-1"}>
        {"Premium (Tháng)"}
      </p>
    </div>
    <div className={"bg-surface border border-border rounded-xl p-gutter-md"}>
      <span className={"font-label text-label-sm text-on-surface-muted"}>
        {"Chuyến đi đã tạo"}
      </span>
      <p className={"font-mono text-title-lg text-on-surface mt-1 tabular-nums"}>
        {"14 chuyến"}
      </p>
    </div>
    <div className={"bg-surface border border-border rounded-xl p-gutter-md"}>
      <span className={"font-label text-label-sm text-on-surface-muted"}>
        {"Lượt AI đã dùng tháng này"}
      </span>
      <p className={"font-mono text-title-lg text-on-surface mt-1 tabular-nums"}>
        {"28 / 80 lượt"}
      </p>
    </div>
  </section>
</main>

    </div>
  );
}
