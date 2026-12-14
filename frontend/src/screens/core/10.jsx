import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"10"}>







<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-xl max-w-[1200px] w-full mx-auto"}>
    <section className={"flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"}>
      <div className={"flex flex-col gap-1"}>
        <h1 className={"font-headline text-headline-lg-mobile lg:text-headline-md text-on-surface"} data-design-text-token={"headline-md"}>
          {"\n            Chào Minh Anh, sẵn sàng cho hành trình Đà Lạt chưa?\n          "}
        </h1>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"\n            Còn 9 ngày nữa khởi hành • Nhóm 4 người đã chốt 75% lịch trình.\n          "}
        </p>
      </div>
      <div className={"flex flex-wrap items-center gap-gutter-sm shrink-0"}>
        <Link href={"/ai-planner"} className={"inline-flex items-center justify-center gap-2 px-gutter-md py-2.5 rounded-md bg-secondary text-on-secondary hover:bg-primary-container font-label text-label-lg"}>
          <span className={"material-symbols-outlined text-[18px] text-primary"} aria-hidden={"true"}>
            {"auto_awesome"}
          </span>
          <span>
            {"Lên lịch bằng AI"}
          </span>
        </Link>
        <Link href={"/trips/new"} className={"inline-flex items-center justify-center gap-2 px-gutter-md py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
          <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
            {"add"}
          </span>
          <span>
            {"Tạo chuyến đi mới"}
          </span>
        </Link>
      </div>
    </section>
    <section className={"grid grid-cols-2 lg:grid-cols-4 gap-gutter-md"}>
      <div className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-md text-on-surface-muted"}>
          {"Đếm ngược khởi hành"}
        </span>
        <span className={"font-headline text-headline-sm text-primary tabular-nums"}>
          {"9 ngày"}
        </span>
        <span className={"font-body text-body-md text-on-surface-muted"}>
          {"Đà Lạt • 18/12/2026"}
        </span>
      </div>
      <div className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-md text-on-surface-muted"}>
          {"Tiến độ lịch trình"}
        </span>
        <span className={"font-headline text-headline-sm text-on-surface tabular-nums"}>
          {"14 / 18 điểm"}
        </span>
        <span className={"font-body text-body-md text-primary"}>
          {"Đã hoàn tất 75%"}
        </span>
      </div>
      <div className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-md text-on-surface-muted"}>
          {"Ngân sách nhóm"}
        </span>
        <span className={"font-mono text-headline-sm text-on-surface tabular-nums"}>
          {"4.850.000₫"}
        </span>
        <span className={"font-body text-body-md text-on-surface-muted tabular-nums"}>
          {"57% của 8.500.000₫"}
        </span>
      </div>
      <div className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-md text-on-surface-muted"}>
          {"Số dư chia tiền"}
        </span>
        <span className={"font-mono text-headline-sm text-on-surface tabular-nums"}>
          {"-12.500₫"}
        </span>
        <span className={"font-body text-body-md text-on-surface-muted"}>
          {"Gần như đã cân bằng"}
        </span>
      </div>
    </section>
    <section className={"grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg"}>
      <article className={"lg:col-span-8 bg-surface border border-border rounded-xl overflow-hidden grid grid-cols-1 sm:grid-cols-12 shadow-sm"}>
        <div className={"sm:col-span-5 h-56 sm:h-auto relative"}>
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Chuyến đi Đà Lạt mùa thu"} className={"w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
          <span className={"absolute top-3 left-3 px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-md"}>
            {"Còn 9 ngày"}
          </span>
        </div>
        <div className={"sm:col-span-7 p-gutter-lg flex flex-col justify-between gap-gutter-md"}>
          <div className={"flex flex-col gap-gutter-sm"}>
            <div className={"flex items-center justify-between gap-2"}>
              <span className={"font-label text-label-md text-primary"}>
                {"Chuyến đi sắp tới"}
              </span>
              <div className={"flex items-center -space-x-2"}>
                <img src={"https://lh3.googleusercontent.com/aida/ALJJyrD4NLQHt559AeNUSxi78X2x-Nhz9_bmIBgGvjxLmt8dE5RxJChnaluPfkD5U3n8b4lDgUCmu6itJPdlo-FfOBZTzxfNqCkkbbxibibDs2oWw0wM2Qc3ulk16hgmgbvuBRiKd639Pm_0KQPnIRKarJkE5XFi-sSNbrh63O1Kzvao2qX0AjeJ5iau1MBHUA38kTFL7Tfs3bmOTMqHqxfXmC8bW1ep00SUHP4CtDWs3mP0TWN946k"} alt={"Minh Anh"} className={"w-7 h-7 rounded-full object-cover border-2 border-surface"} loading={"lazy"} decoding={"async"} />
                <span className={"w-7 h-7 rounded-full bg-secondary text-on-secondary font-label text-label-md flex items-center justify-center border-2 border-surface"}>
                  {"TV"}
                </span>
                <span className={"w-7 h-7 rounded-full bg-secondary text-on-secondary font-label text-label-md flex items-center justify-center border-2 border-surface"}>
                  {"HN"}
                </span>
                <span className={"w-7 h-7 rounded-full bg-background text-on-surface-muted font-label text-label-md flex items-center justify-center border-2 border-surface"}>
                  {"+1"}
                </span>
              </div>
            </div>
            <h2 className={"font-headline text-headline-sm text-on-surface"}>
              {"Đà Lạt 4N3Đ cùng nhóm Đại học"}
            </h2>
            <p className={"font-body text-body-md text-on-surface-muted tabular-nums"}>
              {"18/12/2026 – 21/12/2026 • Lâm Đồng"}
            </p>
            <div className={"grid grid-cols-2 gap-gutter-md pt-2"}>
              <div className={"flex flex-col gap-1"}>
                <div className={"flex items-center justify-between font-label text-label-md"}>
                  <span className={"text-on-surface-muted"}>
                    {"Lịch trình"}
                  </span>
                  <span className={"text-on-surface tabular-nums"}>
                    {"75%"}
                  </span>
                </div>
                <div className={"h-2 rounded-full bg-background overflow-hidden"}>
                  <div className={"h-full bg-primary rounded-full w-3/4"}></div>
                </div>
              </div>
              <div className={"flex flex-col gap-1"}>
                <div className={"flex items-center justify-between font-label text-label-md"}>
                  <span className={"text-on-surface-muted"}>
                    {"Đã chi"}
                  </span>
                  <span className={"text-primary tabular-nums"}>
                    {"4.85M / 8.5M"}
                  </span>
                </div>
                <div className={"h-2 rounded-full bg-background overflow-hidden"}>
                  <div className={"h-full bg-accent rounded-full w-[57%]"}></div>
                </div>
              </div>
            </div>
          </div>
          <div className={"flex flex-wrap items-center gap-gutter-sm pt-2 border-t border-border"}>
            <Link href={"/itinerary"} className={"px-gutter-md py-2 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md"}>
              {"Mở lịch trình"}
            </Link>
            <Link href={"/map"} className={"px-gutter-md py-2 rounded-md bg-surface border border-border text-on-surface hover:border-primary font-label text-label-md"}>
              {"Bản đồ"}
            </Link>
            <Link href={"/budget"} className={"px-gutter-md py-2 rounded-md bg-surface border border-border text-on-surface hover:border-primary font-label text-label-md"}>
              {"Ngân sách"}
            </Link>
          </div>
        </div>
      </article>
      <div className={"lg:col-span-4 bg-secondary border border-border rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-md"}>
        <div className={"flex flex-col gap-gutter-sm"}>
          <div className={"flex items-center justify-between"}>
            <span className={"w-10 h-10 rounded-md bg-primary text-on-primary flex items-center justify-center"}>
              <span className={"material-symbols-outlined text-[22px]"} aria-hidden={"true"}>
                {"auto_awesome"}
              </span>
            </span>
            <span className={"px-2.5 py-1 rounded-full bg-surface text-on-surface font-mono text-mono-md tabular-nums"}>
              {"12 lượt AI"}
            </span>
          </div>
          <h2 className={"font-title text-title-lg text-on-secondary"}>
            {"AI Travel Planner"}
          </h2>
          <p className={"font-body text-body-md text-on-secondary"}>
            {"\n              Cần gợi ý lịch trình mới cho Tết Dương lịch? Để AI lập kế hoạch theo ngân sách và gu của bạn.\n            "}
          </p>
          <div className={"flex flex-wrap gap-1.5 pt-1"}>
            <span className={"px-2.5 py-1 rounded-full bg-surface text-on-surface font-label text-label-sm"}>
              {"Hà Giang 3N2Đ"}
            </span>
            <span className={"px-2.5 py-1 rounded-full bg-surface text-on-surface font-label text-label-sm"}>
              {"Phú Quốc nghỉ dưỡng"}
            </span>
          </div>
        </div>
        <Link href={"/ai-planner"} className={"w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
          <span>
            {"Tạo lịch trình AI ngay"}
          </span>
        </Link>
      </div>
    </section>
    <section className={"flex flex-col gap-gutter-md"}>
      <div className={"flex items-center justify-between"}>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Chuyến đi của tôi (3)"}
        </h2>
        <Link href={"/itinerary"} className={"font-label text-label-lg text-primary hover:text-primary-hover"}>
          {"Xem tất cả"}
        </Link>
      </div>
      <div className={"grid grid-cols-1 md:grid-cols-3 gap-gutter-lg"}>
        <Link href={"/itinerary"} className={"bg-surface border border-border rounded-xl overflow-hidden hover:border-primary transition-colors duration-state-change"}>
          <div className={"h-36 relative"}>
            <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đà Lạt"} className={"w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
            <span className={"absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-md"}>
              {"Sắp tới"}
            </span>
          </div>
          <div className={"p-gutter-md flex flex-col gap-1"}>
            <h3 className={"font-title text-title-md text-on-surface"}>
              {"Đà Lạt 4N3Đ cùng nhóm Đại học"}
            </h3>
            <p className={"font-body text-body-md text-on-surface-muted tabular-nums"}>
              {"18/12 – 21/12/2026 • 4 thành viên"}
            </p>
          </div>
        </Link>
        <Link href={"/itinerary"} className={"bg-surface border border-border rounded-xl overflow-hidden hover:border-primary transition-colors duration-state-change"}>
          <div className={"h-36 relative"}>
            <img src={"https://lh3.googleusercontent.com/aida/ALJJyrAgWRnRW6e8BzgSc-kjmjT2WwyXhYuPTxjYft95XEXSypntPfPsRcyk8niuw1NGM00LDWlcJfu1QBRuajzyXbVA7Id2yIg06SOjSSChlk4B2b4LmkbSCjX6UcztDMJbVdpmbKPoNWZljOawx56ZzCUEKBwMEk9KXhBTA3MCClN3xHHhaOLjQAs5BmemPujl2Bf6qB3hkr3OLRcbt2QlTKCo-_4IQH7lwOwsa_IS0AakmlhVsg"} alt={"Hội An"} className={"w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
            <span className={"absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-md"}>
              {"Bản nháp"}
            </span>
          </div>
          <div className={"p-gutter-md flex flex-col gap-1"}>
            <h3 className={"font-title text-title-md text-on-surface"}>
              {"Đà Nẵng – Hội An Tết 2027"}
            </h3>
            <p className={"font-body text-body-md text-on-surface-muted tabular-nums"}>
              {"Chưa chốt ngày • 2 thành viên"}
            </p>
          </div>
        </Link>
        <Link href={"/itinerary"} className={"bg-surface border border-border rounded-xl overflow-hidden hover:border-primary transition-colors duration-state-change"}>
          <div className={"h-36 relative"}>
            <img src={"https://lh3.googleusercontent.com/aida/ALJJyrC6dFO2g00WzzHkDkwv_2LL6d-hEDpk8TAfrWDrzeEq_x82VYo5Cz7DqmffF0E6n_6jgiRvSHyGPwmOBJnAJZNYYNncimGRLCL4nNgjmAKSltGJ1x-a3FsJCCjmYvTu0pmv3TBTIYZ1EBzQ17awXCw5dd2xnHXq4xVrrZ5GjtNx11ZmGqDYXm_7w4W0wRo4o0LZUZ2VF6wGRT3FoaqBMlmwxktdY4DBo-z5qqFGBO_OV6rCrWiX"} alt={"Phú Quốc"} className={"w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
            <span className={"absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-background text-on-surface-muted font-label text-label-md border border-border"}>
              {"Đã hoàn thành"}
            </span>
          </div>
          <div className={"p-gutter-md flex flex-col gap-1"}>
            <h3 className={"font-title text-title-md text-on-surface"}>
              {"Phú Quốc nghỉ dưỡng hè"}
            </h3>
            <p className={"font-body text-body-md text-on-surface-muted tabular-nums"}>
              {"10/07 – 13/07/2026 • 6 thành viên"}
            </p>
          </div>
        </Link>
      </div>
    </section>
    <section className={"grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg"}>
      <div className={"lg:col-span-7 bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Hoạt động gần đây"}
        </h2>
        <ul className={"flex flex-col gap-gutter-sm"}>
          <li className={"p-3 rounded-lg bg-background border border-border flex items-center justify-between gap-2"}>
            <div className={"flex items-center gap-3"}>
              <span className={"w-9 h-9 rounded-md bg-secondary text-primary flex items-center justify-center shrink-0"}>
                <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
                  {"receipt_long"}
                </span>
              </span>
              <div>
                <p className={"font-label text-label-lg text-on-surface"}>
                  {"Thảo Vy đã thêm chi phí Homestay Rừng Thông"}
                </p>
                <p className={"font-body text-body-md text-on-surface-muted tabular-nums"}>
                  {"2.400.000₫ • Chia đều 4 người"}
                </p>
              </div>
            </div>
            <span className={"font-label text-label-md text-on-surface-muted shrink-0"}>
              {"15 phút trước"}
            </span>
          </li>
          <li className={"p-3 rounded-lg bg-background border border-border flex items-center justify-between gap-2"}>
            <div className={"flex items-center gap-3"}>
              <span className={"w-9 h-9 rounded-md bg-secondary text-primary flex items-center justify-center shrink-0"}>
                <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
                  {"edit_calendar"}
                </span>
              </span>
              <div>
                <p className={"font-label text-label-lg text-on-surface"}>
                  {"Bạn đã cập nhật lịch trình Ngày 2 – Đồi chè Cầu Đất"}
                </p>
                <p className={"font-body text-body-md text-on-surface-muted"}>
                  {"Chuyến đi Đà Lạt 4N3Đ"}
                </p>
              </div>
            </div>
            <span className={"font-label text-label-md text-on-surface-muted shrink-0"}>
              {"2 giờ trước"}
            </span>
          </li>
        </ul>
      </div>
      <div className={"lg:col-span-5 bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Gợi ý điểm đến mới"}
        </h2>
        <div className={"flex flex-col gap-gutter-sm"}>
          <Link href={"/explore/destination"} className={"p-3 rounded-lg bg-background border border-border hover:border-primary flex items-center gap-3"}>
            <img src={"https://lh3.googleusercontent.com/aida/ALJJyrA_fuKEAGyiw5BWY8FhNNvlnoyuJex4nhnQkVhcYLDmqR4YSbj7kQNGXBBeoeGt9MrFxAQx6osnJZxt4ED4Iue0YRatDpYyPdmJer3u3OhPkVTyjQx9NTupPWk46adQurD4qTU_I2_vCGAdNxgy5mHi8T-zHGBS_frcN7j144CxEi1MEjdG6I6BHuAdIGcX8-urLYcXAQFDUWmAkPVYK4GIz6EtABF2Qf4K25sKM5CDvWf1bfkc"} alt={"Hà Giang"} className={"w-14 h-14 rounded-md object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
            <div className={"min-w-0"}>
              <p className={"font-label text-label-lg text-on-surface"}>
                {"Hà Giang Loop"}
              </p>
              <p className={"font-body text-body-md text-on-surface-muted"}>
                {"Mùa hoa tam giác mạch đang nở"}
              </p>
            </div>
          </Link>
          <Link href={"/explore/destination"} className={"p-3 rounded-lg bg-background border border-border hover:border-primary flex items-center gap-3"}>
            <img src={"https://lh3.googleusercontent.com/aida/ALJJyrD2uCg0WLAQS3rKhwcUst-MPIMaGO9x2sw05nxC1-1ZRcBQABo8a4rFlHh3IRZ2IimmoKS1tdulY9lD3BxsiZmS1i-bczD0HIXBh9jL9omk61_yh67Mj_SB8AbZoBpuz8JpQuMiKFv5sqIk1pr0khL4hBlknrBvEz2deP0ITdBg4lFb24X9DIuYBDdW3tu1z1dmFXWw1E3bEHRG37_WlmvKOisESPlBmq6FwXCwLHA3Uco7puAzvg"} alt={"Nha Trang"} className={"w-14 h-14 rounded-md object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
            <div className={"min-w-0"}>
              <p className={"font-label text-label-lg text-on-surface"}>
                {"Vịnh Nha Trang"}
              </p>
              <p className={"font-body text-body-md text-on-surface-muted"}>
                {"Phù hợp cho chuyến đi 3N2Đ"}
              </p>
            </div>
          </Link>
        </div>
      </div>
    </section>
  </main>
</div>

    </div>
  );
}
