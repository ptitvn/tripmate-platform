import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"ui-02"}>

<header className={"h-16 bg-surface border-b border-border px-gutter-lg flex items-center justify-between"}>
  <div className={"flex items-center gap-2.5"}>
    <span className={"w-8 h-8 rounded-md bg-primary text-on-primary flex items-center justify-center"}>
      <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
        {"layers"}
      </span>
    </span>
    <span className={"font-headline text-title-md text-on-surface"}>
      {"TripMate AI • Thư viện Component: Địa điểm & Lịch trình (7)"}
    </span>
  </div>
  <span className={"px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-mono text-label-sm"}>
    {"Figma Handoff"}
  </span>
</header>

<main className={"max-w-[1280px] w-full mx-auto p-gutter-lg grid grid-cols-1 lg:grid-cols-2 gap-gutter-xl"}>
  <section className={"flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-primary uppercase"}>
      {"07. Search & Select Destination • Tìm & chọn địa điểm"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-02-cmp-search-dest"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <h2 id={"ui-02-cmp-search-dest"} className={"font-title text-title-lg text-on-surface"}>
          {"Tìm & chọn địa điểm"}
        </h2>
        <button type={"button"} aria-label={"Đóng hộp thoại"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg flex flex-col gap-3"}>
        <input type={"search"} aria-label={"Tìm tên địa điểm"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Đồi chè Cầu Đất"} />
        <div className={"divide-y divide-border border border-border rounded-lg overflow-hidden"}>
          <button type={"button"} className={"w-full p-3 flex items-center justify-between bg-primary-container/40 text-left"} data-demo-action={"placeholder"}>
            <div>
              <div className={"font-title text-title-md text-on-surface"}>
                {"Đồi chè Cầu Đất"}
              </div>
              <div className={"font-body text-body-md text-on-surface-muted"}>
                {"Xuân Trường, Đà Lạt • 4.7 ★"}
              </div>
            </div>
            <span className={"material-symbols-outlined text-primary"} aria-hidden={"true"}>
              {"check_circle"}
            </span>
          </button>
          <button type={"button"} className={"w-full p-3 flex items-center justify-between hover:bg-background text-left"} data-demo-action={"placeholder"}>
            <div>
              <div className={"font-title text-title-md text-on-surface"}>
                {"Cầu Đất Farm Coffee"}
              </div>
              <div className={"font-body text-body-md text-on-surface-muted"}>
                {"Quán cà phê • Cách 350m"}
              </div>
            </div>
            <span className={"font-label text-label-sm text-primary"}>
              {"Chọn"}
            </span>
          </button>
        </div>
      </div>
    </div>
  </section>
  <section className={"flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-primary uppercase"}>
      {"08. Add Destination to Itinerary • Thêm vào lịch trình"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-02-cmp-add-dest"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <h2 id={"ui-02-cmp-add-dest"} className={"font-title text-title-lg text-on-surface"}>
          {"Thêm địa điểm vào lịch trình"}
        </h2>
        <button type={"button"} aria-label={"Đóng hộp thoại"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg flex flex-col gap-3"}>
        <div className={"p-3 rounded-lg bg-secondary text-on-secondary font-title text-title-md"}>
          {"Hồ Xuân Hương • TP. Đà Lạt"}
        </div>
        <div className={"grid grid-cols-2 gap-3"}>
          <div className={"flex flex-col gap-1.5"}>
            <label htmlFor={"ui-02-ad-day"} className={"font-label text-label-md"}>
              {"Chọn ngày"}
            </label>
            <select id={"ui-02-ad-day"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
              <option>
                {"Ngày 1 (20/12)"}
              </option>
              <option>
                {"Ngày 2 (21/12)"}
              </option>
            </select>
          </div>
          <div className={"flex flex-col gap-1.5"}>
            <label htmlFor={"ui-02-ad-slot"} className={"font-label text-label-md"}>
              {"Buổi"}
            </label>
            <select id={"ui-02-ad-slot"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
              <option>
                {"Chiều (14:00 – 17:00)"}
              </option>
              <option>
                {"Sáng"}
              </option>
              <option>
                {"Tối"}
              </option>
            </select>
          </div>
        </div>
      </div>
      <div className={"px-gutter-lg py-3.5 bg-background border-t border-border flex items-center justify-end gap-3"}>
        <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Hủy"}
        </button>
        <button type={"button"} className={"px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Thêm vào ngày 1"}
        </button>
      </div>
    </div>
  </section>
  <section className={"flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-primary uppercase"}>
      {"09. Select Existing Trip • Chọn chuyến đi có sẵn"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-02-cmp-sel-trip"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <h2 id={"ui-02-cmp-sel-trip"} className={"font-title text-title-lg text-on-surface"}>
          {"Chọn chuyến đi để lưu"}
        </h2>
        <button type={"button"} aria-label={"Đóng hộp thoại"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg flex flex-col gap-2.5"}>
        <label className={"p-3 rounded-lg border-2 border-primary bg-primary-container/20 flex items-center justify-between cursor-pointer"}>
          <div>
            <div className={"font-title text-title-md"}>
              {"Đà Lạt Săn Mây 4N3Đ"}
            </div>
            <div className={"font-mono text-label-sm text-on-surface-muted"}>
              {"20/12 – 23/12/2026 • 5 người"}
            </div>
          </div>
          <input type={"radio"} name={"sel-trip"} className={"text-primary focus:ring-primary"} defaultChecked={true} />
        </label>
        <label className={"p-3 rounded-lg border border-border flex items-center justify-between cursor-pointer"}>
          <div>
            <div className={"font-title text-title-md"}>
              {"Phú Quốc Nghỉ Dưỡng"}
            </div>
            <div className={"font-mono text-label-sm text-on-surface-muted"}>
              {"10/01 – 14/01/2027 • 2 người"}
            </div>
          </div>
          <input type={"radio"} name={"sel-trip"} className={"text-primary focus:ring-primary"} />
        </label>
      </div>
      <div className={"px-gutter-lg py-3.5 bg-background border-t border-border flex items-center justify-between"}>
        <button type={"button"} className={"font-label text-label-md text-primary"} data-demo-action={"placeholder"}>
          {"+ Tạo chuyến đi mới"}
        </button>
        <button type={"button"} className={"px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Tiếp tục"}
        </button>
      </div>
    </div>
  </section>
  <section className={"flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-primary uppercase"}>
      {"10. Add Itinerary Activity • Thêm hoạt động"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-02-cmp-add-act"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <h2 id={"ui-02-cmp-add-act"} className={"font-title text-title-lg text-on-surface"}>
          {"Thêm hoạt động mới"}
        </h2>
        <button type={"button"} aria-label={"Đóng hộp thoại"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg flex flex-col gap-3"}>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"ui-02-aa-title"} className={"font-label text-label-md"}>
            {"Tên hoạt động "}
            <span className={"text-error"}>
              {"*"}
            </span>
          </label>
          <input id={"ui-02-aa-title"} type={"text"} placeholder={"Ví dụ: Ăn tối Lẩu gà lá é Tao Ngộ"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} />
        </div>
        <div className={"grid grid-cols-2 gap-3"}>
          <div className={"flex flex-col gap-1.5"}>
            <label htmlFor={"ui-02-aa-time"} className={"font-label text-label-md"}>
              {"Giờ bắt đầu"}
            </label>
            <input id={"ui-02-aa-time"} type={"text"} className={"rounded-md border border-border bg-background px-3 py-2 font-mono text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"18:30"} />
          </div>
          <div className={"flex flex-col gap-1.5"}>
            <label htmlFor={"ui-02-aa-cost"} className={"font-label text-label-md"}>
              {"Chi phí dự kiến"}
            </label>
            <input id={"ui-02-aa-cost"} type={"text"} className={"rounded-md border border-border bg-background px-3 py-2 font-mono text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"450.000₫"} />
          </div>
        </div>
      </div>
      <div className={"px-gutter-lg py-3.5 bg-background border-t border-border flex items-center justify-end gap-3"}>
        <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Hủy"}
        </button>
        <button type={"button"} className={"px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Lưu hoạt động"}
        </button>
      </div>
    </div>
  </section>
  <section className={"flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-primary uppercase"}>
      {"11. Edit Itinerary Activity • Sửa hoạt động"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-02-cmp-edit-act"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <h2 id={"ui-02-cmp-edit-act"} className={"font-title text-title-lg text-on-surface"}>
          {"Chỉnh sửa hoạt động"}
        </h2>
        <button type={"button"} aria-label={"Đóng hộp thoại"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg flex flex-col gap-3"}>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"ui-02-ea-title"} className={"font-label text-label-md"}>
            {"Tên hoạt động"}
          </label>
          <input id={"ui-02-ea-title"} type={"text"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Tham quan Thung lũng Tình Yêu"} />
        </div>
        <div className={"flex flex-col gap-1.5"}>
          <label htmlFor={"ui-02-ea-note"} className={"font-label text-label-md"}>
            {"Ghi chú di chuyển"}
          </label>
          <input id={"ui-02-ea-note"} type={"text"} className={"rounded-md border border-border bg-background px-3 py-2 text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Mua vé combo xe điện tại cổng chính"} />
        </div>
      </div>
      <div className={"px-gutter-lg py-3.5 bg-background border-t border-border flex items-center justify-between"}>
        <button type={"button"} className={"font-label text-label-md text-error"} data-demo-action={"placeholder"}>
          {"Xóa hoạt động"}
        </button>
        <div className={"flex gap-2"}>
          <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface font-label text-label-md"} data-demo-action={"placeholder"}>
            {"Hủy"}
          </button>
          <button type={"button"} className={"px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
            {"Cập nhật"}
          </button>
        </div>
      </div>
    </div>
  </section>
  <section className={"flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-error uppercase"}>
      {"12. Delete Itinerary Activity • Xóa hoạt động"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-02-cmp-del-act"} className={"bg-surface border border-border rounded-xl shadow-lg overflow-hidden"}>
      <div className={"px-gutter-lg py-4 border-b border-border flex items-center justify-between"}>
        <h2 id={"ui-02-cmp-del-act"} className={"font-title text-title-lg text-error"}>
          {"Xóa hoạt động khỏi Ngày 2?"}
        </h2>
        <button type={"button"} aria-label={"Đóng hộp thoại"} className={"w-8 h-8 rounded-md hover:bg-background flex items-center justify-center text-on-surface-muted"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg"}>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Hoạt động "}
          <strong>
            {"\"Tham quan Thung lũng Tình Yêu (09:00)\""}
          </strong>
          {" sẽ bị gỡ khỏi lịch trình ngày 2."}
        </p>
      </div>
      <div className={"px-gutter-lg py-3.5 bg-background border-t border-border flex items-center justify-end gap-3"}>
        <button type={"button"} className={"px-4 py-2 rounded-md border border-border bg-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Hủy"}
        </button>
        <button type={"button"} className={"px-4 py-2 rounded-md bg-error text-on-error font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Xác nhận xóa"}
        </button>
      </div>
    </div>
  </section>
  <section className={"lg:col-span-2 flex flex-col gap-2"}>
    <span className={"font-mono text-label-sm text-primary uppercase"}>
      {"13. View Destination Photographs • Lightbox thư viện ảnh"}
    </span>
    <div role={"dialog"} aria-modal={"true"} aria-labelledby={"ui-02-cmp-photo-modal"} className={"bg-on-surface text-on-primary rounded-xl shadow-lg overflow-hidden"}>
      <div className={"px-gutter-lg py-3.5 border-b border-on-primary/15 flex items-center justify-between"}>
        <h2 id={"ui-02-cmp-photo-modal"} className={"font-title text-title-md"}>
          {"Đà Lạt • Ảnh 1 / 6"}
        </h2>
        <button type={"button"} aria-label={"Đóng trình xem ảnh"} className={"w-8 h-8 rounded-md hover:bg-on-primary/10 flex items-center justify-center"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
            {"close"}
          </span>
        </button>
      </div>
      <div className={"p-gutter-lg grid grid-cols-1 md:grid-cols-12 gap-4 items-center"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Toàn cảnh đồi thông Đà Lạt"} className={"md:col-span-8 w-full h-56 object-cover rounded-lg"} loading={"lazy"} decoding={"async"} />
        <div className={"md:col-span-4 grid grid-cols-2 gap-2"}>
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Ảnh thu nhỏ 1"} className={"w-full h-24 object-cover rounded border-2 border-primary"} loading={"lazy"} decoding={"async"} />
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrA_fuKEAGyiw5BWY8FhNNvlnoyuJex4nhnQkVhcYLDmqR4YSbj7kQNGXBBeoeGt9MrFxAQx6osnJZxt4ED4Iue0YRatDpYyPdmJer3u3OhPkVTyjQx9NTupPWk46adQurD4qTU_I2_vCGAdNxgy5mHi8T-zHGBS_frcN7j144CxEi1MEjdG6I6BHuAdIGcX8-urLYcXAQFDUWmAkPVYK4GIz6EtABF2Qf4K25sKM5CDvWf1bfkc"} alt={"Ảnh thu nhỏ 2"} className={"w-full h-24 object-cover rounded opacity-70"} loading={"lazy"} decoding={"async"} />
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrAgWRnRW6e8BzgSc-kjmjT2WwyXhYuPTxjYft95XEXSypntPfPsRcyk8niuw1NGM00LDWlcJfu1QBRuajzyXbVA7Id2yIg06SOjSSChlk4B2b4LmkbSCjX6UcztDMJbVdpmbKPoNWZljOawx56ZzCUEKBwMEk9KXhBTA3MCClN3xHHhaOLjQAs5BmemPujl2Bf6qB3hkr3OLRcbt2QlTKCo-_4IQH7lwOwsa_IS0AakmlhVsg"} alt={"Ảnh thu nhỏ 3"} className={"w-full h-24 object-cover rounded opacity-70"} loading={"lazy"} decoding={"async"} />
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrC6dFO2g00WzzHkDkwv_2LL6d-hEDpk8TAfrWDrzeEq_x82VYo5Cz7DqmffF0E6n_6jgiRvSHyGPwmOBJnAJZNYYNncimGRLCL4nNgjmAKSltGJ1x-a3FsJCCjmYvTu0pmv3TBTIYZ1EBzQ17awXCw5dd2xnHXq4xVrrZ5GjtNx11ZmGqDYXm_7w4W0wRo4o0LZUZ2VF6wGRT3FoaqBMlmwxktdY4DBo-z5qqFGBO_OV6rCrWiX"} alt={"Ảnh thu nhỏ 4"} className={"w-full h-24 object-cover rounded opacity-70"} loading={"lazy"} decoding={"async"} />
        </div>
      </div>
    </div>
  </section>
</main>

    </div>
  );
}
