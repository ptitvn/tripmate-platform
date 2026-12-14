import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"mob-18"}>

<header className={"sticky top-0 z-20 h-14 bg-surface border-b border-border px-4 flex items-center justify-between"}>
  <Link href={"/screens/mob-13"} aria-label={"Quay lại"} className={"w-9 h-9 rounded-md border border-border flex items-center justify-center"}>
    <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
      {"arrow_back"}
    </span>
  </Link>
  <h1 className={"font-title text-title-md"}>
    {"Thành viên (4)"}
  </h1>
  <button type={"button"} className={"font-label text-label-sm text-primary"} data-demo-action={"placeholder"}>
    {"Sao chép link"}
  </button>
</header>

<main className={"flex-1 p-4 flex flex-col gap-3 pb-24"}>
  <div className={"bg-surface border border-border rounded-xl p-3.5 flex items-center justify-between gap-3"}>
    <div className={"flex items-center gap-3 min-w-0"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrD4NLQHt559AeNUSxi78X2x-Nhz9_bmIBgGvjxLmt8dE5RxJChnaluPfkD5U3n8b4lDgUCmu6itJPdlo-FfOBZTzxfNqCkkbbxibibDs2oWw0wM2Qc3ulk16hgmgbvuBRiKd639Pm_0KQPnIRKarJkE5XFi-sSNbrh63O1Kzvao2qX0AjeJ5iau1MBHUA38kTFL7Tfs3bmOTMqHqxfXmC8bW1ep00SUHP4CtDWs3mP0TWN946k"} alt={"Minh Anh"} className={"w-11 h-11 rounded-full object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
      <div className={"min-w-0"}>
        <h2 className={"font-title text-title-md truncate"}>
          {"Minh Anh (Bạn)"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted truncate"}>
          {"minhanh@tripmate.vn"}
        </p>
      </div>
    </div>
    <span className={"px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm shrink-0"}>
      {"Trưởng nhóm"}
    </span>
  </div>
  <div className={"bg-surface border border-border rounded-xl p-3.5 flex items-center justify-between gap-3"}>
    <div className={"flex items-center gap-3 min-w-0"}>
      <div className={"w-11 h-11 rounded-full bg-secondary text-on-secondary flex items-center justify-center font-title text-title-md shrink-0"}>
        {"QB"}
      </div>
      <div className={"min-w-0"}>
        <h2 className={"font-title text-title-md truncate"}>
          {"Quốc Bảo"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted truncate"}>
          {"quocbao@gmail.com"}
        </p>
      </div>
    </div>
    <span className={"px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-sm shrink-0"}>
      {"Chỉnh sửa"}
    </span>
  </div>
  <div className={"bg-surface border border-border rounded-xl p-3.5 flex items-center justify-between gap-3"}>
    <div className={"flex items-center gap-3 min-w-0"}>
      <div className={"w-11 h-11 rounded-full bg-accent-container text-on-accent-container flex items-center justify-center font-title text-title-md shrink-0"}>
        {"TN"}
      </div>
      <div className={"min-w-0"}>
        <h2 className={"font-title text-title-md truncate"}>
          {"Thảo Nhi"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted truncate"}>
          {"thaonhi.design@gmail.com"}
        </p>
      </div>
    </div>
    <span className={"px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-sm shrink-0"}>
      {"Chỉnh sửa"}
    </span>
  </div>
  <div className={"bg-surface border border-border rounded-xl p-3.5 flex items-center justify-between gap-3"}>
    <div className={"flex items-center gap-3"}>
      <div className={"w-11 h-11 rounded-full bg-background border border-border text-on-surface flex items-center justify-center font-title text-title-md"}>
        {"HN"}
      </div>
      <div>
        <h2 className={"font-title text-title-md"}>
          {"Hoàng Nam"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Đang chờ xác nhận lời mời"}
        </p>
      </div>
    </div>
    <span className={"px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm"}>
      {"Đã mời"}
    </span>
  </div>
</main>

<div className={"sticky bottom-0 bg-surface border-t border-border p-3"}>
  <button type={"button"} className={"w-full py-3 rounded-md bg-primary text-on-primary font-label text-label-lg"} data-demo-action={"placeholder"}>
    {"+ Mời thành viên mới"}
  </button>
</div>

    </div>
  );
}
