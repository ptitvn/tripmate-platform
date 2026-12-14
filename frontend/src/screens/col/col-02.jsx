import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"col-02"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl max-w-[1040px] w-full mx-auto flex flex-col gap-gutter-lg"}>
    <div>
      <h1 className={"font-headline text-headline-md text-on-surface"}>
        {"Mời bạn đồng hành vào Đà Lạt 4N3Đ"}
      </h1>
      <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
        {"Gửi lời mời qua email hoặc chia sẻ liên kết tham gia để cùng chỉnh sửa lịch trình và chia chi phí."}
      </p>
    </div>
    <div className={"grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start"}>
      <section className={"lg:col-span-7 bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-lg"}>
        <form className={"flex flex-col gap-gutter-md"} data-demo-action={"form"} data-show-id={"col-02-invite-sent-banner"}>
          <div>
            <label htmlFor={"col-02-invite-email"} className={"block font-label text-label-md text-on-surface mb-1.5"}>
              {"Email thành viên"}
            </label>
            <input id={"col-02-invite-email"} type={"email"} placeholder={"nhap.email@gmail.com"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"khanhlinh.hcm@gmail.com"} />
          </div>
          <div>
            <span className={"block font-label text-label-md text-on-surface mb-2"}>
              {"Vai trò trong chuyến đi"}
            </span>
            <div className={"grid grid-cols-1 sm:grid-cols-2 gap-3"}>
              <label className={"flex items-start gap-3 p-3.5 rounded-lg border-2 border-primary bg-surface-subtle cursor-pointer"}>
                <input type={"radio"} name={"role"} className={"mt-0.5 text-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"editor"} defaultChecked={true} />
                <div>
                  <p className={"font-title text-title-md text-on-surface"}>
                    {"Biên tập viên"}
                  </p>
                  <p className={"font-body text-body-md text-on-surface-muted mt-0.5"}>
                    {"Thêm địa điểm, bình chọn, chỉnh sửa lịch trình và ghi chi tiêu nhóm."}
                  </p>
                </div>
              </label>
              <label className={"flex items-start gap-3 p-3.5 rounded-lg border border-border bg-surface hover:bg-background cursor-pointer"}>
                <input type={"radio"} name={"role"} className={"mt-0.5 text-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"viewer"} />
                <div>
                  <p className={"font-title text-title-md text-on-surface"}>
                    {"Chỉ xem"}
                  </p>
                  <p className={"font-body text-body-md text-on-surface-muted mt-0.5"}>
                    {"Xem lịch trình, bản đồ và bảng chi tiêu nhưng không thể chỉnh sửa."}
                  </p>
                </div>
              </label>
            </div>
          </div>
          <div>
            <label htmlFor={"col-02-invite-note"} className={"block font-label text-label-md text-on-surface mb-1.5"}>
              {"Lời nhắn kèm theo (tuỳ chọn)"}
            </label>
            <textarea id={"col-02-invite-note"} rows={"3"} placeholder={"Nhắn bạn bè vài dòng..."} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Mình đã tạo sẵn khung lịch trình Đà Lạt 4N3Đ, bạn vào xem và bình chọn quán ăn nhé!"} />
          </div>
          <div className={"flex flex-wrap items-center justify-end gap-3 pt-2"}>
            <Link href={"/screens/col-01"} className={"px-4 py-2.5 rounded-md border border-border bg-surface text-on-surface hover:bg-background font-label text-label-lg"}>
              {"Huỷ"}
            </Link>
            <button type={"submit"} className={"inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
              <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
                {"send"}
              </span>
              <span>
                {"Gửi lời mời qua email"}
              </span>
            </button>
          </div>
          <div id={"col-02-invite-sent-banner"} className={"hidden rounded-lg bg-success-container text-on-success-container p-3 flex items-center justify-between gap-3"}>
            <span className={"font-label text-label-md"}>
              {"Đã gửi lời mời thành công!"}
            </span>
            <Link href={"/screens/col-03"} className={"font-label text-label-md underline"}>
              {"Xem trang chấp nhận lời mời →"}
            </Link>
          </div>
        </form>
      </section>
      <div className={"lg:col-span-5 flex flex-col gap-gutter-lg"}>
        <section className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
          <div className={"flex items-center justify-between"}>
            <h2 className={"font-title text-title-lg text-on-surface"}>
              {"Chia sẻ liên kết mời"}
            </h2>
            <span className={"px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
              {"Hiệu lực 7 ngày"}
            </span>
          </div>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Bất kỳ ai có liên kết này đều có thể gửi yêu cầu tham gia với quyền Chỉ xem."}
          </p>
          <div className={"flex items-center gap-2"}>
            <input type={"text"} readOnly={true} aria-label={"Liên kết mời tham gia"} className={"flex-1 px-3 py-2 rounded-md bg-background border border-border font-mono text-mono-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"https://tripmate.ai/join/DL4N3D-8K2M"} />
            <button type={"button"} className={"inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-secondary text-on-secondary hover:bg-primary-container font-label text-label-md shrink-0"} data-demo-action={"placeholder"}>
              <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
                {"content_copy"}
              </span>
              <span>
                {"Sao chép"}
              </span>
            </button>
          </div>
          <div className={"flex items-center gap-3 p-3 rounded-lg bg-background border border-border"}>
            <div className={"w-16 h-16 rounded-md bg-surface border border-border flex items-center justify-center shrink-0"}>
              <span className={"material-symbols-outlined text-[36px] text-on-surface"} aria-hidden={"true"}>
                {"qr_code_2"}
              </span>
            </div>
            <div>
              <p className={"font-label text-label-lg text-on-surface"}>
                {"Mã QR nhóm Đà Lạt 4N3Đ"}
              </p>
              <p className={"font-body text-body-md text-on-surface-muted"}>
                {"Quét trực tiếp khi họp nhóm để vào ngay không gian chuyến đi."}
              </p>
            </div>
          </div>
        </section>
        <section className={"bg-surface border border-border rounded-xl overflow-hidden"}>
          <div className={"p-gutter-md border-b border-border flex items-center justify-between"}>
            <h2 className={"font-title text-title-md text-on-surface"}>
              {"Lời mời đang chờ (2)"}
            </h2>
          </div>
          <div className={"divide-y divide-border"}>
            <div className={"p-gutter-md flex items-center justify-between gap-3"}>
              <div className={"min-w-0"}>
                <p className={"font-label text-label-lg text-on-surface truncate"}>
                  {"ngochien.vnu@gmail.com"}
                </p>
                <p className={"font-body text-body-md text-on-surface-muted"}>
                  {"Biên tập viên • Gửi 2 giờ trước"}
                </p>
              </div>
              <span className={"px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm shrink-0"}>
                {"Chờ xác nhận"}
              </span>
            </div>
            <div className={"p-gutter-md flex items-center justify-between gap-3"}>
              <div className={"min-w-0"}>
                <p className={"font-label text-label-lg text-on-surface truncate"}>
                  {"tuananh.kiet@gmail.com"}
                </p>
                <p className={"font-body text-body-md text-on-surface-muted"}>
                  {"Chỉ xem • Gửi hôm qua"}
                </p>
              </div>
              <button type={"button"} className={"font-label text-label-md text-primary hover:underline shrink-0"} data-demo-action={"placeholder"}>
                {"Gửi lại"}
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  </main>
</div>

    </div>
  );
}
