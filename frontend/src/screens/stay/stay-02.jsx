import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"stay-02"}>



<main className={"flex-1 max-w-[1200px] w-full mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg"}>
  <section className={"bg-surface border border-border rounded-xl p-gutter-md"}>
    <form className={"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2.5"} data-demo-action={"form"}>
      <div className={"lg:col-span-2"}>
        <label htmlFor={"stay-02-s-dest"} className={"block font-label text-label-sm text-on-surface-muted mb-1"}>
          {"Điểm đến"}
        </label>
        <input id={"stay-02-s-dest"} type={"text"} className={"w-full px-3 py-2 rounded-md bg-background border border-border font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Đà Lạt, Lâm Đồng"} />
      </div>
      <div>
        <label htmlFor={"stay-02-s-in"} className={"block font-label text-label-sm text-on-surface-muted mb-1"}>
          {"Nhận phòng"}
        </label>
        <input id={"stay-02-s-in"} type={"date"} className={"w-full px-2.5 py-2 rounded-md bg-background border border-border font-mono text-label-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"2026-12-18"} />
      </div>
      <div>
        <label htmlFor={"stay-02-s-out"} className={"block font-label text-label-sm text-on-surface-muted mb-1"}>
          {"Trả phòng"}
        </label>
        <input id={"stay-02-s-out"} type={"date"} className={"w-full px-2.5 py-2 rounded-md bg-background border border-border font-mono text-label-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"2026-12-21"} />
      </div>
      <div>
        <label htmlFor={"stay-02-s-guests"} className={"block font-label text-label-sm text-on-surface-muted mb-1"}>
          {"Khách & Phòng"}
        </label>
        <select id={"stay-02-s-guests"} className={"w-full px-2.5 py-2 rounded-md bg-background border border-border font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"4 NL, 0 TE • 2 phòng"}>
          <option>
            {"4 NL, 0 TE • 2 phòng"}
          </option>
          <option>
            {"2 NL, 0 TE • 1 phòng"}
          </option>
          <option>
            {"2 NL, 2 TE • 2 phòng"}
          </option>
        </select>
      </div>
      <div>
        <label htmlFor={"stay-02-s-type"} className={"block font-label text-label-sm text-on-surface-muted mb-1"}>
          {"Loại hình"}
        </label>
        <select id={"stay-02-s-type"} className={"w-full px-2.5 py-2 rounded-md bg-background border border-border font-body text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Tất cả loại hình"}>
          <option>
            {"Tất cả loại hình"}
          </option>
          <option>
            {"Homestay"}
          </option>
          <option>
            {"Khách sạn"}
          </option>
          <option>
            {"Resort"}
          </option>
          <option>
            {"Căn hộ"}
          </option>
        </select>
      </div>
      <div className={"flex items-end"}>
        <button type={"submit"} className={"w-full py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"}>
          {"Tìm kiếm"}
        </button>
      </div>
    </form>
  </section>
  <div className={"p-gutter-md rounded-xl bg-secondary border border-border flex items-start gap-3"}>
    <span className={"material-symbols-outlined text-[20px] text-primary shrink-0 mt-0.5"} aria-hidden={"true"}>
      {"info"}
    </span>
    <p className={"font-body text-body-md text-on-secondary"}>
      {"TripMate AI kết nối bạn tới Booking.com, Agoda và Traveloka. Việc kiểm tra phòng trống, giá trực tiếp, thanh toán và huỷ phòng được thực hiện tại nền tảng đối tác."}
    </p>
  </div>
  <div className={"grid grid-cols-1 md:grid-cols-3 gap-gutter-lg"}>
    <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"LengKeng Homestay Đà Lạt"} className={"w-full h-44 object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"p-gutter-md flex-1 flex flex-col justify-between gap-3"}>
        <div>
          <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
            {"Homestay • Phường 3"}
          </span>
          <h2 className={"font-title text-title-lg text-on-surface mt-1.5"}>
            {"LengKeng Homestay Đồi Thông"}
          </h2>
          <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
            {"Phù hợp nhóm 4 người • Gần khu vực đồi thông yên tĩnh."}
          </p>
        </div>
        <Link href={"/screens/stay-04"} className={"w-full text-center py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"}>
          {"Chọn nền tảng đặt phòng"}
        </Link>
      </div>
    </article>
    <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrD2uCg0WLAQS3rKhwcUst-MPIMaGO9x2sw05nxC1-1ZRcBQABo8a4rFlHh3IRZ2IimmoKS1tdulY9lD3BxsiZmS1i-bczD0HIXBh9jL9omk61_yh67Mj_SB8AbZoBpuz8JpQuMiKFv5sqIk1pr0khL4hBlknrBvEz2deP0ITdBg4lFb24X9DIuYBDdW3tu1z1dmFXWw1E3bEHRG37_WlmvKOisESPlBmq6FwXCwLHA3Uco7puAzvg"} alt={"Ana Mandara Villas Dalat"} className={"w-full h-44 object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"p-gutter-md flex-1 flex flex-col justify-between gap-3"}>
        <div>
          <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
            {"Resort • Lê Lai"}
          </span>
          <h2 className={"font-title text-title-lg text-on-surface mt-1.5"}>
            {"Ana Mandara Villas Resort"}
          </h2>
          <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
            {"Biệt thự cổ điển giữa rừng thông, có khu vườn rộng."}
          </p>
        </div>
        <Link href={"/screens/stay-04"} className={"w-full text-center py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"}>
          {"Chọn nền tảng đặt phòng"}
        </Link>
      </div>
    </article>
    <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCWeok-rMCmXSFW01UWkz2BjKPxRWRpCPlk2DVPFSeJf1PHh9nHGhbcNUoITWddReyEyffRM6MKRyL1APq4GFOCzbqVUt55LNpg1vYKL45Oq4xTdaXpoFG6OQZDOZ8UcgMBc1haV9FWvQQxDaBB5p9rcInh_c2-2A73kRbBv31duKFZnyaiLrKhfE5uczzTZLmoEdP3mPDHA_lc_5Tb3ahL3ePyy4_QuuznS5YyNM-i06ax11s"} alt={"Khách sạn Golf Valley Đà Lạt"} className={"w-full h-44 object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"p-gutter-md flex-1 flex flex-col justify-between gap-3"}>
        <div>
          <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
            {"Khách sạn • Trung tâm"}
          </span>
          <h2 className={"font-title text-title-lg text-on-surface mt-1.5"}>
            {"Golf Valley Hotel Đà Lạt"}
          </h2>
          <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
            {"Cách Hồ Xuân Hương 5 phút đi bộ, thuận tiện di chuyển."}
          </p>
        </div>
        <Link href={"/screens/stay-04"} className={"w-full text-center py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"}>
          {"Chọn nền tảng đặt phòng"}
        </Link>
      </div>
    </article>
  </div>
</main>

    </div>
  );
}
