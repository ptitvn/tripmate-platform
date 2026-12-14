import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex flex-col"} data-screen={"ai-p03"}>



<main className={"flex-1 max-w-[1120px] w-full mx-auto p-6 lg:p-10 flex flex-col gap-8"}>
  <div>
    <h1 className={"font-headline text-headline-md text-on-surface"}>
      {"Bạn sẽ đồng hành cùng ai trong chuyến đi này?"}
    </h1>
    <p className={"font-body text-body-md text-on-surface-muted mt-1"}>
      {"AI sẽ điều chỉnh nhịp độ di chuyển, loại phòng và địa điểm phù hợp với thành phần đoàn."}
    </p>
  </div>
  <div className={"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"}>
    <button type={"button"} className={"text-left bg-surface border border-border hover:border-primary rounded-xl overflow-hidden flex flex-col"} data-choice={"single"} aria-pressed={"true"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrA_fuKEAGyiw5BWY8FhNNvlnoyuJex4nhnQkVhcYLDmqR4YSbj7kQNGXBBeoeGt9MrFxAQx6osnJZxt4ED4Iue0YRatDpYyPdmJer3u3OhPkVTyjQx9NTupPWk46adQurD4qTU_I2_vCGAdNxgy5mHi8T-zHGBS_frcN7j144CxEi1MEjdG6I6BHuAdIGcX8-urLYcXAQFDUWmAkPVYK4GIz6EtABF2Qf4K25sKM5CDvWf1bfkc"} alt={"Du lịch một mình"} className={"w-full h-32 object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"p-4 flex items-center gap-3"}>
        <span className={"material-symbols-outlined text-primary text-[22px]"} aria-hidden={"true"}>
          {"person"}
        </span>
        <div>
          <h2 className={"font-title text-title-md"}>
            {"Du lịch một mình"}
          </h2>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Tự do, linh hoạt giờ giấc"}
          </p>
        </div>
      </div>
    </button>
    <button type={"button"} className={"text-left bg-surface border border-border hover:border-primary rounded-xl overflow-hidden flex flex-col"} data-choice={"single"} aria-pressed={"true"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrC6dFO2g00WzzHkDkwv_2LL6d-hEDpk8TAfrWDrzeEq_x82VYo5Cz7DqmffF0E6n_6jgiRvSHyGPwmOBJnAJZNYYNncimGRLCL4nNgjmAKSltGJ1x-a3FsJCCjmYvTu0pmv3TBTIYZ1EBzQ17awXCw5dd2xnHXq4xVrrZ5GjtNx11ZmGqDYXm_7w4W0wRo4o0LZUZ2VF6wGRT3FoaqBMlmwxktdY4DBo-z5qqFGBO_OV6rCrWiX"} alt={"Du lịch cùng người yêu"} className={"w-full h-32 object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"p-4 flex items-center gap-3"}>
        <span className={"material-symbols-outlined text-primary text-[22px]"} aria-hidden={"true"}>
          {"favorite"}
        </span>
        <div>
          <h2 className={"font-title text-title-md"}>
            {"Du lịch cùng người yêu"}
          </h2>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Lãng mạn, không gian riêng tư"}
          </p>
        </div>
      </div>
    </button>
    <button type={"button"} className={"text-left bg-primary-container border-2 border-primary rounded-xl overflow-hidden flex flex-col"} data-choice={"single"} aria-pressed={"true"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Du lịch cùng bạn bè"} className={"w-full h-32 object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"p-4 flex items-center gap-3"}>
        <span className={"material-symbols-outlined text-primary text-[22px]"} aria-hidden={"true"}>
          {"groups"}
        </span>
        <div>
          <h2 className={"font-title text-title-md text-on-primary-container"}>
            {"Du lịch cùng bạn bè"}
          </h2>
          <p className={"font-body text-body-md text-on-primary-container"}>
            {"Vui chơi, check-in, chia tiền nhóm"}
          </p>
        </div>
      </div>
    </button>
    <button type={"button"} className={"text-left bg-surface border border-border hover:border-primary rounded-xl overflow-hidden flex flex-col"} data-choice={"single"} aria-pressed={"true"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCWeok-rMCmXSFW01UWkz2BjKPxRWRpCPlk2DVPFSeJf1PHh9nHGhbcNUoITWddReyEyffRM6MKRyL1APq4GFOCzbqVUt55LNpg1vYKL45Oq4xTdaXpoFG6OQZDOZ8UcgMBc1haV9FWvQQxDaBB5p9rcInh_c2-2A73kRbBv31duKFZnyaiLrKhfE5uczzTZLmoEdP3mPDHA_lc_5Tb3ahL3ePyy4_QuuznS5YyNM-i06ax11s"} alt={"Du lịch cùng gia đình"} className={"w-full h-32 object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"p-4 flex items-center gap-3"}>
        <span className={"material-symbols-outlined text-primary text-[22px]"} aria-hidden={"true"}>
          {"family_restroom"}
        </span>
        <div>
          <h2 className={"font-title text-title-md"}>
            {"Du lịch cùng gia đình"}
          </h2>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"An toàn, tiện nghi cho nhiều thế hệ"}
          </p>
        </div>
      </div>
    </button>
    <button type={"button"} className={"text-left bg-surface border border-border hover:border-primary rounded-xl overflow-hidden flex flex-col"} data-choice={"single"} aria-pressed={"true"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrD2uCg0WLAQS3rKhwcUst-MPIMaGO9x2sw05nxC1-1ZRcBQABo8a4rFlHh3IRZ2IimmoKS1tdulY9lD3BxsiZmS1i-bczD0HIXBh9jL9omk61_yh67Mj_SB8AbZoBpuz8JpQuMiKFv5sqIk1pr0khL4hBlknrBvEz2deP0ITdBg4lFb24X9DIuYBDdW3tu1z1dmFXWw1E3bEHRG37_WlmvKOisESPlBmq6FwXCwLHA3Uco7puAzvg"} alt={"Du lịch cùng đồng nghiệp"} className={"w-full h-32 object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"p-4 flex items-center gap-3"}>
        <span className={"material-symbols-outlined text-primary text-[22px]"} aria-hidden={"true"}>
          {"work"}
        </span>
        <div>
          <h2 className={"font-title text-title-md"}>
            {"Du lịch cùng đồng nghiệp"}
          </h2>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Team building, gắn kết tập thể"}
          </p>
        </div>
      </div>
    </button>
    <button type={"button"} className={"text-left bg-surface border border-border hover:border-primary rounded-xl overflow-hidden flex flex-col"} data-choice={"single"} aria-pressed={"true"}>
      <img src={"https://lh3.googleusercontent.com/aida/ALJJyrAgWRnRW6e8BzgSc-kjmjT2WwyXhYuPTxjYft95XEXSypntPfPsRcyk8niuw1NGM00LDWlcJfu1QBRuajzyXbVA7Id2yIg06SOjSSChlk4B2b4LmkbSCjX6UcztDMJbVdpmbKPoNWZljOawx56ZzCUEKBwMEk9KXhBTA3MCClN3xHHhaOLjQAs5BmemPujl2Bf6qB3hkr3OLRcbt2QlTKCo-_4IQH7lwOwsa_IS0AakmlhVsg"} alt={"Nhóm khác"} className={"w-full h-32 object-cover"} loading={"lazy"} decoding={"async"} />
      <div className={"p-4 flex items-center gap-3"}>
        <span className={"material-symbols-outlined text-primary text-[22px]"} aria-hidden={"true"}>
          {"more_horiz"}
        </span>
        <div>
          <h2 className={"font-title text-title-md"}>
            {"Khác"}
          </h2>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"CLB, đoàn nhiếp ảnh, hội nhóm"}
          </p>
        </div>
      </div>
    </button>
  </div>
  <section className={"bg-surface border border-border rounded-xl p-6 grid grid-cols-1 sm:grid-cols-4 gap-4"}>
    <label className={"flex flex-col gap-1.5"}>
      <span className={"font-label text-label-md"}>
        {"Quy mô nhóm"}
      </span>
      <input type={"number"} min={"1"} className={"rounded-lg border border-border bg-background px-3.5 py-2 font-mono text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} defaultValue={"4"} />
    </label>
    <label className={"flex flex-col gap-1.5"}>
      <span className={"font-label text-label-md"}>
        {"Trẻ em (dưới 12 tuổi)"}
      </span>
      <input type={"number"} min={"0"} className={"rounded-lg border border-border bg-background px-3.5 py-2 font-mono text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} defaultValue={"0"} />
    </label>
    <label className={"flex flex-col gap-1.5"}>
      <span className={"font-label text-label-md"}>
        {"Người lớn tuổi (60+)"}
      </span>
      <input type={"number"} min={"0"} className={"rounded-lg border border-border bg-background px-3.5 py-2 font-mono text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} defaultValue={"0"} />
    </label>
    <label className={"flex flex-col gap-1.5"}>
      <span className={"font-label text-label-md"}>
        {"Hỗ trợ tiếp cận"}
      </span>
      <select className={"rounded-lg border border-border bg-background px-3.5 py-2 font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} defaultValue={"Không có yêu cầu đặc biệt"}>
        <option>
          {"Không có yêu cầu đặc biệt"}
        </option>
        <option>
          {"Hạn chế leo cầu thang / dốc cao"}
        </option>
        <option>
          {"Cần lối đi xe lăn"}
        </option>
      </select>
    </label>
  </section>
  <div className={"flex items-center justify-between pt-2"}>
    <Link href={"/screens/ai-p02"} className={"px-5 py-2.5 rounded-md border border-border bg-surface font-label text-label-lg"}>
      {"Quay lại"}
    </Link>
    <Link href={"/screens/ai-p04"} className={"px-6 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
      {"Tiếp tục: Phong cách trải nghiệm →"}
    </Link>
  </div>
</main>

    </div>
  );
}
