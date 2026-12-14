import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"mob-31"}>

<header className={"sticky top-0 z-20 h-14 bg-surface border-b border-border px-4 flex items-center justify-between"}>
  <Link href={"/screens/mob-10"} aria-label={"Quay lại"} className={"w-9 h-9 rounded-md border border-border flex items-center justify-center"}>
    <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
      {"arrow_back"}
    </span>
  </Link>
  <h1 className={"font-title text-title-md"}>
    {"Tài khoản & Cài đặt"}
  </h1>
  <span className={"w-9"}></span>
</header>

<main className={"flex-1 p-4 flex flex-col gap-4 pb-20"}>
  <section className={"bg-surface border border-border rounded-xl p-4 flex items-center gap-3.5"}>
    <img src={"https://lh3.googleusercontent.com/aida/ALJJyrD4NLQHt559AeNUSxi78X2x-Nhz9_bmIBgGvjxLmt8dE5RxJChnaluPfkD5U3n8b4lDgUCmu6itJPdlo-FfOBZTzxfNqCkkbbxibibDs2oWw0wM2Qc3ulk16hgmgbvuBRiKd639Pm_0KQPnIRKarJkE5XFi-sSNbrh63O1Kzvao2qX0AjeJ5iau1MBHUA38kTFL7Tfs3bmOTMqHqxfXmC8bW1ep00SUHP4CtDWs3mP0TWN946k"} alt={"Minh Anh"} className={"w-14 h-14 rounded-full object-cover"} loading={"lazy"} decoding={"async"} />
    <div className={"flex-1"}>
      <h2 className={"font-title text-title-lg"}>
        {"Minh Anh"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"minhanh@tripmate.vn"}
      </p>
      <span className={"inline-block mt-1 px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm"}>
        {"Gói Trip Pass · 12 AI credit"}
      </span>
    </div>
  </section>
  <section className={"bg-surface border border-border rounded-xl p-4 flex flex-col gap-3"}>
    <h3 className={"font-title text-title-md"}>
      {"Thông tin cá nhân"}
    </h3>
    <div className={"flex flex-col gap-1"}>
      <label htmlFor={"mob-31-acc-name"} className={"font-label text-label-md"}>
        {"Họ và tên"}
      </label>
      <input id={"mob-31-acc-name"} type={"text"} className={"w-full rounded-lg border border-border bg-surface px-3.5 py-2 font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} defaultValue={"Nguyễn Minh Anh"} />
    </div>
    <div className={"flex flex-col gap-1"}>
      <label htmlFor={"mob-31-acc-phone"} className={"font-label text-label-md"}>
        {"Số điện thoại"}
      </label>
      <input id={"mob-31-acc-phone"} type={"tel"} className={"w-full rounded-lg border border-border bg-surface px-3.5 py-2 font-mono text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} defaultValue={"0909 412 882"} />
    </div>
  </section>
  <section className={"bg-surface border border-border rounded-xl divide-y divide-border"}>
    <Link href={"/screens/mob-27"} className={"p-4 flex items-center justify-between"}>
      <span className={"font-title text-title-md"}>
        {"Quản lý gói dịch vụ & AI Credit"}
      </span>
      <span className={"material-symbols-outlined text-[18px] text-on-surface-muted"} aria-hidden={"true"}>
        {"chevron_right"}
      </span>
    </Link>
    <Link href={"/screens/mob-24"} className={"p-4 flex items-center justify-between"}>
      <span className={"font-title text-title-md"}>
        {"Địa điểm đã lưu"}
      </span>
      <span className={"material-symbols-outlined text-[18px] text-on-surface-muted"} aria-hidden={"true"}>
        {"chevron_right"}
      </span>
    </Link>
    <Link href={"/screens/mob-07"} className={"p-4 flex items-center justify-between text-error"}>
      <span className={"font-title text-title-md"}>
        {"Đăng xuất"}
      </span>
      <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
        {"logout"}
      </span>
    </Link>
  </section>
</main>

    </div>
  );
}
