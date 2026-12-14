import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"adm-28"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1240px] w-full mx-auto"}>
    <div className={"flex flex-wrap gap-2 border-b border-border pb-3"}>
      <Link href={"/screens/adm-28"} className={"px-3.5 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"}>
        {"Cấu hình chung"}
      </Link>
      <Link href={"/screens/adm-29"} className={"px-3.5 py-2 rounded-md bg-surface border border-border text-on-surface font-label text-label-md"}>
        {"Feature Flags"}
      </Link>
      <Link href={"/screens/adm-30"} className={"px-3.5 py-2 rounded-md bg-surface border border-border text-on-surface font-label text-label-md"}>
        {"Chế độ bảo trì"}
      </Link>
    </div>
    <section className={"grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg"}>
      <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-4"}>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Khóa tích hợp & Biến môi trường (Đã che)"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Khóa bí mật được lưu trong Secret Manager và không hiển thị nguyên văn trên giao diện."}
        </p>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"adm-28-cfg-ai-key"} className={"font-label text-label-md text-on-surface"}>
            {"AI Provider Key"}
          </label>
          <input id={"adm-28-cfg-ai-key"} type={"text"} readOnly={true} className={"rounded-md border border-border bg-background px-3 py-2 font-mono text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"sk-live-****9f2a"} />
        </div>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"adm-28-cfg-maps-key"} className={"font-label text-label-md text-on-surface"}>
            {"Google Maps Browser Key"}
          </label>
          <input id={"adm-28-cfg-maps-key"} type={"text"} readOnly={true} className={"rounded-md border border-border bg-background px-3 py-2 font-mono text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"AIzaSy****_x9Q"} />
        </div>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"adm-28-cfg-webhook"} className={"font-label text-label-md text-on-surface"}>
            {"VietQR Webhook Secret"}
          </label>
          <input id={"adm-28-cfg-webhook"} type={"text"} readOnly={true} className={"rounded-md border border-border bg-background px-3 py-2 font-mono text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"whsec_****4b1e"} />
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-4"}>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Giới hạn vận hành & Lưu trữ"}
        </h2>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"adm-28-cfg-rate"} className={"font-label text-label-md text-on-surface"}>
            {"Giới hạn AI tối đa / người dùng / giờ"}
          </label>
          <input id={"adm-28-cfg-rate"} type={"number"} className={"rounded-md border border-border bg-background px-3 py-2 font-mono text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"20"} />
        </div>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"adm-28-cfg-upload"} className={"font-label text-label-md text-on-surface"}>
            {"Dung lượng tệp đính kèm tối đa (MB)"}
          </label>
          <input id={"adm-28-cfg-upload"} type={"number"} className={"rounded-md border border-border bg-background px-3 py-2 font-mono text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"15"} />
        </div>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"adm-28-cfg-db"} className={"font-label text-label-md text-on-surface"}>
            {"Chuỗi kết nối Read-Replica (Đã che)"}
          </label>
          <input id={"adm-28-cfg-db"} type={"text"} readOnly={true} className={"rounded-md border border-border bg-background px-3 py-2 font-mono text-label-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"postgres://tripmate_ro:****@db.internal:5432/prod"} />
        </div>
        <div className={"pt-2 flex justify-end"}>
          <button type={"button"} className={"px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
            {"Lưu cấu hình vận hành"}
          </button>
        </div>
      </article>
    </section>
  </main>
</div>

    </div>
  );
}
