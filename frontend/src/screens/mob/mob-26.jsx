import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"mob-26"}>

<header className={"sticky top-0 z-20 h-14 bg-surface border-b border-border px-4 flex items-center justify-between"}>
  <Link href={"/screens/mob-25"} aria-label={"Quay lại"} className={"w-9 h-9 rounded-md border border-border flex items-center justify-center"}>
    <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
      {"arrow_back"}
    </span>
  </Link>
  <h1 className={"font-title text-title-md"}>
    {"Lịch trình công khai"}
  </h1>
  <button type={"button"} aria-label={"Chia sẻ"} className={"w-9 h-9 rounded-md border border-border flex items-center justify-center"} data-demo-action={"placeholder"}>
    <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
      {"share"}
    </span>
  </button>
</header>

<main className={"flex-1 flex flex-col gap-4 pb-24"}>
  <img src={"https://lh3.googleusercontent.com/aida/ALJJyrA_fuKEAGyiw5BWY8FhNNvlnoyuJex4nhnQkVhcYLDmqR4YSbj7kQNGXBBeoeGt9MrFxAQx6osnJZxt4ED4Iue0YRatDpYyPdmJer3u3OhPkVTyjQx9NTupPWk46adQurD4qTU_I2_vCGAdNxgy5mHi8T-zHGBS_frcN7j144CxEi1MEjdG6I6BHuAdIGcX8-urLYcXAQFDUWmAkPVYK4GIz6EtABF2Qf4K25sKM5CDvWf1bfkc"} alt={"Hà Giang Loop 4N3Đ"} className={"w-full h-48 object-cover"} loading={"lazy"} decoding={"async"} />
  <div className={"px-4 flex flex-col gap-3"}>
    <div className={"flex flex-wrap gap-2"}>
      <span className={"px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm"}>
        {"4 Ngày 3 Đêm"}
      </span>
      <span className={"px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-mono text-label-sm tabular-nums"}>
        {"~3.200.000₫/người"}
      </span>
    </div>
    <h2 className={"font-headline text-headline-sm"}>
      {"Hà Giang Loop mùa hoa tam giác mạch"}
    </h2>
    <p className={"font-body text-body-md text-on-surface-muted"}>
      {"Tác giả: "}
      <strong className={"text-on-surface"}>
        {"Lan Anh"}
      </strong>
      {" · Cập nhật tháng 11 · 1.240 lượt sao chép"}
    </p>
    <div className={"bg-surface border border-border rounded-xl p-3.5 flex flex-col gap-2"}>
      <h3 className={"font-title text-title-md"}>
        {"Ngày 1: Hà Giang – Quản Bạ – Yên Minh"}
      </h3>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"08:00 Nhận xe máy tại trung tâm · 10:30 Cổng Trời Quản Bạ & Núi Đôi Cô Tiên · 16:00 Rừng thông Yên Minh."}
      </p>
    </div>
    <div className={"bg-surface border border-border rounded-xl p-3.5 flex flex-col gap-2"}>
      <h3 className={"font-title text-title-md"}>
        {"Ngày 2: Yên Minh – Đồng Văn – Mã Pí Lèng"}
      </h3>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"08:30 Dốc Thẩm Mã · 10:30 Dinh thự họ Vương · 15:00 Đi thuyền sông Nho Quế qua hẻm Tu Sản."}
      </p>
    </div>
  </div>
</main>

<div className={"sticky bottom-0 bg-surface border-t border-border p-3 flex gap-2.5"}>
  <button type={"button"} aria-label={"Lưu"} className={"w-12 h-12 rounded-md border border-border flex items-center justify-center shrink-0"} data-demo-action={"placeholder"}>
    <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
      {"bookmark"}
    </span>
  </button>
  <Link href={"/screens/mob-12"} className={"flex-1 py-3 rounded-md bg-primary text-on-primary font-label text-label-lg text-center"}>
    {"Sao chép lịch trình này"}
  </Link>
</div>

    </div>
  );
}
