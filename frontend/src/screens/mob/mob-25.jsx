import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col"} data-screen={"mob-25"}>

<header className={"sticky top-0 z-20 h-14 bg-surface border-b border-border px-4 flex items-center justify-between"}>
  <Link href={"/screens/mob-01"} className={"font-headline text-title-lg font-extrabold text-primary"}>
    {"TripMate"}
  </Link>
  <h1 className={"font-title text-title-md"}>
    {"Cộng đồng"}
  </h1>
  <Link href={"/screens/mob-10"} className={"w-9 h-9 rounded-full overflow-hidden border border-border"}>
    <img src={"https://lh3.googleusercontent.com/aida/ALJJyrD4NLQHt559AeNUSxi78X2x-Nhz9_bmIBgGvjxLmt8dE5RxJChnaluPfkD5U3n8b4lDgUCmu6itJPdlo-FfOBZTzxfNqCkkbbxibibDs2oWw0wM2Qc3ulk16hgmgbvuBRiKd639Pm_0KQPnIRKarJkE5XFi-sSNbrh63O1Kzvao2qX0AjeJ5iau1MBHUA38kTFL7Tfs3bmOTMqHqxfXmC8bW1ep00SUHP4CtDWs3mP0TWN946k"} alt={"Tài khoản"} className={"w-full h-full object-cover"} loading={"lazy"} decoding={"async"} />
  </Link>
</header>

<main className={"flex-1 p-4 flex flex-col gap-4 pb-20"}>
  <div className={"relative"}>
    <span className={"material-symbols-outlined text-[18px] text-on-surface-muted absolute left-3 top-1/2 -translate-y-1/2"} aria-hidden={"true"}>
      {"search"}
    </span>
    <input type={"search"} aria-label={"Tìm lịch trình cộng đồng"} placeholder={"Tìm lịch trình Đà Lạt, Hà Giang..."} className={"w-full pl-9 pr-4 py-2.5 rounded-lg border border-border bg-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"} />
  </div>
  <div className={"flex gap-2 overflow-x-auto pb-1"}>
    <span className={"px-3.5 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-sm shrink-0"}>
      {"Nổi bật"}
    </span>
    <span className={"px-3.5 py-1.5 rounded-full bg-surface border border-border font-label text-label-sm shrink-0"}>
      {"Lịch trình 3–5 ngày"}
    </span>
    <span className={"px-3.5 py-1.5 rounded-full bg-surface border border-border font-label text-label-sm shrink-0"}>
      {"Tiết kiệm"}
    </span>
    <span className={"px-3.5 py-1.5 rounded-full bg-surface border border-border font-label text-label-sm shrink-0"}>
      {"Review ẩm thực"}
    </span>
  </div>
  <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
    <img src={"https://lh3.googleusercontent.com/aida/ALJJyrA_fuKEAGyiw5BWY8FhNNvlnoyuJex4nhnQkVhcYLDmqR4YSbj7kQNGXBBeoeGt9MrFxAQx6osnJZxt4ED4Iue0YRatDpYyPdmJer3u3OhPkVTyjQx9NTupPWk46adQurD4qTU_I2_vCGAdNxgy5mHi8T-zHGBS_frcN7j144CxEi1MEjdG6I6BHuAdIGcX8-urLYcXAQFDUWmAkPVYK4GIz6EtABF2Qf4K25sKM5CDvWf1bfkc"} alt={"Hà Giang Loop 4N3Đ"} className={"w-full h-44 object-cover"} loading={"lazy"} decoding={"async"} />
    <div className={"p-4 flex flex-col gap-2"}>
      <div className={"flex items-center justify-between"}>
        <span className={"px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm"}>
          {"4N3Đ · ~3.2tr/người"}
        </span>
        <span className={"font-mono text-label-sm text-on-surface-muted tabular-nums"}>
          {"1.2k lượt sao chép"}
        </span>
      </div>
      <Link href={"/screens/mob-26"} className={"font-title text-title-lg hover:text-primary"}>
        {"Hà Giang Loop mùa hoa tam giác mạch"}
      </Link>
      <p className={"font-body text-body-md text-on-surface-muted"}>
        {"Lịch trình chi tiết từ TP. Hà Giang – Quản Bạ – Yên Minh – Đồng Văn – Mèo Vạc."}
      </p>
      <div className={"flex items-center justify-between pt-2 border-t border-border"}>
        <span className={"font-label text-label-md"}>
          {"Đăng bởi Lan Anh"}
        </span>
        <Link href={"/screens/mob-26"} className={"font-label text-label-md text-primary"}>
          {"Xem chi tiết →"}
        </Link>
      </div>
    </div>
  </article>
  <article className={"bg-surface border border-border rounded-xl overflow-hidden flex flex-col"}>
    <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCWeok-rMCmXSFW01UWkz2BjKPxRWRpCPlk2DVPFSeJf1PHh9nHGhbcNUoITWddReyEyffRM6MKRyL1APq4GFOCzbqVUt55LNpg1vYKL45Oq4xTdaXpoFG6OQZDOZ8UcgMBc1haV9FWvQQxDaBB5p9rcInh_c2-2A73kRbBv31duKFZnyaiLrKhfE5uczzTZLmoEdP3mPDHA_lc_5Tb3ahL3ePyy4_QuuznS5YyNM-i06ax11s"} alt={"Đà Nẵng - Hội An"} className={"w-full h-44 object-cover"} loading={"lazy"} decoding={"async"} />
    <div className={"p-4 flex flex-col gap-2"}>
      <div className={"flex items-center justify-between"}>
        <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-sm"}>
          {"3N2Đ · ~2.8tr/người"}
        </span>
        <span className={"font-mono text-label-sm text-on-surface-muted tabular-nums"}>
          {"845 lượt sao chép"}
        </span>
      </div>
      <Link href={"/screens/mob-26"} className={"font-title text-title-lg hover:text-primary"}>
        {"Đà Nẵng – Hội An cuối tuần cho nhóm bạn"}
      </Link>
      <div className={"flex items-center justify-between pt-2 border-t border-border"}>
        <span className={"font-label text-label-md"}>
          {"Đăng bởi Minh Khôi"}
        </span>
        <Link href={"/screens/mob-26"} className={"font-label text-label-md text-primary"}>
          {"Xem chi tiết →"}
        </Link>
      </div>
    </div>
  </article>
</main>

    </div>
  );
}
