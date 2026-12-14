import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"mob-24"}>

<header className={"sticky top-0 z-20 h-14 bg-surface border-b border-border px-4 flex items-center justify-between"}>
  <Link href={"/screens/mob-10"} aria-label={"Quay lại"} className={"w-9 h-9 rounded-md border border-border flex items-center justify-center"}>
    <span className={"material-symbols-outlined text-[18px]"} aria-hidden={"true"}>
      {"arrow_back"}
    </span>
  </Link>
  <h1 className={"font-title text-title-md"}>
    {"Đã lưu & Yêu thích"}
  </h1>
  <span className={"font-mono text-label-sm text-primary tabular-nums"}>
    {"8 mục"}
  </span>
</header>

<main className={"flex-1 p-4 flex flex-col gap-4 pb-20"}>
  <div className={"flex gap-2 overflow-x-auto pb-1"}>
    <span className={"px-3.5 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-sm shrink-0"}>
      {"Điểm đến (5)"}
    </span>
    <span className={"px-3.5 py-1.5 rounded-full bg-surface border border-border font-label text-label-sm shrink-0"}>
      {"Lưu trú (2)"}
    </span>
    <span className={"px-3.5 py-1.5 rounded-full bg-surface border border-border font-label text-label-sm shrink-0"}>
      {"Lịch trình mẫu (1)"}
    </span>
  </div>
  <article className={"bg-surface border border-border rounded-xl overflow-hidden flex"}>
    <img src={"https://lh3.googleusercontent.com/aida/ALJJyrA_fuKEAGyiw5BWY8FhNNvlnoyuJex4nhnQkVhcYLDmqR4YSbj7kQNGXBBeoeGt9MrFxAQx6osnJZxt4ED4Iue0YRatDpYyPdmJer3u3OhPkVTyjQx9NTupPWk46adQurD4qTU_I2_vCGAdNxgy5mHi8T-zHGBS_frcN7j144CxEi1MEjdG6I6BHuAdIGcX8-urLYcXAQFDUWmAkPVYK4GIz6EtABF2Qf4K25sKM5CDvWf1bfkc"} alt={"Đèo Mã Pí Lèng"} className={"w-28 h-28 object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
    <div className={"p-3 flex-1 flex flex-col justify-between"}>
      <div>
        <span className={"font-label text-label-sm text-primary"}>
          {"Hà Giang"}
        </span>
        <h2 className={"font-title text-title-md"}>
          {"Đèo Mã Pí Lèng & Sông Nho Quế"}
        </h2>
      </div>
      <div className={"flex items-center justify-between"}>
        <span className={"font-mono text-label-sm text-on-surface-muted"}>
          {"4.9 ★"}
        </span>
        <Link href={"/screens/mob-14"} className={"font-label text-label-sm text-primary"}>
          {"+ Thêm vào lịch trình"}
        </Link>
      </div>
    </div>
  </article>
  <article className={"bg-surface border border-border rounded-xl overflow-hidden flex"}>
    <img src={"https://lh3.googleusercontent.com/aida/ALJJyrAgWRnRW6e8BzgSc-kjmjT2WwyXhYuPTxjYft95XEXSypntPfPsRcyk8niuw1NGM00LDWlcJfu1QBRuajzyXbVA7Id2yIg06SOjSSChlk4B2b4LmkbSCjX6UcztDMJbVdpmbKPoNWZljOawx56ZzCUEKBwMEk9KXhBTA3MCClN3xHHhaOLjQAs5BmemPujl2Bf6qB3hkr3OLRcbt2QlTKCo-_4IQH7lwOwsa_IS0AakmlhVsg"} alt={"Phố cổ Hội An"} className={"w-28 h-28 object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
    <div className={"p-3 flex-1 flex flex-col justify-between"}>
      <div>
        <span className={"font-label text-label-sm text-primary"}>
          {"Quảng Nam"}
        </span>
        <h2 className={"font-title text-title-md"}>
          {"Phố cổ Hội An về đêm"}
        </h2>
      </div>
      <div className={"flex items-center justify-between"}>
        <span className={"font-mono text-label-sm text-on-surface-muted"}>
          {"4.8 ★"}
        </span>
        <Link href={"/screens/mob-14"} className={"font-label text-label-sm text-primary"}>
          {"+ Thêm vào lịch trình"}
        </Link>
      </div>
    </div>
  </article>
  <article className={"bg-surface border border-border rounded-xl overflow-hidden flex"}>
    <img src={"https://lh3.googleusercontent.com/aida/ALJJyrC6dFO2g00WzzHkDkwv_2LL6d-hEDpk8TAfrWDrzeEq_x82VYo5Cz7DqmffF0E6n_6jgiRvSHyGPwmOBJnAJZNYYNncimGRLCL4nNgjmAKSltGJ1x-a3FsJCCjmYvTu0pmv3TBTIYZ1EBzQ17awXCw5dd2xnHXq4xVrrZ5GjtNx11ZmGqDYXm_7w4W0wRo4o0LZUZ2VF6wGRT3FoaqBMlmwxktdY4DBo-z5qqFGBO_OV6rCrWiX"} alt={"Bãi Sao Phú Quốc"} className={"w-28 h-28 object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
    <div className={"p-3 flex-1 flex flex-col justify-between"}>
      <div>
        <span className={"font-label text-label-sm text-primary"}>
          {"Kiên Giang"}
        </span>
        <h2 className={"font-title text-title-md"}>
          {"Bãi Sao & Cáp treo Hòn Thơm"}
        </h2>
      </div>
      <div className={"flex items-center justify-between"}>
        <span className={"font-mono text-label-sm text-on-surface-muted"}>
          {"4.7 ★"}
        </span>
        <Link href={"/screens/mob-14"} className={"font-label text-label-sm text-primary"}>
          {"+ Thêm vào lịch trình"}
        </Link>
      </div>
    </div>
  </article>
</main>

    </div>
  );
}
