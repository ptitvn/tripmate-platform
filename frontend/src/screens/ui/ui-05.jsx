import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"ui-05"}>

<header className={"h-16 bg-surface border-b border-border px-gutter-lg flex items-center justify-between"}>
  <div className={"flex items-center gap-2.5"}>
    <span className={"w-8 h-8 rounded-md bg-primary text-on-primary flex items-center justify-center"}>
      <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
        {"layers"}
      </span>
    </span>
    <span className={"font-headline text-title-md text-on-surface"}>
      {"TripMate AI • Thư viện Component: Cộng tác & Cộng đồng (7)"}
    </span>
  </div>
  <span className={"px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-mono text-label-sm"}>
    {"Figma Handoff"}
  </span>
</header>

<main className={"max-w-[1280px] w-full mx-auto p-gutter-lg grid grid-cols-1 lg:grid-cols-2 gap-gutter-xl"}>
  <section className={"flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-primary uppercase"}>
      {"26. Invite Group Member • Mời thành viên nhóm"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-05-cmp-invite"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <h2 id={"ui-05-cmp-invite"} className={"font-title text-title-lg text-on-surface"}>
          {"Mời bạn đồng hành"}
        </h2>
        <button type={"button"} aria-label={"Đóng hộp thoại"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg flex flex-col gap-3"}>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"ui-05-inv-email"} className={"font-label text-label-md"}>
            {"Email người được mời "}
            <span className={"text-error"}>
              {"*"}
            </span>
          </label>
          <input id={"ui-05-inv-email"} type={"email"} placeholder={"banbe@gmail.com"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} />
        </div>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"ui-05-inv-role"} className={"font-label text-label-md"}>
            {"Vai trò trong chuyến đi"}
          </label>
          <select id={"ui-05-inv-role"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
            <option>
              {"Biên tập viên (Chỉnh sửa lịch trình & chi tiêu)"}
            </option>
            <option>
              {"Người xem (Chỉ xem lịch trình)"}
            </option>
          </select>
        </div>
      </div>
      <div className={"px-gutter-lg py-3.5 bg-background border-t border-border flex items-center justify-end gap-3"}>
        <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Hủy"}
        </button>
        <button type={"button"} className={"px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Gửi lời mời"}
        </button>
      </div>
    </div>
  </section>
  <section className={"flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-primary uppercase"}>
      {"27. Change Member Permissions • Đổi quyền thành viên"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-05-cmp-role"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <h2 id={"ui-05-cmp-role"} className={"font-title text-title-lg text-on-surface"}>
          {"Phân quyền cho Quốc Bảo"}
        </h2>
        <button type={"button"} aria-label={"Đóng hộp thoại"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg flex flex-col gap-2.5"}>
        <label className={"p-3 rounded-lg border-2 border-primary bg-primary-container/20 flex items-start gap-3"}>
          <input type={"radio"} name={"mem-role"} className={"mt-1 text-primary focus:ring-primary"} defaultChecked={true} />
          <div>
            <div className={"font-title text-title-md"}>
              {"Biên tập viên (Editor)"}
            </div>
            <div className={"font-body text-body-md text-on-surface-muted"}>
              {"Thêm địa điểm, sửa lịch trình và ghi chi tiêu nhóm."}
            </div>
          </div>
        </label>
        <label className={"p-3 rounded-lg border border-border flex items-start gap-3"}>
          <input type={"radio"} name={"mem-role"} className={"mt-1 text-primary focus:ring-primary"} />
          <div>
            <div className={"font-title text-title-md"}>
              {"Người xem (Viewer)"}
            </div>
            <div className={"font-body text-body-md text-on-surface-muted"}>
              {"Chỉ xem lịch trình và bình chọn địa điểm."}
            </div>
          </div>
        </label>
      </div>
      <div className={"px-gutter-lg py-3.5 bg-background border-t border-border flex items-center justify-end gap-3"}>
        <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Hủy"}
        </button>
        <button type={"button"} className={"px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Lưu quyền"}
        </button>
      </div>
    </div>
  </section>
  <section className={"flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-error uppercase"}>
      {"28. Remove Member Dialog • Xóa thành viên khỏi nhóm"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-05-cmp-rem-mem"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <h2 id={"ui-05-cmp-rem-mem"} className={"font-title text-title-lg text-error"}>
          {"Xóa Quốc Bảo khỏi chuyến đi?"}
        </h2>
        <button type={"button"} aria-label={"Đóng hộp thoại"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg"}>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Quốc Bảo sẽ không còn quyền xem lịch trình này. Các khoản chi tiêu lịch sử vẫn được giữ nguyên để đối soát công nợ."}
        </p>
      </div>
      <div className={"px-gutter-lg py-3.5 bg-background border-t border-border flex items-center justify-end gap-3"}>
        <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Hủy"}
        </button>
        <button type={"button"} className={"px-4 py-2 rounded-md bg-error text-on-error font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Xóa khỏi nhóm"}
        </button>
      </div>
    </div>
  </section>
  <section className={"flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-primary uppercase"}>
      {"29. Publish Public Itinerary • Xuất bản lịch trình"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-05-cmp-pub"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <h2 id={"ui-05-cmp-pub"} className={"font-title text-title-lg text-on-surface"}>
          {"Xuất bản lên Cộng đồng TripMate"}
        </h2>
        <button type={"button"} aria-label={"Đóng hộp thoại"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg flex flex-col gap-3"}>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Ghi chú cá nhân, thông tin liên hệ khẩn cấp và chi tiêu chi tiết của từng thành viên sẽ được ẩn tự động khi xuất bản."}
        </p>
        <label className={"flex items-center gap-2 font-body text-body-md"}>
          <input type={"checkbox"} className={"rounded border-border text-primary focus:ring-primary"} defaultChecked={true} />
          <span>
            {"Cho phép người khác sao chép lịch trình này"}
          </span>
        </label>
      </div>
      <div className={"px-gutter-lg py-3.5 bg-background border-t border-border flex items-center justify-end gap-3"}>
        <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Xem trước"}
        </button>
        <button type={"button"} className={"px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Xuất bản ngay"}
        </button>
      </div>
    </div>
  </section>
  <section className={"flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-primary uppercase"}>
      {"30. Copy Public Itinerary • Sao chép lịch trình công khai"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-05-cmp-copy-itin"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <h2 id={"ui-05-cmp-copy-itin"} className={"font-title text-title-lg text-on-surface"}>
          {"Dùng lịch trình này cho chuyến đi mới"}
        </h2>
        <button type={"button"} aria-label={"Đóng hộp thoại"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg flex flex-col gap-3"}>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"ui-05-ci-start"} className={"font-label text-label-md"}>
            {"Chọn ngày khởi hành dự kiến"}
          </label>
          <input id={"ui-05-ci-start"} type={"text"} className={"rounded-md border border-border bg-background px-3 py-2 font-mono text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"15/01/2027"} />
        </div>
      </div>
      <div className={"px-gutter-lg py-3.5 bg-background border-t border-border flex items-center justify-end gap-3"}>
        <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Hủy"}
        </button>
        <button type={"button"} className={"px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Sao chép về tài khoản"}
        </button>
      </div>
    </div>
  </section>
  <section className={"flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-primary uppercase"}>
      {"31. Export Itinerary PDF • Xuất PDF (kèm Loading state)"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-05-cmp-pdf"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <h2 id={"ui-05-cmp-pdf"} className={"font-title text-title-lg text-on-surface"}>
          {"Xuất lịch trình ra tệp PDF"}
        </h2>
        <button type={"button"} aria-label={"Đóng hộp thoại"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg flex flex-col gap-2.5"}>
        <label className={"flex items-center gap-2 font-body text-body-md"}>
          <input type={"checkbox"} className={"rounded border-border text-primary"} defaultChecked={true} />
          <span>
            {"Bao gồm chi tiết giờ giấc & địa chỉ"}
          </span>
        </label>
        <label className={"flex items-center gap-2 font-body text-body-md"}>
          <input type={"checkbox"} className={"rounded border-border text-primary"} defaultChecked={true} />
          <span>
            {"Bao gồm tổng kết ngân sách & vé đặt chỗ"}
          </span>
        </label>
      </div>
      <div className={"px-gutter-lg py-3.5 bg-background border-t border-border flex items-center justify-end gap-3"}>
        <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Đóng"}
        </button>
        <button type={"button"} disabled={true} className={"px-4 py-2 rounded-md bg-primary-hover text-on-primary font-label text-label-md inline-flex items-center gap-2 cursor-wait"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[16px] animate-spin"} aria-hidden={"true"}>
            {"progress_activity"}
          </span>
          <span>
            {"Đang tạo tệp PDF..."}
          </span>
        </button>
      </div>
    </div>
  </section>
  <section className={"lg:col-span-2 flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-error uppercase"}>
      {"32. Report Community Content • Báo cáo nội dung vi phạm"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-05-cmp-report"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden max-w-xl"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <h2 id={"ui-05-cmp-report"} className={"font-title text-title-lg text-on-surface"}>
          {"Báo cáo bài viết vi phạm"}
        </h2>
        <button type={"button"} aria-label={"Đóng hộp thoại"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg flex flex-col gap-3"}>
        <label htmlFor={"ui-05-rep-reason"} className={"font-label text-label-md"}>
          {"Lý do báo cáo "}
          <span className={"text-error"}>
            {"*"}
          </span>
        </label>
        <select id={"ui-05-rep-reason"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
          <option>
            {"Spam / Quảng cáo trái phép"}
          </option>
          <option>
            {"Thông tin sai sự thật"}
          </option>
          <option>
            {"Ngôn từ xúc phạm"}
          </option>
        </select>
        <textarea aria-label={"Chi tiết bổ sung"} rows={"2"} placeholder={"Mô tả thêm để đội ngũ kiểm duyệt xử lý nhanh hơn..."} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={""} />
      </div>
      <div className={"px-gutter-lg py-3.5 bg-background border-t border-border flex items-center justify-end gap-3"}>
        <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Hủy"}
        </button>
        <button type={"button"} className={"px-4 py-2 rounded-md bg-error text-on-error font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Gửi báo cáo"}
        </button>
      </div>
    </div>
  </section>
</main>

    </div>
  );
}
