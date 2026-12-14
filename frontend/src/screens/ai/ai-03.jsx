import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"ai-03"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl max-w-[1200px] w-full mx-auto flex flex-col gap-gutter-lg"}>
    <div className={"p-gutter-md rounded-xl bg-accent-container border border-accent flex items-start justify-between gap-3"}>
      <div className={"flex items-start gap-3"}>
        <span className={"material-symbols-outlined text-[20px] text-on-accent-container shrink-0 mt-0.5"} aria-hidden={"true"}>
          {"auto_awesome"}
        </span>
        <div>
          <p className={"font-label text-label-lg text-on-accent-container"}>
            {"Nội dung do TripMate AI đề xuất • Chi phí ước tính tham khảo"}
          </p>
          <p className={"font-body text-body-md text-on-accent-container"}>
            {"Giờ mở cửa và giá vé có thể thay đổi theo mùa. Vui lòng kiểm tra lại trước khi đặt phòng hoặc mua vé."}
          </p>
        </div>
      </div>
    </div>
    <div className={"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md"}>
      <div className={"bg-surface border border-border rounded-xl p-gutter-md"}>
        <p className={"font-label text-label-md text-on-surface-muted"}>
          {"Tổng chi phí ước tính"}
        </p>
        <p className={"font-mono text-headline-sm text-primary tabular-nums mt-1"}>
          {"16.400.000₫"}
        </p>
        <p className={"font-label text-label-sm text-on-surface-muted mt-0.5"}>
          {"Tiết kiệm 1.600.000₫ so với hạn mức"}
        </p>
      </div>
      <div className={"bg-surface border border-border rounded-xl p-gutter-md"}>
        <p className={"font-label text-label-md text-on-surface-muted"}>
          {"Ước tính / người"}
        </p>
        <p className={"font-mono text-headline-sm text-on-surface tabular-nums mt-1"}>
          {"4.100.000₫"}
        </p>
        <p className={"font-label text-label-sm text-on-surface-muted mt-0.5"}>
          {"Nhóm 4 người • 4 ngày 3 đêm"}
        </p>
      </div>
      <div className={"bg-surface border border-border rounded-xl p-gutter-md"}>
        <p className={"font-label text-label-md text-on-surface-muted"}>
          {"Chỗ ở AI gợi ý"}
        </p>
        <p className={"font-title text-title-md text-on-surface mt-1"}>
          {"LengKeng Homestay"}
        </p>
        <p className={"font-label text-label-sm text-primary mt-0.5"}>
          {"~1.200.000₫ / đêm (tham khảo)"}
        </p>
      </div>
      <div className={"bg-surface border border-border rounded-xl p-gutter-md"}>
        <p className={"font-label text-label-md text-on-surface-muted"}>
          {"Di chuyển gợi ý"}
        </p>
        <p className={"font-title text-title-md text-on-surface mt-1"}>
          {"Xe giường nằm + Xe máy"}
        </p>
        <p className={"font-label text-label-sm text-on-surface-muted mt-0.5"}>
          {"~680.000₫ / người"}
        </p>
      </div>
    </div>
    <div className={"grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start"}>
      <section className={"lg:col-span-7 flex flex-col gap-4"}>
        <div className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-4"}>
          <div className={"flex items-center justify-between pb-3 border-b border-border"}>
            <div>
              <h1 className={"font-title text-title-lg text-on-surface"}>
                {"Ngày 1 (18/12): Đến Đà Lạt & Check-in Trung tâm"}
              </h1>
              <p className={"font-body text-body-md text-on-surface-muted"}>
                {"Ước tính ngày 1: "}
                <span className={"font-mono text-on-surface tabular-nums"}>
                  {"4.250.000₫"}
                </span>
              </p>
            </div>
            <Link href={"/screens/ai-p14"} className={"font-label text-label-md text-primary hover:underline"}>
              {"Tạo lại ngày này"}
            </Link>
          </div>
          <div className={"flex gap-3 p-3 rounded-lg bg-background border border-border"}>
            <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Quảng trường Lâm Viên"} className={"w-20 h-20 rounded-md object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
            <div className={"flex-1 min-w-0"}>
              <div className={"flex items-center justify-between gap-2"}>
                <span className={"font-label text-label-sm text-primary"}>
                  {"Buổi sáng • 08:30 (2 giờ)"}
                </span>
                <span className={"font-mono text-mono-md text-on-surface tabular-nums"}>
                  {"~240.000₫"}
                </span>
              </div>
              <h2 className={"font-title text-title-md text-on-surface mt-0.5"}>
                {"Bánh mì xíu mại Hoàng Diệu & Quảng trường Lâm Viên"}
              </h2>
              <p className={"font-body text-body-md text-on-surface-muted"}>
                {"Ăn sáng nhẹ và dạo bộ quanh Hồ Xuân Hương trước khi nhận phòng."}
              </p>
            </div>
          </div>
          <div className={"flex gap-3 p-3 rounded-lg bg-background border border-border"}>
            <img src={"https://lh3.googleusercontent.com/aida/ALJJyrClXwE8btIa0jFQ5AXMyu12cFhzCB2FUkcJwLTcVUh6o487KCpSfB5h5zg8CIjbpqQc5_cxfbdzO98LDS02U_KtlFGDKBF8SAfvGRJledW0gYkr4qrBbz2T2GfQ5IKe0JxzliH13ZabrctkK_tpnIpJ8WTi0CHfJtMcVjQKfiSTadGLws6tuxYn16IDUQU2NcO4yA-fcjjKeADA4wVzkccUDXgR5C9UYfY6JN8YNU2rHtCPqZ28jRsKB_iK-c35Ew"} alt={"Hồ Tuyền Lâm"} className={"w-20 h-20 rounded-md object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
            <div className={"flex-1 min-w-0"}>
              <div className={"flex items-center justify-between gap-2"}>
                <span className={"font-label text-label-sm text-primary"}>
                  {"Buổi chiều • 14:30 (3 giờ)"}
                </span>
                <span className={"font-mono text-mono-md text-on-surface tabular-nums"}>
                  {"~480.000₫"}
                </span>
              </div>
              <h2 className={"font-title text-title-md text-on-surface mt-0.5"}>
                {"Hồ Tuyền Lâm & Cà phê Rừng Thông"}
              </h2>
              <p className={"font-body text-body-md text-on-surface-muted"}>
                {"Thuê xe máy di chuyển 15 phút từ homestay, ngắm hoàng hôn bên hồ."}
              </p>
            </div>
          </div>
          <div className={"flex gap-3 p-3 rounded-lg bg-background border border-border"}>
            <img src={"https://lh3.googleusercontent.com/aida/ALJJyrAgWRnRW6e8BzgSc-kjmjT2WwyXhYuPTxjYft95XEXSypntPfPsRcyk8niuw1NGM00LDWlcJfu1QBRuajzyXbVA7Id2yIg06SOjSSChlk4B2b4LmkbSCjX6UcztDMJbVdpmbKPoNWZljOawx56ZzCUEKBwMEk9KXhBTA3MCClN3xHHhaOLjQAs5BmemPujl2Bf6qB3hkr3OLRcbt2QlTKCo-_4IQH7lwOwsa_IS0AakmlhVsg"} alt={"Lẩu gà lá é"} className={"w-20 h-20 rounded-md object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
            <div className={"flex-1 min-w-0"}>
              <div className={"flex items-center justify-between gap-2"}>
                <span className={"font-label text-label-sm text-primary"}>
                  {"Buổi tối • 19:00 (2 giờ)"}
                </span>
                <span className={"font-mono text-mono-md text-on-surface tabular-nums"}>
                  {"~920.000₫"}
                </span>
              </div>
              <h2 className={"font-title text-title-md text-on-surface mt-0.5"}>
                {"Lẩu gà lá é Tao Ngộ & Chợ đêm Đà Lạt"}
              </h2>
              <p className={"font-body text-body-md text-on-surface-muted"}>
                {"Dùng bữa tối ấm nóng và dạo chợ đêm thưởng thức sữa đậu nành nóng."}
              </p>
            </div>
          </div>
        </div>
      </section>
      <aside className={"lg:col-span-5 flex flex-col gap-gutter-lg"}>
        <section className={"bg-surface border border-border rounded-xl overflow-hidden"}>
          <div className={"p-gutter-md border-b border-border flex items-center justify-between"}>
            <h2 className={"font-title text-title-md text-on-surface"}>
              {"Xem trước bản đồ tuyến đường"}
            </h2>
            <Link href={"/screens/trip-17"} className={"font-label text-label-md text-primary hover:underline"}>
              {"Mở toàn màn hình"}
            </Link>
          </div>
          <div className={"relative h-64 bg-secondary p-4 flex flex-col justify-between"}>
            <div className={"flex items-center gap-2"}>
              <span className={"px-2.5 py-1 rounded-full bg-surface text-on-surface font-label text-label-sm border border-border"}>
                {"18,4 km • ~42 phút chạy xe"}
              </span>
            </div>
            <div className={"flex flex-wrap gap-2"}>
              <span className={"px-2.5 py-1 rounded-md bg-surface text-on-surface font-label text-label-sm border border-border"}>
                {"1. Hoàng Diệu"}
              </span>
              <span className={"px-2.5 py-1 rounded-md bg-surface text-on-surface font-label text-label-sm border border-border"}>
                {"2. Hồ Tuyền Lâm"}
              </span>
              <span className={"px-2.5 py-1 rounded-md bg-surface text-on-surface font-label text-label-sm border border-border"}>
                {"3. Chợ đêm"}
              </span>
            </div>
          </div>
        </section>
        <section className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-3"}>
          <h2 className={"font-title text-title-md text-on-surface"}>
            {"Lưu lịch trình này"}
          </h2>
          <Link href={"/trips/overview"} className={"w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
            <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
              {"add_circle"}
            </span>
            <span>
              {"Tạo chuyến đi mới từ kết quả này"}
            </span>
          </Link>
          <button type={"button"} className={"w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-md border border-border bg-surface text-on-surface hover:bg-background font-label text-label-md"} data-demo-action={"placeholder"}>
            <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
              {"bookmark_add"}
            </span>
            <span>
              {"Lưu vào chuyến đi có sẵn"}
            </span>
          </button>
        </section>
      </aside>
    </div>
  </main>
</div>

    </div>
  );
}
