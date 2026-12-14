
export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"col-04"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl max-w-[1160px] w-full mx-auto flex flex-col gap-gutter-lg"}>
    <div className={"flex flex-col sm:flex-row sm:items-center justify-between gap-3"}>
      <div>
        <h1 className={"font-headline text-headline-md text-on-surface"}>
          {"Bình chọn địa điểm cho Ngày 2"}
        </h1>
        <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
          {"Chủ đề: Điểm check-in buổi sáng & ăn trưa (hạn chót bình chọn: 05/06/2026)"}
        </p>
      </div>
      <div className={"flex items-center gap-2"}>
        <span className={"px-3 py-1.5 rounded-full bg-secondary text-on-secondary font-label text-label-md"}>
          {"4/4 thành viên đã bỏ phiếu"}
        </span>
      </div>
    </div>
    <div className={"flex items-center gap-2 overflow-x-auto pb-1"}>
      <button type={"button"} className={"px-3.5 py-2 rounded-md bg-secondary text-on-secondary font-label text-label-md shrink-0"} data-demo-action={"placeholder"}>
        {"Tất cả (3)"}
      </button>
      <button type={"button"} className={"px-3.5 py-2 rounded-md bg-surface border border-border text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"} data-demo-action={"placeholder"}>
        {"Điểm tham quan"}
      </button>
      <button type={"button"} className={"px-3.5 py-2 rounded-md bg-surface border border-border text-on-surface-muted hover:text-on-surface font-label text-label-md shrink-0"} data-demo-action={"placeholder"}>
        {"Quán ăn & Cà phê"}
      </button>
    </div>
    <div className={"grid grid-cols-1 md:grid-cols-3 gap-gutter-lg"}>
      <article className={"bg-surface border-2 border-primary rounded-xl overflow-hidden flex flex-col"}>
        <div className={"relative h-44 w-full"}>
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đồi chè Cầu Đất lúc bình minh"} className={"w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
          <span className={"absolute top-3 left-3 px-2.5 py-1 rounded-full bg-surface text-primary border border-primary font-label text-label-sm"}>
            {"Dẫn đầu • 4 phiếu"}
          </span>
        </div>
        <div className={"p-gutter-md flex-1 flex flex-col justify-between gap-4"}>
          <div>
            <div className={"flex items-center justify-between gap-2 mb-1"}>
              <span className={"font-label text-label-sm text-primary"}>
                {"Săn mây • 05:30"}
              </span>
              <span className={"font-mono text-mono-md text-on-surface tabular-nums"}>
                {"Miễn phí"}
              </span>
            </div>
            <h2 className={"font-title text-title-lg text-on-surface"}>
              {"Đồi chè Cầu Đất"}
            </h2>
            <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
              {"Đề xuất bởi Minh Anh • Cách trung tâm 25km, nên đi sớm trước 6h để kịp biển mây."}
            </p>
          </div>
          <div className={"flex flex-col gap-3"}>
            <div>
              <div className={"flex items-center justify-between font-label text-label-sm text-on-surface-muted mb-1"}>
                <span>
                  {"Tỷ lệ đồng thuận"}
                </span>
                <span className={"tabular-nums text-on-surface"}>
                  {"100% (4/4)"}
                </span>
              </div>
              <div className={"h-2 rounded-full bg-background overflow-hidden"}>
                <div className={"h-full bg-primary rounded-full"} style={{"width": "100%"}}></div>
              </div>
            </div>
            <div className={"flex items-center justify-between pt-1"}>
              <div className={"flex -space-x-2"}>
                <img src={"https://lh3.googleusercontent.com/aida/ALJJyrD4NLQHt559AeNUSxi78X2x-Nhz9_bmIBgGvjxLmt8dE5RxJChnaluPfkD5U3n8b4lDgUCmu6itJPdlo-FfOBZTzxfNqCkkbbxibibDs2oWw0wM2Qc3ulk16hgmgbvuBRiKd639Pm_0KQPnIRKarJkE5XFi-sSNbrh63O1Kzvao2qX0AjeJ5iau1MBHUA38kTFL7Tfs3bmOTMqHqxfXmC8bW1ep00SUHP4CtDWs3mP0TWN946k"} alt={"Minh Anh"} className={"w-7 h-7 rounded-full border-2 border-surface object-cover"} loading={"lazy"} decoding={"async"} />
                <span className={"w-7 h-7 rounded-full border-2 border-surface bg-secondary text-on-secondary font-label text-label-sm flex items-center justify-center"}>
                  {"TV"}
                </span>
                <span className={"w-7 h-7 rounded-full border-2 border-surface bg-accent-container text-on-accent-container font-label text-label-sm flex items-center justify-center"}>
                  {"HN"}
                </span>
                <span className={"w-7 h-7 rounded-full border-2 border-surface bg-background text-on-surface font-label text-label-sm flex items-center justify-center"}>
                  {"QB"}
                </span>
              </div>
              <button type={"button"} aria-pressed={"true"} className={"inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-secondary text-on-secondary font-label text-label-md"} data-demo-action={"placeholder"}>
                <span className={"material-symbols-outlined text-[16px] text-primary"} aria-hidden={"true"}>
                  {"thumb_up"}
                </span>
                <span>
                  {"Đã chọn"}
                </span>
              </button>
            </div>
          </div>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
        <div className={"relative h-44 w-full"}>
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrClXwE8btIa0jFQ5AXMyu12cFhzCB2FUkcJwLTcVUh6o487KCpSfB5h5zg8CIjbpqQc5_cxfbdzO98LDS02U_KtlFGDKBF8SAfvGRJledW0gYkr4qrBbz2T2GfQ5IKe0JxzliH13ZabrctkK_tpnIpJ8WTi0CHfJtMcVjQKfiSTadGLws6tuxYn16IDUQU2NcO4yA-fcjjKeADA4wVzkccUDXgR5C9UYfY6JN8YNU2rHtCPqZ28jRsKB_iK-c35Ew"} alt={"Thung lũng thông và hồ nước xanh"} className={"w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
          <span className={"absolute top-3 left-3 px-2.5 py-1 rounded-full bg-surface text-on-surface font-label text-label-sm"}>
            {"2 phiếu"}
          </span>
        </div>
        <div className={"p-gutter-md flex-1 flex flex-col justify-between gap-4"}>
          <div>
            <div className={"flex items-center justify-between gap-2 mb-1"}>
              <span className={"font-label text-label-sm text-on-surface-muted"}>
                {"Tham quan • 09:00"}
              </span>
              <span className={"font-mono text-mono-md text-on-surface tabular-nums"}>
                {"120.000₫"}
              </span>
            </div>
            <h2 className={"font-title text-title-lg text-on-surface"}>
              {"Hồ Tuyền Lâm & Chèo SUP"}
            </h2>
            <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
              {"Đề xuất bởi Thảo Vy • Không khí yên tĩnh, phù hợp chụp ảnh nhóm và chèo thuyền nhẹ."}
            </p>
          </div>
          <div className={"flex flex-col gap-3"}>
            <div>
              <div className={"flex items-center justify-between font-label text-label-sm text-on-surface-muted mb-1"}>
                <span>
                  {"Tỷ lệ đồng thuận"}
                </span>
                <span className={"tabular-nums text-on-surface"}>
                  {"50% (2/4)"}
                </span>
              </div>
              <div className={"h-2 rounded-full bg-background overflow-hidden"}>
                <div className={"h-full bg-primary rounded-full"} style={{"width": "50%"}}></div>
              </div>
            </div>
            <div className={"flex items-center justify-between pt-1"}>
              <div className={"flex -space-x-2"}>
                <span className={"w-7 h-7 rounded-full border-2 border-surface bg-secondary text-on-secondary font-label text-label-sm flex items-center justify-center"}>
                  {"TV"}
                </span>
                <span className={"w-7 h-7 rounded-full border-2 border-surface bg-accent-container text-on-accent-container font-label text-label-sm flex items-center justify-center"}>
                  {"HN"}
                </span>
              </div>
              <button type={"button"} aria-pressed={"false"} className={"inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border bg-surface text-on-surface hover:bg-background font-label text-label-md"} data-demo-action={"placeholder"}>
                <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
                  {"thumb_up"}
                </span>
                <span>
                  {"Bình chọn"}
                </span>
              </button>
            </div>
          </div>
        </div>
      </article>
      <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
        <div className={"relative h-44 w-full"}>
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrAgWRnRW6e8BzgSc-kjmjT2WwyXhYuPTxjYft95XEXSypntPfPsRcyk8niuw1NGM00LDWlcJfu1QBRuajzyXbVA7Id2yIg06SOjSSChlk4B2b4LmkbSCjX6UcztDMJbVdpmbKPoNWZljOawx56ZzCUEKBwMEk9KXhBTA3MCClN3xHHhaOLjQAs5BmemPujl2Bf6qB3hkr3OLRcbt2QlTKCo-_4IQH7lwOwsa_IS0AakmlhVsg"} alt={"Quán cà phê và không gian kiến trúc gỗ ấm cúng"} className={"w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
          <span className={"absolute top-3 left-3 px-2.5 py-1 rounded-full bg-surface text-on-surface font-label text-label-sm"}>
            {"1 phiếu"}
          </span>
        </div>
        <div className={"p-gutter-md flex-1 flex flex-col justify-between gap-4"}>
          <div>
            <div className={"flex items-center justify-between gap-2 mb-1"}>
              <span className={"font-label text-label-sm text-on-surface-muted"}>
                {"Ăn trưa • 11:30"}
              </span>
              <span className={"font-mono text-mono-md text-on-surface tabular-nums"}>
                {"180.000₫"}
              </span>
            </div>
            <h2 className={"font-title text-title-lg text-on-surface"}>
              {"Bếp Gỗ Thông — Cơm lam gà nướng"}
            </h2>
            <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
              {"Đề xuất bởi Hoàng Nam • Có bàn dài cho nhóm 4–6 người, gần tuyến đường về trung tâm."}
            </p>
          </div>
          <div className={"flex flex-col gap-3"}>
            <div>
              <div className={"flex items-center justify-between font-label text-label-sm text-on-surface-muted mb-1"}>
                <span>
                  {"Tỷ lệ đồng thuận"}
                </span>
                <span className={"tabular-nums text-on-surface"}>
                  {"25% (1/4)"}
                </span>
              </div>
              <div className={"h-2 rounded-full bg-background overflow-hidden"}>
                <div className={"h-full bg-primary rounded-full"} style={{"width": "25%"}}></div>
              </div>
            </div>
            <div className={"flex items-center justify-between pt-1"}>
              <div className={"flex -space-x-2"}>
                <span className={"w-7 h-7 rounded-full border-2 border-surface bg-accent-container text-on-accent-container font-label text-label-sm flex items-center justify-center"}>
                  {"HN"}
                </span>
              </div>
              <button type={"button"} aria-pressed={"false"} className={"inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border bg-surface text-on-surface hover:bg-background font-label text-label-md"} data-demo-action={"placeholder"}>
                <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
                  {"thumb_up"}
                </span>
                <span>
                  {"Bình chọn"}
                </span>
              </button>
            </div>
          </div>
        </div>
      </article>
    </div>
  </main>
</div>

    </div>
  );
}
