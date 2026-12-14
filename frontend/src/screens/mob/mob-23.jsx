import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"mob-23"}>

<header className={"sticky top-0 z-20 h-14 bg-surface border-b border-border px-4 flex items-center justify-between"}>
  <Link href={"/screens/mob-13"} aria-label={"Quay lại"} className={"w-9 h-9 rounded-md border border-border flex items-center justify-center"}>
    <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
      {"arrow_back"}
    </span>
  </Link>
  <h1 className={"font-title text-title-md"}>
    {"Chuẩn bị hành lý"}
  </h1>
  <span className={"font-mono text-label-sm text-primary tabular-nums"}>
    {"14/20"}
  </span>
</header>

<main className={"flex-1 p-4 flex flex-col gap-4 pb-24"}>
  <section className={"bg-surface border border-border rounded-xl p-4 flex flex-col gap-2"}>
    <div className={"flex justify-between font-label text-label-md"}>
      <span>
        {"Tiến độ hoàn thành"}
      </span>
      <span className={"font-mono text-primary tabular-nums"}>
        {"70%"}
      </span>
    </div>
    <div className={"w-full h-2.5 rounded-full bg-background overflow-hidden"}>
      <div className={"h-full bg-primary rounded-full"} style={{"width": "70%"}}></div>
    </div>
  </section>
  <div className={"flex gap-2 overflow-x-auto pb-1"}>
    <span className={"px-3.5 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-sm shrink-0"}>
      {"Tất cả (20)"}
    </span>
    <span className={"px-3.5 py-1.5 rounded-full bg-surface border border-border font-label text-label-sm shrink-0"}>
      {"Giấy tờ"}
    </span>
    <span className={"px-3.5 py-1.5 rounded-full bg-surface border border-border font-label text-label-sm shrink-0"}>
      {"Quần áo"}
    </span>
    <span className={"px-3.5 py-1.5 rounded-full bg-surface border border-border font-label text-label-sm shrink-0"}>
      {"Thiết bị"}
    </span>
  </div>
  <section className={"flex flex-col gap-2.5"}>
    <h2 className={"font-title text-title-md"}>
      {"Giấy tờ cá nhân"}
    </h2>
    <label className={"bg-surface border border-border rounded-xl p-3.5 flex items-center justify-between gap-3"}>
      <div className={"flex items-center gap-3"}>
        <input type={"checkbox"} className={"rounded border-border text-primary focus:ring-primary"} defaultChecked={true} />
        <span className={"font-body text-body-md line-through text-on-surface-muted"}>
          {"CCCD / Hộ chiếu & Bằng lái xe"}
        </span>
      </div>
      <span className={"px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
        {"Minh Anh"}
      </span>
    </label>
    <label className={"bg-surface border border-border rounded-xl p-3.5 flex items-center justify-between gap-3"}>
      <div className={"flex items-center gap-3"}>
        <input type={"checkbox"} className={"rounded border-border text-primary focus:ring-primary"} />
        <span className={"font-body text-body-md"}>
          {"In mã đặt phòng Ana Mandara"}
        </span>
      </div>
      <span className={"px-2 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm"}>
        {"Hạn 19/12"}
      </span>
    </label>
  </section>
  <section className={"flex flex-col gap-2.5"}>
    <h2 className={"font-title text-title-md"}>
      {"Quần áo & Giữ ấm"}
    </h2>
    <label className={"bg-surface border border-border rounded-xl p-3.5 flex items-center justify-between gap-3"}>
      <div className={"flex items-center gap-3"}>
        <input type={"checkbox"} className={"rounded border-border text-primary focus:ring-primary"} defaultChecked={true} />
        <span className={"font-body text-body-md line-through text-on-surface-muted"}>
          {"Áo khoác gió giữ nhiệt (sáng 13°C)"}
        </span>
      </div>
      <span className={"px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
        {"Cá nhân"}
      </span>
    </label>
    <label className={"bg-surface border border-border rounded-xl p-3.5 flex items-center justify-between gap-3"}>
      <div className={"flex items-center gap-3"}>
        <input type={"checkbox"} className={"rounded border-border text-primary focus:ring-primary"} />
        <span className={"font-body text-body-md"}>
          {"Pin sạc dự phòng 20.000mAh"}
        </span>
      </div>
      <span className={"px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
        {"Quốc Bảo"}
      </span>
    </label>
  </section>
</main>

<div className={"sticky bottom-0 bg-surface border-t border-border p-3"}>
  <button type={"button"} className={"w-full py-3 rounded-md bg-primary text-on-primary font-label text-label-lg"} data-demo-action={"placeholder"}>
    {"+ Thêm vật dụng cần mang"}
  </button>
</div>

    </div>
  );
}
