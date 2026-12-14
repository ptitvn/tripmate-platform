import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"05"}>
<div className={"bg-surface border-b border-border"}>
  <div className={"max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-3 flex items-center justify-between gap-gutter-md overflow-x-auto"}>
    <div className={"flex items-center gap-gutter-lg shrink-0"}>
      <button type={"button"} className={"flex flex-col items-center gap-1 pb-2 border-b-2 border-primary text-primary"} data-demo-action={"placeholder"}>
        <span className={"material-symbols-outlined text-[22px]"} aria-hidden={"true"}>
          {"apps"}
        </span>
        <span className={"font-label text-label-md whitespace-nowrap"}>
          {"Tất cả"}
        </span>
      </button>
      <button type={"button"} className={"flex flex-col items-center gap-1 pb-2 border-b-2 border-transparent text-on-surface-muted hover:text-on-surface"} data-demo-action={"placeholder"}>
        <span className={"material-symbols-outlined text-[22px]"} aria-hidden={"true"}>
          {"landscape"}
        </span>
        <span className={"font-label text-label-md whitespace-nowrap"}>
          {"Núi & Săn mây"}
        </span>
      </button>
      <button type={"button"} className={"flex flex-col items-center gap-1 pb-2 border-b-2 border-transparent text-on-surface-muted hover:text-on-surface"} data-demo-action={"placeholder"}>
        <span className={"material-symbols-outlined text-[22px]"} aria-hidden={"true"}>
          {"beach_access"}
        </span>
        <span className={"font-label text-label-md whitespace-nowrap"}>
          {"Biển đảo"}
        </span>
      </button>
      <button type={"button"} className={"flex flex-col items-center gap-1 pb-2 border-b-2 border-transparent text-on-surface-muted hover:text-on-surface"} data-demo-action={"placeholder"}>
        <span className={"material-symbols-outlined text-[22px]"} aria-hidden={"true"}>
          {"temple_buddhist"}
        </span>
        <span className={"font-label text-label-md whitespace-nowrap"}>
          {"Văn hóa & Di sản"}
        </span>
      </button>
      <button type={"button"} className={"flex flex-col items-center gap-1 pb-2 border-b-2 border-transparent text-on-surface-muted hover:text-on-surface"} data-demo-action={"placeholder"}>
        <span className={"material-symbols-outlined text-[22px]"} aria-hidden={"true"}>
          {"restaurant"}
        </span>
        <span className={"font-label text-label-md whitespace-nowrap"}>
          {"Ẩm thực bản địa"}
        </span>
      </button>
      <button type={"button"} className={"flex flex-col items-center gap-1 pb-2 border-b-2 border-transparent text-on-surface-muted hover:text-on-surface"} data-demo-action={"placeholder"}>
        <span className={"material-symbols-outlined text-[22px]"} aria-hidden={"true"}>
          {"camping"}
        </span>
        <span className={"font-label text-label-md whitespace-nowrap"}>
          {"Cắm trại"}
        </span>
      </button>
    </div>
    <Link href={"/map"} className={"inline-flex items-center gap-2 px-gutter-md py-2 rounded-full bg-secondary text-on-secondary hover:bg-primary-container font-label text-label-md shrink-0"}>
      <span className={"material-symbols-outlined text-[18px] text-primary"} aria-hidden={"true"}>
        {"map"}
      </span>
      <span>
        {"Mở chế độ Bản đồ"}
      </span>
    </Link>
  </div>
</div>

<main className={"flex-1 max-w-[1280px] w-full mx-auto px-gutter-md lg:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl"}>
  <section className={"flex flex-col gap-gutter-md"}>
    <div className={"flex flex-col md:flex-row md:items-end justify-between gap-gutter-md"}>
      <div className={"flex flex-col gap-1"}>
        <h1 className={"font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface"} data-design-text-token={"headline-lg"}>
          {"\n            Khám phá điểm đến tại Việt Nam\n          "}
        </h1>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"\n            Chọn địa điểm yêu thích để xem thông tin chi tiết hoặc thêm thẳng vào lịch trình nhóm.\n          "}
        </p>
      </div>
      <div className={"inline-flex items-center gap-1 p-1 rounded-md bg-surface border border-border self-start"}>
        <button type={"button"} id={"05-btn-state-ready"} className={"px-3 py-1.5 rounded-sm bg-secondary text-on-secondary font-label text-label-md"} data-ui-action={"setExploreState"} data-ui-target={"ready"}>
          {"Kết quả (6)"}
        </button>
        <button type={"button"} id={"05-btn-state-loading"} className={"px-3 py-1.5 rounded-sm text-on-surface-muted hover:text-on-surface font-label text-label-md"} data-ui-action={"setExploreState"} data-ui-target={"loading"}>
          {"Đang tải"}
        </button>
        <button type={"button"} id={"05-btn-state-empty"} className={"px-3 py-1.5 rounded-sm text-on-surface-muted hover:text-on-surface font-label text-label-md"} data-ui-action={"setExploreState"} data-ui-target={"empty"}>
          {"Trống"}
        </button>
      </div>
    </div>
    <div className={"bg-surface border border-border rounded-xl p-gutter-md grid grid-cols-1 md:grid-cols-12 gap-gutter-sm"}>
      <div className={"md:col-span-6 relative flex items-center"}>
        <span className={"material-symbols-outlined text-[20px] text-on-surface-muted absolute left-3 pointer-events-none"} aria-hidden={"true"}>
          {"search"}
        </span>
        <input type={"search"} placeholder={"Tìm thành phố, điểm tham quan, quán cà phê..."} className={"w-full pl-10 pr-gutter-md py-2.5 rounded-md bg-background border border-border text-on-surface placeholder:text-on-surface-muted font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} />
      </div>
      <div className={"md:col-span-3"}>
        <select aria-label={"Tỉnh / Thành phố"} className={"w-full px-gutter-md py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
          <option>
            {"Tất cả tỉnh thành"}
          </option>
          <option>
            {"Lâm Đồng (Đà Lạt)"}
          </option>
          <option>
            {"Đà Nẵng"}
          </option>
          <option>
            {"Hà Giang"}
          </option>
          <option>
            {"Kiên Giang (Phú Quốc)"}
          </option>
          <option>
            {"Quảng Nam (Hội An)"}
          </option>
        </select>
      </div>
      <div className={"md:col-span-3"}>
        <select aria-label={"Sắp xếp"} className={"w-full px-gutter-md py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
          <option>
            {"Phổ biến nhất"}
          </option>
          <option>
            {"Đánh giá cao nhất"}
          </option>
          <option>
            {"Chi phí tiết kiệm"}
          </option>
        </select>
      </div>
    </div>
  </section>
  <section id={"05-explore-ready"} className={"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch"}>
    <article className={"group bg-surface border border-border rounded-xl overflow-hidden hover:border-primary transition-colors duration-state-change flex flex-col h-full"}>
      <div className={"aspect-[4/3] relative overflow-hidden"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đồi chè Cầu Đất và hồ Xuân Hương Đà Lạt"} className={"w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter"} loading={"lazy"} decoding={"async"} />
        <button type={"button"} aria-label={"Lưu Đà Lạt vào yêu thích"} className={"absolute top-3 right-3 w-9 h-9 rounded-full bg-surface text-on-surface border border-border flex items-center justify-center hover:text-primary"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
            {"favorite"}
          </span>
        </button>
        <span className={"absolute top-3 left-3 px-2.5 py-1 rounded-full bg-surface text-on-surface font-label text-label-md"}>
          {"Thiên nhiên"}
        </span>
      </div>
      <div className={"p-gutter-lg flex flex-col justify-between gap-gutter-md flex-1"}>
        <div className={"flex flex-col gap-1"}>
          <div className={"flex items-center justify-between gap-2"}>
            <h2 className={"font-title text-title-lg text-on-surface"}>
              {"Đồi chè Cầu Đất"}
            </h2>
            <span className={"inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent-container text-on-accent-container font-label text-label-md tabular-nums"}>
              <span className={"material-symbols-outlined text-[14px]"} aria-hidden={"true"}>
                {"star"}
              </span>
              {" 4.9\n              "}
            </span>
          </div>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Đà Lạt, Lâm Đồng • Tháng 11 – 3"}
          </p>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Săn mây bình minh trên đồi chè xanh mướt và thưởng thức cà phê giữa rừng thông."}
          </p>
        </div>
        <div className={"pt-gutter-sm border-t border-border flex items-center justify-between gap-2"}>
          <Link href={"/explore/destination"} className={"font-label text-label-lg text-primary hover:text-primary-hover"}>
            {"Xem chi tiết"}
          </Link>
          <Link href={"/itinerary"} className={"px-3 py-1.5 rounded-md bg-secondary text-on-secondary font-label text-label-md hover:bg-primary-container"}>
            {"+ Thêm vào lịch trình"}
          </Link>
        </div>
      </div>
    </article>
    <article className={"group bg-surface border border-border rounded-xl overflow-hidden hover:border-primary transition-colors duration-state-change flex flex-col h-full"}>
      <div className={"aspect-[4/3] relative overflow-hidden"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrA_fuKEAGyiw5BWY8FhNNvlnoyuJex4nhnQkVhcYLDmqR4YSbj7kQNGXBBeoeGt9MrFxAQx6osnJZxt4ED4Iue0YRatDpYyPdmJer3u3OhPkVTyjQx9NTupPWk46adQurD4qTU_I2_vCGAdNxgy5mHi8T-zHGBS_frcN7j144CxEi1MEjdG6I6BHuAdIGcX8-urLYcXAQFDUWmAkPVYK4GIz6EtABF2Qf4K25sKM5CDvWf1bfkc"} alt={"Đèo Mã Pí Lèng Hà Giang"} className={"w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter"} loading={"lazy"} decoding={"async"} />
        <button type={"button"} aria-label={"Lưu Hà Giang vào yêu thích"} className={"absolute top-3 right-3 w-9 h-9 rounded-full bg-surface text-on-surface border border-border flex items-center justify-center hover:text-primary"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
            {"favorite"}
          </span>
        </button>
        <span className={"absolute top-3 left-3 px-2.5 py-1 rounded-full bg-surface text-on-surface font-label text-label-md"}>
          {"Khám phá"}
        </span>
      </div>
      <div className={"p-gutter-lg flex flex-col justify-between gap-gutter-md flex-1"}>
        <div className={"flex flex-col gap-1"}>
          <div className={"flex items-center justify-between gap-2"}>
            <h2 className={"font-title text-title-lg text-on-surface"}>
              {"Đèo Mã Pí Lèng"}
            </h2>
            <span className={"inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent-container text-on-accent-container font-label text-label-md tabular-nums"}>
              <span className={"material-symbols-outlined text-[14px]"} aria-hidden={"true"}>
                {"star"}
              </span>
              {" 4.9\n              "}
            </span>
          </div>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Mèo Vạc, Hà Giang • Tháng 9 – 11"}
          </p>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Tứ đại đỉnh đèo hùng vĩ nhìn xuống hẻm vực Tu Sản và dòng sông Nho Quế."}
          </p>
        </div>
        <div className={"pt-gutter-sm border-t border-border flex items-center justify-between gap-2"}>
          <Link href={"/explore/destination"} className={"font-label text-label-lg text-primary hover:text-primary-hover"}>
            {"Xem chi tiết"}
          </Link>
          <Link href={"/itinerary"} className={"px-3 py-1.5 rounded-md bg-secondary text-on-secondary font-label text-label-md hover:bg-primary-container"}>
            {"+ Thêm vào lịch trình"}
          </Link>
        </div>
      </div>
    </article>
    <article className={"group bg-surface border border-border rounded-xl overflow-hidden hover:border-primary transition-colors duration-state-change flex flex-col h-full"}>
      <div className={"aspect-[4/3] relative overflow-hidden"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrAgWRnRW6e8BzgSc-kjmjT2WwyXhYuPTxjYft95XEXSypntPfPsRcyk8niuw1NGM00LDWlcJfu1QBRuajzyXbVA7Id2yIg06SOjSSChlk4B2b4LmkbSCjX6UcztDMJbVdpmbKPoNWZljOawx56ZzCUEKBwMEk9KXhBTA3MCClN3xHHhaOLjQAs5BmemPujl2Bf6qB3hkr3OLRcbt2QlTKCo-_4IQH7lwOwsa_IS0AakmlhVsg"} alt={"Phố cổ Hội An"} className={"w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter"} loading={"lazy"} decoding={"async"} />
        <button type={"button"} aria-label={"Lưu Hội An vào yêu thích"} className={"absolute top-3 right-3 w-9 h-9 rounded-full bg-surface text-on-surface border border-border flex items-center justify-center hover:text-primary"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
            {"favorite"}
          </span>
        </button>
        <span className={"absolute top-3 left-3 px-2.5 py-1 rounded-full bg-surface text-on-surface font-label text-label-md"}>
          {"Văn hóa"}
        </span>
      </div>
      <div className={"p-gutter-lg flex flex-col justify-between gap-gutter-md flex-1"}>
        <div className={"flex flex-col gap-1"}>
          <div className={"flex items-center justify-between gap-2"}>
            <h2 className={"font-title text-title-lg text-on-surface"}>
              {"Phố cổ Hội An"}
            </h2>
            <span className={"inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent-container text-on-accent-container font-label text-label-md tabular-nums"}>
              <span className={"material-symbols-outlined text-[14px]"} aria-hidden={"true"}>
                {"star"}
              </span>
              {" 4.9\n              "}
            </span>
          </div>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Hội An, Quảng Nam • Tháng 2 – 5"}
          </p>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Kiến trúc cổ kính, thả đèn hoa đăng trên sông Hoài và ẩm thực cao lầu trứ danh."}
          </p>
        </div>
        <div className={"pt-gutter-sm border-t border-border flex items-center justify-between gap-2"}>
          <Link href={"/explore/destination"} className={"font-label text-label-lg text-primary hover:text-primary-hover"}>
            {"Xem chi tiết"}
          </Link>
          <Link href={"/itinerary"} className={"px-3 py-1.5 rounded-md bg-secondary text-on-secondary font-label text-label-md hover:bg-primary-container"}>
            {"+ Thêm vào lịch trình"}
          </Link>
        </div>
      </div>
    </article>
    <article className={"group bg-surface border border-border rounded-xl overflow-hidden hover:border-primary transition-colors duration-state-change flex flex-col h-full"}>
      <div className={"aspect-[4/3] relative overflow-hidden"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCWeok-rMCmXSFW01UWkz2BjKPxRWRpCPlk2DVPFSeJf1PHh9nHGhbcNUoITWddReyEyffRM6MKRyL1APq4GFOCzbqVUt55LNpg1vYKL45Oq4xTdaXpoFG6OQZDOZ8UcgMBc1haV9FWvQQxDaBB5p9rcInh_c2-2A73kRbBv31duKFZnyaiLrKhfE5uczzTZLmoEdP3mPDHA_lc_5Tb3ahL3ePyy4_QuuznS5YyNM-i06ax11s"} alt={"Bãi biển Mỹ Khê Đà Nẵng"} className={"w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter"} loading={"lazy"} decoding={"async"} />
        <button type={"button"} aria-label={"Lưu Đà Nẵng vào yêu thích"} className={"absolute top-3 right-3 w-9 h-9 rounded-full bg-surface text-on-surface border border-border flex items-center justify-center hover:text-primary"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
            {"favorite"}
          </span>
        </button>
        <span className={"absolute top-3 left-3 px-2.5 py-1 rounded-full bg-surface text-on-surface font-label text-label-md"}>
          {"Biển & Ẩm thực"}
        </span>
      </div>
      <div className={"p-gutter-lg flex flex-col justify-between gap-gutter-md flex-1"}>
        <div className={"flex flex-col gap-1"}>
          <div className={"flex items-center justify-between gap-2"}>
            <h2 className={"font-title text-title-lg text-on-surface"}>
              {"Bán đảo Sơn Trà"}
            </h2>
            <span className={"inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent-container text-on-accent-container font-label text-label-md tabular-nums"}>
              <span className={"material-symbols-outlined text-[14px]"} aria-hidden={"true"}>
                {"star"}
              </span>
              {" 4.8\n              "}
            </span>
          </div>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Đà Nẵng • Tháng 3 – 8"}
          </p>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Tắm biển Mỹ Khê buổi sáng, thăm chùa Linh Ứng và ngắm toàn cảnh thành phố."}
          </p>
        </div>
        <div className={"pt-gutter-sm border-t border-border flex items-center justify-between gap-2"}>
          <Link href={"/explore/destination"} className={"font-label text-label-lg text-primary hover:text-primary-hover"}>
            {"Xem chi tiết"}
          </Link>
          <Link href={"/itinerary"} className={"px-3 py-1.5 rounded-md bg-secondary text-on-secondary font-label text-label-md hover:bg-primary-container"}>
            {"+ Thêm vào lịch trình"}
          </Link>
        </div>
      </div>
    </article>
    <article className={"group bg-surface border border-border rounded-xl overflow-hidden hover:border-primary transition-colors duration-state-change flex flex-col h-full"}>
      <div className={"aspect-[4/3] relative overflow-hidden"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrC6dFO2g00WzzHkDkwv_2LL6d-hEDpk8TAfrWDrzeEq_x82VYo5Cz7DqmffF0E6n_6jgiRvSHyGPwmOBJnAJZNYYNncimGRLCL4nNgjmAKSltGJ1x-a3FsJCCjmYvTu0pmv3TBTIYZ1EBzQ17awXCw5dd2xnHXq4xVrrZ5GjtNx11ZmGqDYXm_7w4W0wRo4o0LZUZ2VF6wGRT3FoaqBMlmwxktdY4DBo-z5qqFGBO_OV6rCrWiX"} alt={"Đảo Phú Quốc"} className={"w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter"} loading={"lazy"} decoding={"async"} />
        <button type={"button"} aria-label={"Lưu Phú Quốc vào yêu thích"} className={"absolute top-3 right-3 w-9 h-9 rounded-full bg-surface text-on-surface border border-border flex items-center justify-center hover:text-primary"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
            {"favorite"}
          </span>
        </button>
        <span className={"absolute top-3 left-3 px-2.5 py-1 rounded-full bg-surface text-on-surface font-label text-label-md"}>
          {"Biển đảo"}
        </span>
      </div>
      <div className={"p-gutter-lg flex flex-col justify-between gap-gutter-md flex-1"}>
        <div className={"flex flex-col gap-1"}>
          <div className={"flex items-center justify-between gap-2"}>
            <h2 className={"font-title text-title-lg text-on-surface"}>
              {"Quần đảo An Thới"}
            </h2>
            <span className={"inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent-container text-on-accent-container font-label text-label-md tabular-nums"}>
              <span className={"material-symbols-outlined text-[14px]"} aria-hidden={"true"}>
                {"star"}
              </span>
              {" 4.7\n              "}
            </span>
          </div>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Phú Quốc, Kiên Giang • Tháng 11 – 4"}
          </p>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Cano tham quan các đảo nhỏ, lặn ngắm san hô và ngắm hoàng hôn trên biển."}
          </p>
        </div>
        <div className={"pt-gutter-sm border-t border-border flex items-center justify-between gap-2"}>
          <Link href={"/explore/destination"} className={"font-label text-label-lg text-primary hover:text-primary-hover"}>
            {"Xem chi tiết"}
          </Link>
          <Link href={"/itinerary"} className={"px-3 py-1.5 rounded-md bg-secondary text-on-secondary font-label text-label-md hover:bg-primary-container"}>
            {"+ Thêm vào lịch trình"}
          </Link>
        </div>
      </div>
    </article>
    <article className={"group bg-surface border border-border rounded-xl overflow-hidden hover:border-primary transition-colors duration-state-change flex flex-col h-full"}>
      <div className={"aspect-[4/3] relative overflow-hidden"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrD2uCg0WLAQS3rKhwcUst-MPIMaGO9x2sw05nxC1-1ZRcBQABo8a4rFlHh3IRZ2IimmoKS1tdulY9lD3BxsiZmS1i-bczD0HIXBh9jL9omk61_yh67Mj_SB8AbZoBpuz8JpQuMiKFv5sqIk1pr0khL4hBlknrBvEz2deP0ITdBg4lFb24X9DIuYBDdW3tu1z1dmFXWw1E3bEHRG37_WlmvKOisESPlBmq6FwXCwLHA3Uco7puAzvg"} alt={"Vịnh Nha Trang"} className={"w-full h-full object-cover group-hover:scale-105 transition-transform duration-surface-enter"} loading={"lazy"} decoding={"async"} />
        <button type={"button"} aria-label={"Lưu Nha Trang vào yêu thích"} className={"absolute top-3 right-3 w-9 h-9 rounded-full bg-surface text-on-surface border border-border flex items-center justify-center hover:text-primary"} data-demo-action={"placeholder"}>
          <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
            {"favorite"}
          </span>
        </button>
        <span className={"absolute top-3 left-3 px-2.5 py-1 rounded-full bg-surface text-on-surface font-label text-label-md"}>
          {"Nghỉ dưỡng"}
        </span>
      </div>
      <div className={"p-gutter-lg flex flex-col justify-between gap-gutter-md flex-1"}>
        <div className={"flex flex-col gap-1"}>
          <div className={"flex items-center justify-between gap-2"}>
            <h2 className={"font-title text-title-lg text-on-surface"}>
              {"Vịnh Nha Trang"}
            </h2>
            <span className={"inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent-container text-on-accent-container font-label text-label-md tabular-nums"}>
              <span className={"material-symbols-outlined text-[14px]"} aria-hidden={"true"}>
                {"star"}
              </span>
              {" 4.8\n              "}
            </span>
          </div>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Nha Trang, Khánh Hòa • Tháng 1 – 8"}
          </p>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Dạo đường biển Trần Phú, thưởng thức bánh căn hải sản và tắm bùn khoáng."}
          </p>
        </div>
        <div className={"pt-gutter-sm border-t border-border flex items-center justify-between gap-2"}>
          <Link href={"/explore/destination"} className={"font-label text-label-lg text-primary hover:text-primary-hover"}>
            {"Xem chi tiết"}
          </Link>
          <Link href={"/itinerary"} className={"px-3 py-1.5 rounded-md bg-secondary text-on-secondary font-label text-label-md hover:bg-primary-container"}>
            {"+ Thêm vào lịch trình"}
          </Link>
        </div>
      </div>
    </article>
  </section>
  <section id={"05-explore-loading"} className={"hidden grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg"}>
    <div className={"bg-surface border border-border rounded-xl overflow-hidden animate-pulse"}>
      <div className={"aspect-[4/3] bg-border"}></div>
      <div className={"p-gutter-lg flex flex-col gap-3"}>
        <div className={"h-5 bg-border rounded-sm w-2/3"}></div>
        <div className={"h-4 bg-border rounded-sm w-1/2"}></div>
        <div className={"h-4 bg-border rounded-sm w-full"}></div>
      </div>
    </div>
    <div className={"bg-surface border border-border rounded-xl overflow-hidden animate-pulse"}>
      <div className={"aspect-[4/3] bg-border"}></div>
      <div className={"p-gutter-lg flex flex-col gap-3"}>
        <div className={"h-5 bg-border rounded-sm w-2/3"}></div>
        <div className={"h-4 bg-border rounded-sm w-1/2"}></div>
        <div className={"h-4 bg-border rounded-sm w-full"}></div>
      </div>
    </div>
    <div className={"bg-surface border border-border rounded-xl overflow-hidden animate-pulse"}>
      <div className={"aspect-[4/3] bg-border"}></div>
      <div className={"p-gutter-lg flex flex-col gap-3"}>
        <div className={"h-5 bg-border rounded-sm w-2/3"}></div>
        <div className={"h-4 bg-border rounded-sm w-1/2"}></div>
        <div className={"h-4 bg-border rounded-sm w-full"}></div>
      </div>
    </div>
  </section>
  <section id={"05-explore-empty"} className={"hidden bg-surface border border-border rounded-xl p-gutter-xl text-center flex flex-col items-center justify-center gap-gutter-md py-16"}>
    <span className={"w-14 h-14 rounded-full bg-secondary text-primary flex items-center justify-center"}>
      <span className={"material-symbols-outlined text-[28px]"} aria-hidden={"true"}>
        {"travel_explore"}
      </span>
    </span>
    <div className={"max-w-md flex flex-col gap-1"}>
      <h2 className={"font-headline text-headline-sm text-on-surface"}>
        {"Không tìm thấy địa điểm phù hợp"}
      </h2>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Hãy thử xóa bớt bộ lọc tỉnh thành hoặc tìm kiếm với từ khóa rộng hơn như Đà Lạt, Hội An, Phú Quốc."}
      </p>
    </div>
    <button type={"button"} className={"px-gutter-lg py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"} data-ui-action={"setExploreState"} data-ui-target={"ready"}>
      {"\n        Đặt lại bộ lọc\n      "}
    </button>
  </section>
</main>
</div>
  );
}
