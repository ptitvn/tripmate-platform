import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"ai-p04"}>



<main className={"flex-1 max-w-[1120px] w-full mx-auto p-6 lg:p-10 flex flex-col gap-8"}>
  <div>
    <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
      {"Tùy chọn cho chuyến đi này"}
    </span>
    <h1 className={"font-headline text-headline-md text-on-surface mt-2"}>
      {"Bạn thích trải nghiệm chuyến đi theo phong cách nào?"}
    </h1>
    <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
      {"Lựa chọn này chỉ giúp AI gợi ý không khí điểm đến cho riêng chuyến đi hiện tại, bạn có thể thay đổi bất cứ lúc nào."}
    </p>
  </div>
  <div className={"grid grid-cols-1 md:grid-cols-2 gap-5"}>
    <button type={"button"} className={"text-left bg-surface border border-border hover:border-primary rounded-xl overflow-hidden flex flex-col"} data-choice={"single"} aria-pressed={"true"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Không gian yên tĩnh"} className={"w-full h-44 object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"p-5 flex flex-col gap-1.5"}>
        <h2 className={"font-title text-title-lg"}>
          {"Hướng nội – thích không gian yên tĩnh và riêng tư"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Ưu tiên homestay tách biệt, quán cà phê view rừng thông ít người và khung giờ tham quan vắng vẻ."}
        </p>
      </div>
    </button>
    <button type={"button"} className={"text-left bg-surface border border-border hover:border-primary rounded-xl overflow-hidden flex flex-col"} data-choice={"single"} aria-pressed={"true"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrD2uCg0WLAQS3rKhwcUst-MPIMaGO9x2sw05nxC1-1ZRcBQABo8a4rFlHh3IRZ2IimmoKS1tdulY9lD3BxsiZmS1i-bczD0HIXBh9jL9omk61_yh67Mj_SB8AbZoBpuz8JpQuMiKFv5sqIk1pr0khL4hBlknrBvEz2deP0ITdBg4lFb24X9DIuYBDdW3tu1z1dmFXWw1E3bEHRG37_WlmvKOisESPlBmq6FwXCwLHA3Uco7puAzvg"} alt={"Hoạt động sôi động"} className={"w-full h-44 object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"p-5 flex flex-col gap-1.5"}>
        <h2 className={"font-title text-title-lg"}>
          {"Hướng ngoại – thích giao lưu và hoạt động sôi động"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"Ưu tiên chợ đêm nhộn nhịp, lễ hội địa phương, các tour trải nghiệm nhóm và không gian giao lưu."}
        </p>
      </div>
    </button>
    <button type={"button"} className={"text-left bg-primary-container border-2 border-primary rounded-xl overflow-hidden flex flex-col"} data-choice={"single"} aria-pressed={"true"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrAgWRnRW6e8BzgSc-kjmjT2WwyXhYuPTxjYft95XEXSypntPfPsRcyk8niuw1NGM00LDWlcJfu1QBRuajzyXbVA7Id2yIg06SOjSSChlk4B2b4LmkbSCjX6UcztDMJbVdpmbKPoNWZljOawx56ZzCUEKBwMEk9KXhBTA3MCClN3xHHhaOLjQAs5BmemPujl2Bf6qB3hkr3OLRcbt2QlTKCo-_4IQH7lwOwsa_IS0AakmlhVsg"} alt={"Cân bằng nghỉ ngơi và khám phá"} className={"w-full h-44 object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"p-5 flex flex-col gap-1.5"}>
        <div className={"flex items-center justify-between gap-2"}>
          <h2 className={"font-title text-title-lg text-on-primary-container"}>
            {"Linh hoạt – cân bằng giữa nghỉ ngơi và khám phá"}
          </h2>
          <span className={"px-2.5 py-0.5 rounded-full bg-surface text-primary font-label text-label-sm shrink-0"}>
            {"Đang chọn"}
          </span>
        </div>
        <p className={"font-body text-body-md text-on-primary-container"}>
          {"Ban ngày tham quan điểm nổi bật, xen kẽ buổi chiều thư giãn cà phê và buổi tối dạo phố nhẹ nhàng."}
        </p>
      </div>
    </button>
    <button type={"button"} className={"text-left bg-surface border border-border hover:border-primary rounded-xl overflow-hidden flex flex-col"} data-choice={"single"} aria-pressed={"true"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrClXwE8btIa0jFQ5AXMyu12cFhzCB2FUkcJwLTcVUh6o487KCpSfB5h5zg8CIjbpqQc5_cxfbdzO98LDS02U_KtlFGDKBF8SAfvGRJledW0gYkr4qrBbz2T2GfQ5IKe0JxzliH13ZabrctkK_tpnIpJ8WTi0CHfJtMcVjQKfiSTadGLws6tuxYn16IDUQU2NcO4yA-fcjjKeADA4wVzkccUDXgR5C9UYfY6JN8YNU2rHtCPqZ28jRsKB_iK-c35Ew"} alt={"Tùy tâm trạng"} className={"w-full h-44 object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"p-5 flex flex-col gap-1.5"}>
        <h2 className={"font-title text-title-lg"}>
          {"Tùy tâm trạng – không có phong cách cố định"}
        </h2>
        <p className={"font-body text-body-md text-on-surface-muted"}>
          {"AI sẽ phối hợp đa dạng cả 3 phương án để bạn tự do chọn theo cảm hứng tại thời điểm đặt vé."}
        </p>
      </div>
    </button>
  </div>
  <div className={"flex items-center justify-between pt-2"}>
    <Link href={"/screens/ai-p03"} className={"px-5 py-2.5 rounded-md border border-border bg-surface font-label text-label-lg"}>
      {"Quay lại"}
    </Link>
    <div className={"flex items-center gap-3"}>
      <Link href={"/screens/ai-p05"} className={"px-4 py-2.5 rounded-md font-label text-label-lg text-on-surface-muted hover:text-on-surface"}>
        {"Bỏ qua"}
      </Link>
      <Link href={"/screens/ai-p05"} className={"px-6 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
        {"Tiếp tục: Sở thích du lịch →"}
      </Link>
    </div>
  </div>
</main>

    </div>
  );
}
