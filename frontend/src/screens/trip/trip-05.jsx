import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"trip-05"}>



<main className={"flex-1 max-w-[720px] w-full mx-auto px-gutter-md py-gutter-xl"}>
  <section className={"bg-surface border border-border rounded-xl p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg"}>
    <div className={"flex flex-col gap-1"}>
      <h1 className={"font-headline text-headline-sm text-on-surface text-balance"}>
        {"Bạn muốn lưu trú theo hình thức nào?"}
      </h1>
      <p className={"font-body text-body-md text-on-surface-muted text-pretty"}>
        {"Chọn tiêu chí để TripMate AI gợi ý khu vực phù hợp và tạo liên kết tìm phòng nhanh qua đối tác."}
      </p>
    </div>
    <form className={"flex flex-col gap-gutter-lg"} data-next-route={"/screens/trip-06"}>
      <div className={"flex flex-col gap-2"}>
        <span className={"font-label text-label-md text-on-surface"}>
          {"Loại hình lưu trú ưu tiên"}
        </span>
        <div className={"grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm"}>
          <button type={"button"} className={"p-3 rounded-lg bg-secondary border-2 border-primary text-on-secondary font-label text-label-lg flex flex-col items-center gap-1.5"} data-demo-action={"placeholder"}>
            <span className={"material-symbols-outlined text-[22px] text-primary"} aria-hidden={"true"}>
              {"cottage"}
            </span>
            <span>
              {"Homestay"}
            </span>
          </button>
          <button type={"button"} className={"p-3 rounded-lg bg-background border border-border text-on-surface font-label text-label-lg flex flex-col items-center gap-1.5 hover:border-primary"} data-demo-action={"placeholder"}>
            <span className={"material-symbols-outlined text-[22px] text-on-surface-muted"} aria-hidden={"true"}>
              {"hotel"}
            </span>
            <span>
              {"Khách sạn"}
            </span>
          </button>
          <button type={"button"} className={"p-3 rounded-lg bg-background border border-border text-on-surface font-label text-label-lg flex flex-col items-center gap-1.5 hover:border-primary"} data-demo-action={"placeholder"}>
            <span className={"material-symbols-outlined text-[22px] text-on-surface-muted"} aria-hidden={"true"}>
              {"villa"}
            </span>
            <span>
              {"Villa nhóm"}
            </span>
          </button>
          <button type={"button"} className={"p-3 rounded-lg bg-background border border-border text-on-surface font-label text-label-lg flex flex-col items-center gap-1.5 hover:border-primary"} data-demo-action={"placeholder"}>
            <span className={"material-symbols-outlined text-[22px] text-on-surface-muted"} aria-hidden={"true"}>
              {"spa"}
            </span>
            <span>
              {"Resort"}
            </span>
          </button>
        </div>
      </div>
      <div className={"flex flex-col gap-2"}>
        <span className={"font-label text-label-md text-on-surface"}>
          {"Khu vực mong muốn tại Đà Lạt"}
        </span>
        <div className={"grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm"}>
          <label className={"p-3.5 rounded-lg bg-background border border-border flex items-start gap-3 cursor-pointer"}>
            <input type={"radio"} name={"area"} className={"mt-1 text-primary focus:ring-primary"} defaultChecked={true} />
            <div className={"flex flex-col"}>
              <span className={"font-label text-label-lg text-on-surface"}>
                {"Gần Hồ Xuân Hương / Trung tâm"}
              </span>
              <span className={"font-body text-body-md text-on-surface-muted"}>
                {"Tiện đi chợ đêm, ăn uống buổi tối."}
              </span>
            </div>
          </label>
          <label className={"p-3.5 rounded-lg bg-background border border-border flex items-start gap-3 cursor-pointer"}>
            <input type={"radio"} name={"area"} className={"mt-1 text-primary focus:ring-primary"} />
            <div className={"flex flex-col"}>
              <span className={"font-label text-label-lg text-on-surface"}>
                {"Đồi thông yên tĩnh (Phường 3, 10)"}
              </span>
              <span className={"font-body text-body-md text-on-surface-muted"}>
                {"Không gian xanh, view thung lũng."}
              </span>
            </div>
          </label>
        </div>
      </div>
      <div className={"p-gutter-md rounded-lg bg-secondary border border-border flex items-start gap-3"}>
        <span className={"material-symbols-outlined text-[20px] text-primary shrink-0 mt-0.5"} aria-hidden={"true"}>
          {"info"}
        </span>
        <div className={"flex flex-col gap-0.5"}>
          <span className={"font-label text-label-lg text-on-secondary"}>
            {"Lưu ý minh bạch đặt phòng"}
          </span>
          <p className={"font-body text-body-md text-on-secondary text-pretty"}>
            {"TripMate AI không trực tiếp bán phòng. Sau khi tạo chuyến đi, bạn có thể mở liên kết tìm kiếm sẵn ngày & số người sang Booking.com, Agoda hoặc Traveloka."}
          </p>
        </div>
      </div>
      <div className={"pt-gutter-md border-t border-border flex items-center justify-between gap-3"}>
        <Link href={"/screens/trip-04"} className={"px-gutter-md py-2.5 rounded-md bg-surface border border-border text-on-surface font-label text-label-lg"}>
          {"Quay lại"}
        </Link>
        <button type={"submit"} className={"inline-flex items-center gap-2 px-gutter-lg py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
          <span>
            {"Tiếp tục: Xem lại thông tin"}
          </span>
          <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
            {"arrow_forward"}
          </span>
        </button>
      </div>
    </form>
  </section>
</main>

    </div>
  );
}
