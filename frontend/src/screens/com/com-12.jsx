import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex items-center justify-center p-gutter-md"} data-screen={"com-12"}>

<div className={"w-full max-w-lg bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"} role={"dialog"} aria-modal={"true"} aria-labelledby={"com-12-report-title"}>
  <div className={"flex items-start justify-between gap-3"}>
    <div className={"flex items-center gap-3"}>
      <span className={"w-10 h-10 rounded-full bg-error-container text-error flex items-center justify-center shrink-0"}>
        <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
          {"flag"}
        </span>
      </span>
      <div>
        <h1 id={"com-12-report-title"} className={"font-title text-title-lg text-on-surface"}>
          {"Báo cáo nội dung không phù hợp"}
        </h1>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Giúp cộng đồng TripMate AI luôn an toàn và đáng tin cậy."}
        </p>
      </div>
    </div>
    <Link href={"/screens/com-03"} aria-label={"Đóng hộp thoại"} className={"p-1 text-on-surface-muted hover:text-on-surface"}>
      <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
        {"close"}
      </span>
    </Link>
  </div>
  <div className={"flex flex-col gap-2"}>
    <span className={"font-label text-label-md text-on-surface"}>
      {"Lý do báo cáo"}
    </span>
    <label className={"flex items-center gap-3 p-3 rounded-lg bg-background border border-border cursor-pointer"}>
      <input type={"radio"} name={"reason"} className={"text-primary focus:ring-primary"} defaultChecked={true} />
      <span className={"font-body text-body-md text-on-surface"}>
        {"Thông tin sai lệch, giá cả hoặc địa điểm không có thật"}
      </span>
    </label>
    <label className={"flex items-center gap-3 p-3 rounded-lg bg-background border border-border cursor-pointer"}>
      <input type={"radio"} name={"reason"} className={"text-primary focus:ring-primary"} />
      <span className={"font-body text-body-md text-on-surface"}>
        {"Quảng cáo rác, lừa đảo hoặc liên kết độc hại"}
      </span>
    </label>
    <label className={"flex items-center gap-3 p-3 rounded-lg bg-background border border-border cursor-pointer"}>
      <input type={"radio"} name={"reason"} className={"text-primary focus:ring-primary"} />
      <span className={"font-body text-body-md text-on-surface"}>
        {"Nội dung phản cảm, ngôn từ không phù hợp"}
      </span>
    </label>
    <label className={"flex items-center gap-3 p-3 rounded-lg bg-background border border-border cursor-pointer"}>
      <input type={"radio"} name={"reason"} className={"text-primary focus:ring-primary"} />
      <span className={"font-body text-body-md text-on-surface"}>
        {"Tiết lộ thông tin cá nhân hoặc vi phạm bản quyền"}
      </span>
    </label>
  </div>
  <label className={"flex flex-col gap-1.5"}>
    <span className={"font-label text-label-md text-on-surface"}>
      {"Mô tả chi tiết (tuỳ chọn)"}
    </span>
    <textarea rows={"3"} placeholder={"Cung cấp thêm thông tin để đội ngũ kiểm duyệt xử lý nhanh hơn..."} className={"px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={""} />
  </label>
  <div className={"flex items-center justify-end gap-2 pt-2"}>
    <Link href={"/screens/com-03"} className={"px-4 py-2.5 rounded-md border border-border bg-surface text-on-surface font-label text-label-md"}>
      {"Huỷ bỏ"}
    </Link>
    <Link href={"/community"} className={"px-4 py-2.5 rounded-md bg-error text-on-error font-label text-label-md"}>
      {"Gửi báo cáo"}
    </Link>
  </div>
</div>

    </div>
  );
}
