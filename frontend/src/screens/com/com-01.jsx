import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"com-01"}>





<main className={"flex-1 max-w-[1240px] w-full mx-auto p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-xl"}>
  <section className={"relative rounded-xl overflow-hidden border border-border min-h-[300px] flex items-end"}>
    <img src={"https://lh3.googleusercontent.com/aida/ALJJyrClXwE8btIa0jFQ5AXMyu12cFhzCB2FUkcJwLTcVUh6o487KCpSfB5h5zg8CIjbpqQc5_cxfbdzO98LDS02U_KtlFGDKBF8SAfvGRJledW0gYkr4qrBbz2T2GfQ5IKe0JxzliH13ZabrctkK_tpnIpJ8WTi0CHfJtMcVjQKfiSTadGLws6tuxYn16IDUQU2NcO4yA-fcjjKeADA4wVzkccUDXgR5C9UYfY6JN8YNU2rHtCPqZ28jRsKB_iK-c35Ew"} alt={"Cảnh quan du lịch Việt Nam"} className={"absolute inset-0 w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
    <div className={"absolute inset-0 bg-gradient-to-t from-on-surface/90 via-on-surface/65 to-on-surface/25"}></div>
    <div className={"relative z-10 p-gutter-lg lg:p-gutter-xl w-full flex flex-col gap-gutter-md max-w-3xl"}>
      <span className={"self-start px-3 py-1 rounded-full bg-surface text-on-surface font-label text-label-sm"}>
        {"Cộng đồng du lịch Việt Nam"}
      </span>
      <h1 className={"font-headline text-headline-lg-mobile sm:text-headline-lg text-on-primary text-balance"}>
        {"Khám phá lịch trình thực tế & kinh nghiệm từ cộng đồng"}
      </h1>
      <p className={"font-body text-body-md text-on-primary/90 max-w-2xl"}>
        {"Xem lịch trình chi tiết, chi phí ước tính và câu chuyện hành trình hoàn toàn miễn phí. Đăng nhập để sao chép lịch trình về chuyến đi của bạn."}
      </p>
      <form className={"flex flex-col sm:flex-row gap-2 pt-1"} data-next-route={"/screens/com-02"}>
        <input type={"search"} placeholder={"Tìm điểm đến (Đà Lạt, Hà Giang, Phú Quốc...)"} className={"flex-1 px-4 py-2.5 rounded-md bg-surface text-on-surface placeholder:text-on-surface-muted border border-border font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} />
        <button type={"submit"} className={"px-5 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg shrink-0"}>
          {"Tìm lịch trình"}
        </button>
      </form>
    </div>
  </section>
  <section className={"flex items-center gap-2 overflow-x-auto pb-1"}>
    <Link href={"/screens/com-02"} className={"px-3.5 py-2 rounded-full bg-secondary text-on-secondary font-label text-label-md shrink-0"}>
      {"Tất cả chủ đề"}
    </Link>
    <Link href={"/screens/com-02"} className={"px-3.5 py-2 rounded-full bg-surface border border-border text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
      {"Nghỉ dưỡng biển"}
    </Link>
    <Link href={"/screens/com-02"} className={"px-3.5 py-2 rounded-full bg-surface border border-border text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
      {"Phượt & Săn mây"}
    </Link>
    <Link href={"/screens/com-02"} className={"px-3.5 py-2 rounded-full bg-surface border border-border text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
      {"Ẩm thực địa phương"}
    </Link>
    <Link href={"/screens/com-02"} className={"px-3.5 py-2 rounded-full bg-surface border border-border text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
      {"Du lịch tiết kiệm"}
    </Link>
    <Link href={"/screens/com-02"} className={"px-3.5 py-2 rounded-full bg-surface border border-border text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"}>
      {"Gia đình & Trẻ nhỏ"}
    </Link>
  </section>
  <section className={"flex flex-col gap-gutter-md"}>
    <div className={"flex items-center justify-between"}>
      <div>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Lịch trình nổi bật tuần này"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Được cộng đồng sao chép và đánh giá cao nhất."}
        </p>
      </div>
      <Link href={"/screens/com-02"} className={"font-label text-label-lg text-primary hover:underline shrink-0"}>
        {"Xem tất cả"}
      </Link>
    </div>
    <div className={"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch"}>
      <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
        <Link href={"/screens/com-03"} className={"block relative h-48 overflow-hidden"}>
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đà Lạt 4N3Đ"} className={"w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
        </Link>
        <div className={"p-gutter-md flex-1 flex flex-col justify-between gap-3"}>
          <div className={"flex flex-col gap-2"}>
            <div className={"flex items-center justify-between gap-2"}>
              <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
                {"4 ngày 3 đêm"}
              </span>
              <span className={"font-mono text-label-md text-primary tabular-nums"}>
                {"~3.800.000₫/người"}
              </span>
            </div>
            <Link href={"/screens/com-03"} className={"font-title text-title-lg text-on-surface hover:text-primary"}>
              {"Đà Lạt săn mây & Cà phê đồi thông cho nhóm 4 người"}
            </Link>
            <div className={"flex items-center gap-2 pt-1"}>
              <img src={"https://lh3.googleusercontent.com/aida/ALJJyrD4NLQHt559AeNUSxi78X2x-Nhz9_bmIBgGvjxLmt8dE5RxJChnaluPfkD5U3n8b4lDgUCmu6itJPdlo-FfOBZTzxfNqCkkbbxibibDs2oWw0wM2Qc3ulk16hgmgbvuBRiKd639Pm_0KQPnIRKarJkE5XFi-sSNbrh63O1Kzvao2qX0AjeJ5iau1MBHUA38kTFL7Tfs3bmOTMqHqxfXmC8bW1ep00SUHP4CtDWs3mP0TWN946k"} alt={"Minh Anh"} className={"w-7 h-7 rounded-full object-cover"} loading={"lazy"} decoding={"async"} />
              <Link href={"/screens/com-09"} className={"font-label text-label-md text-on-surface hover:underline"}>
                {"Minh Anh"}
              </Link>
              <span className={"font-body text-body-md text-on-surface-muted"}>
                {"• 2 ngày trước"}
              </span>
            </div>
          </div>
          <div className={"flex items-center justify-between pt-3 border-t border-border font-label text-label-md text-on-surface-muted tabular-nums"}>
            <div className={"flex items-center gap-3"}>
              <span className={"inline-flex items-center gap-1"}>
                <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
                  {"favorite"}
                </span>
                {" 284"}
              </span>
              <span className={"inline-flex items-center gap-1"}>
                <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
                  {"chat_bubble"}
                </span>
                {" 36"}
              </span>
              <span className={"inline-flex items-center gap-1"}>
                <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
                  {"bookmark"}
                </span>
                {" 142"}
              </span>
            </div>
            <Link href={"/screens/com-03"} className={"text-primary hover:underline"}>
              {"Xem & Sao chép"}
            </Link>
          </div>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
        <Link href={"/screens/com-03"} className={"block relative h-48 overflow-hidden"}>
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrA_fuKEAGyiw5BWY8FhNNvlnoyuJex4nhnQkVhcYLDmqR4YSbj7kQNGXBBeoeGt9MrFxAQx6osnJZxt4ED4Iue0YRatDpYyPdmJer3u3OhPkVTyjQx9NTupPWk46adQurD4qTU_I2_vCGAdNxgy5mHi8T-zHGBS_frcN7j144CxEi1MEjdG6I6BHuAdIGcX8-urLYcXAQFDUWmAkPVYK4GIz6EtABF2Qf4K25sKM5CDvWf1bfkc"} alt={"Hà Giang Loop 3N2Đ"} className={"w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
        </Link>
        <div className={"p-gutter-md flex-1 flex flex-col justify-between gap-3"}>
          <div className={"flex flex-col gap-2"}>
            <div className={"flex items-center justify-between gap-2"}>
              <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
                {"3 ngày 2 đêm"}
              </span>
              <span className={"font-mono text-label-md text-primary tabular-nums"}>
                {"~4.200.000₫/người"}
              </span>
            </div>
            <Link href={"/screens/com-03"} className={"font-title text-title-lg text-on-surface hover:text-primary"}>
              {"Cung đường Hà Giang: Mã Pí Lèng – Sông Nho Quế bằng xe máy"}
            </Link>
            <div className={"flex items-center gap-2 pt-1"}>
              <span className={"w-7 h-7 rounded-full bg-secondary text-on-secondary font-label text-label-sm flex items-center justify-center"}>
                {"TK"}
              </span>
              <Link href={"/screens/com-09"} className={"font-label text-label-md text-on-surface hover:underline"}>
                {"Tuấn Kiệt"}
              </Link>
              <span className={"font-body text-body-md text-on-surface-muted"}>
                {"• 5 ngày trước"}
              </span>
            </div>
          </div>
          <div className={"flex items-center justify-between pt-3 border-t border-border font-label text-label-md text-on-surface-muted tabular-nums"}>
            <div className={"flex items-center gap-3"}>
              <span className={"inline-flex items-center gap-1"}>
                <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
                  {"favorite"}
                </span>
                {" 419"}
              </span>
              <span className={"inline-flex items-center gap-1"}>
                <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
                  {"chat_bubble"}
                </span>
                {" 58"}
              </span>
              <span className={"inline-flex items-center gap-1"}>
                <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
                  {"bookmark"}
                </span>
                {" 215"}
              </span>
            </div>
            <Link href={"/screens/com-03"} className={"text-primary hover:underline"}>
              {"Xem & Sao chép"}
            </Link>
          </div>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
        <Link href={"/screens/com-03"} className={"block relative h-48 overflow-hidden"}>
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrC6dFO2g00WzzHkDkwv_2LL6d-hEDpk8TAfrWDrzeEq_x82VYo5Cz7DqmffF0E6n_6jgiRvSHyGPwmOBJnAJZNYYNncimGRLCL4nNgjmAKSltGJ1x-a3FsJCCjmYvTu0pmv3TBTIYZ1EBzQ17awXCw5dd2xnHXq4xVrrZ5GjtNx11ZmGqDYXm_7w4W0wRo4o0LZUZ2VF6wGRT3FoaqBMlmwxktdY4DBo-z5qqFGBO_OV6rCrWiX"} alt={"Phú Quốc 3N2Đ"} className={"w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
        </Link>
        <div className={"p-gutter-md flex-1 flex flex-col justify-between gap-3"}>
          <div className={"flex flex-col gap-2"}>
            <div className={"flex items-center justify-between gap-2"}>
              <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
                {"3 ngày 2 đêm"}
              </span>
              <span className={"font-mono text-label-md text-primary tabular-nums"}>
                {"~5.500.000₫/người"}
              </span>
            </div>
            <Link href={"/screens/com-03"} className={"font-title text-title-lg text-on-surface hover:text-primary"}>
              {"Phú Quốc nghỉ dưỡng gia đình: Nam Đảo & Chợ đêm"}
            </Link>
            <div className={"flex items-center gap-2 pt-1"}>
              <span className={"w-7 h-7 rounded-full bg-accent-container text-on-accent-container font-label text-label-sm flex items-center justify-center"}>
                {"TV"}
              </span>
              <Link href={"/screens/com-09"} className={"font-label text-label-md text-on-surface hover:underline"}>
                {"Thảo Vy"}
              </Link>
              <span className={"font-body text-body-md text-on-surface-muted"}>
                {"• 1 tuần trước"}
              </span>
            </div>
          </div>
          <div className={"flex items-center justify-between pt-3 border-t border-border font-label text-label-md text-on-surface-muted tabular-nums"}>
            <div className={"flex items-center gap-3"}>
              <span className={"inline-flex items-center gap-1"}>
                <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
                  {"favorite"}
                </span>
                {" 198"}
              </span>
              <span className={"inline-flex items-center gap-1"}>
                <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
                  {"chat_bubble"}
                </span>
                {" 24"}
              </span>
              <span className={"inline-flex items-center gap-1"}>
                <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
                  {"bookmark"}
                </span>
                {" 97"}
              </span>
            </div>
            <Link href={"/screens/com-03"} className={"text-primary hover:underline"}>
              {"Xem & Sao chép"}
            </Link>
          </div>
        </div>
      </article>
    </div>
  </section>
  <section className={"grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start"}>
    <div className={"lg:col-span-7 flex flex-col gap-gutter-md"}>
      <h2 className={"font-title text-title-lg text-on-surface"}>
        {"Bài viết trải nghiệm nổi bật"}
      </h2>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col sm:flex-row gap-gutter-md"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrAgWRnRW6e8BzgSc-kjmjT2WwyXhYuPTxjYft95XEXSypntPfPsRcyk8niuw1NGM00LDWlcJfu1QBRuajzyXbVA7Id2yIg06SOjSSChlk4B2b4LmkbSCjX6UcztDMJbVdpmbKPoNWZljOawx56ZzCUEKBwMEk9KXhBTA3MCClN3xHHhaOLjQAs5BmemPujl2Bf6qB3hkr3OLRcbt2QlTKCo-_4IQH7lwOwsa_IS0AakmlhVsg"} alt={"Phố cổ Hội An"} className={"w-full sm:w-48 h-40 rounded-lg object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
        <div className={"flex-1 flex flex-col justify-between gap-2"}>
          <div>
            <span className={"px-2.5 py-0.5 rounded-full bg-accent-container text-on-accent-container font-label text-label-sm"}>
              {"Nhật ký hành trình"}
            </span>
            <h3 className={"font-title text-title-lg text-on-surface mt-2"}>
              <Link href={"/screens/com-04"} className={"hover:text-primary"}>
                {"48 giờ chậm rãi ở Hội An: Từ cà phê sáng đến đèn lồng phố Hội"}
              </Link>
            </h3>
            <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
              {"Chia sẻ những góc nhỏ yên bình ngoài khu phố chính, quán cao lầu lâu năm và trải nghiệm chèo thúng dừa buổi sớm."}
            </p>
          </div>
          <div className={"flex items-center justify-between text-on-surface-muted font-label text-label-sm pt-2"}>
            <span>
              {"Tác giả: Hoàng Nam • 6 phút đọc"}
            </span>
            <Link href={"/screens/com-04"} className={"text-primary hover:underline"}>
              {"Đọc tiếp"}
            </Link>
          </div>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col sm:flex-row gap-gutter-md"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCWeok-rMCmXSFW01UWkz2BjKPxRWRpCPlk2DVPFSeJf1PHh9nHGhbcNUoITWddReyEyffRM6MKRyL1APq4GFOCzbqVUt55LNpg1vYKL45Oq4xTdaXpoFG6OQZDOZ8UcgMBc1haV9FWvQQxDaBB5p9rcInh_c2-2A73kRbBv31duKFZnyaiLrKhfE5uczzTZLmoEdP3mPDHA_lc_5Tb3ahL3ePyy4_QuuznS5YyNM-i06ax11s"} alt={"Đà Nẵng"} className={"w-full sm:w-48 h-40 rounded-lg object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
        <div className={"flex-1 flex flex-col justify-between gap-2"}>
          <div>
            <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
              {"Kinh nghiệm thực tế"}
            </span>
            <h3 className={"font-title text-title-lg text-on-surface mt-2"}>
              <Link href={"/screens/com-04"} className={"hover:text-primary"}>
                {"Bản đồ ẩm thực Đà Nẵng: 12 món ngon bản địa dưới 50.000₫"}
              </Link>
            </h3>
            <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
              {"Tổng hợp địa chỉ mì Quảng, bánh tráng cuốn thịt heo và hải sản bình dân được dân địa phương gợi ý."}
            </p>
          </div>
          <div className={"flex items-center justify-between text-on-surface-muted font-label text-label-sm pt-2"}>
            <span>
              {"Tác giả: Minh Anh • 5 phút đọc"}
            </span>
            <Link href={"/screens/com-04"} className={"text-primary hover:underline"}>
              {"Đọc tiếp"}
            </Link>
          </div>
        </div>
      </article>
    </div>
    <aside className={"lg:col-span-5 bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
      <div className={"flex items-center justify-between"}>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Điểm đến được đánh giá cao"}
        </h2>
        <Link href={"/screens/com-10"} className={"font-label text-label-md text-primary hover:underline"}>
          {"Xem đánh giá"}
        </Link>
      </div>
      <div className={"flex flex-col gap-3"}>
        <Link href={"/screens/com-10"} className={"flex items-center justify-between gap-3 p-3 rounded-lg bg-background border border-border hover:border-primary/40"}>
          <div className={"flex items-center gap-3"}>
            <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đà Lạt"} className={"w-12 h-12 rounded-lg object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
            <div>
              <p className={"font-title text-title-md text-on-surface"}>
                {"Đà Lạt, Lâm Đồng"}
              </p>
              <p className={"font-body text-body-md text-on-surface-muted tabular-nums"}>
                {"1.240 lịch trình công khai"}
              </p>
            </div>
          </div>
          <span className={"px-2.5 py-1 rounded-full bg-accent-container text-on-accent-container font-mono text-label-md tabular-nums"}>
            {"★ 4.9"}
          </span>
        </Link>
        <Link href={"/screens/com-10"} className={"flex items-center justify-between gap-3 p-3 rounded-lg bg-background border border-border hover:border-primary/40"}>
          <div className={"flex items-center gap-3"}>
            <img src={"https://lh3.googleusercontent.com/aida/ALJJyrD2uCg0WLAQS3rKhwcUst-MPIMaGO9x2sw05nxC1-1ZRcBQABo8a4rFlHh3IRZ2IimmoKS1tdulY9lD3BxsiZmS1i-bczD0HIXBh9jL9omk61_yh67Mj_SB8AbZoBpuz8JpQuMiKFv5sqIk1pr0khL4hBlknrBvEz2deP0ITdBg4lFb24X9DIuYBDdW3tu1z1dmFXWw1E3bEHRG37_WlmvKOisESPlBmq6FwXCwLHA3Uco7puAzvg"} alt={"Nha Trang"} className={"w-12 h-12 rounded-lg object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
            <div>
              <p className={"font-title text-title-md text-on-surface"}>
                {"Nha Trang, Khánh Hoà"}
              </p>
              <p className={"font-body text-body-md text-on-surface-muted tabular-nums"}>
                {"860 lịch trình công khai"}
              </p>
            </div>
          </div>
          <span className={"px-2.5 py-1 rounded-full bg-accent-container text-on-accent-container font-mono text-label-md tabular-nums"}>
            {"★ 4.8"}
          </span>
        </Link>
        <Link href={"/screens/com-10"} className={"flex items-center justify-between gap-3 p-3 rounded-lg bg-background border border-border hover:border-primary/40"}>
          <div className={"flex items-center gap-3"}>
            <img src={"https://lh3.googleusercontent.com/aida/ALJJyrA_fuKEAGyiw5BWY8FhNNvlnoyuJex4nhnQkVhcYLDmqR4YSbj7kQNGXBBeoeGt9MrFxAQx6osnJZxt4ED4Iue0YRatDpYyPdmJer3u3OhPkVTyjQx9NTupPWk46adQurD4qTU_I2_vCGAdNxgy5mHi8T-zHGBS_frcN7j144CxEi1MEjdG6I6BHuAdIGcX8-urLYcXAQFDUWmAkPVYK4GIz6EtABF2Qf4K25sKM5CDvWf1bfkc"} alt={"Hà Giang"} className={"w-12 h-12 rounded-lg object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
            <div>
              <p className={"font-title text-title-md text-on-surface"}>
                {"Hà Giang"}
              </p>
              <p className={"font-body text-body-md text-on-surface-muted tabular-nums"}>
                {"790 lịch trình công khai"}
              </p>
            </div>
          </div>
          <span className={"px-2.5 py-1 rounded-full bg-accent-container text-on-accent-container font-mono text-label-md tabular-nums"}>
            {"★ 4.9"}
          </span>
        </Link>
      </div>
    </aside>
  </section>
</main>

    </div>
  );
}
