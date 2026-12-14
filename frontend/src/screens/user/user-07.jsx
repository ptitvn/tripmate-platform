import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"user-07"}>



<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl max-w-[1040px] w-full mx-auto flex flex-col gap-gutter-lg"}>
    <section className={"bg-surface border border-border rounded-xl p-gutter-lg lg:p-gutter-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-lg"}>
      <div className={"flex items-center gap-gutter-md"}>
        <img src={"https://lh3.googleusercontent.com/aida/ALJJyrD4NLQHt559AeNUSxi78X2x-Nhz9_bmIBgGvjxLmt8dE5RxJChnaluPfkD5U3n8b4lDgUCmu6itJPdlo-FfOBZTzxfNqCkkbbxibibDs2oWw0wM2Qc3ulk16hgmgbvuBRiKd639Pm_0KQPnIRKarJkE5XFi-sSNbrh63O1Kzvao2qX0AjeJ5iau1MBHUA38kTFL7Tfs3bmOTMqHqxfXmC8bW1ep00SUHP4CtDWs3mP0TWN946k"} alt={"Nguyễn Minh Anh"} className={"w-20 h-20 rounded-full object-cover border-2 border-primary"} loading={"lazy"} decoding={"async"} />
        <div className={"flex flex-col gap-1"}>
          <div className={"flex flex-wrap items-center gap-2"}>
            <h1 className={"font-headline text-headline-sm text-on-surface"}>
              {"Nguyễn Minh Anh"}
            </h1>
            <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-md"}>
              {"Gói Free • 12 lượt AI"}
            </span>
          </div>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"@minhanh.travel • TP. Hồ Chí Minh • Tham gia từ 06/2026"}
          </p>
          <p className={"font-body text-body-md text-on-surface"}>
            {"Thích săn mây Tây Nguyên, cà phê specialty và đi phượt cùng nhóm bạn Đại học."}
          </p>
        </div>
      </div>
    </section>
    <section className={"grid grid-cols-2 md:grid-cols-4 gap-gutter-md"}>
      <div className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-md text-on-surface-muted"}>
          {"Chuyến đi đã tạo"}
        </span>
        <span className={"font-headline text-headline-sm text-on-surface tabular-nums"}>
          {"4"}
        </span>
      </div>
      <div className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-md text-on-surface-muted"}>
          {"Tỉnh thành đã qua"}
        </span>
        <span className={"font-headline text-headline-sm text-primary tabular-nums"}>
          {"7 / 63"}
        </span>
      </div>
      <div className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-md text-on-surface-muted"}>
          {"Địa điểm yêu thích"}
        </span>
        <span className={"font-headline text-headline-sm text-on-surface tabular-nums"}>
          {"18"}
        </span>
      </div>
      <div className={"bg-surface border border-border rounded-xl p-gutter-md flex flex-col gap-1"}>
        <span className={"font-label text-label-md text-on-surface-muted"}>
          {"Bài viết cộng đồng"}
        </span>
        <span className={"font-headline text-headline-sm text-on-surface tabular-nums"}>
          {"2"}
        </span>
      </div>
    </section>
    <section className={"grid grid-cols-1 md:grid-cols-12 gap-gutter-lg"}>
      <div className={"md:col-span-5 bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Sở thích du lịch"}
        </h2>
        <div className={"flex flex-wrap gap-2"}>
          <span className={"px-3 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-md"}>
            {"Săn mây"}
          </span>
          <span className={"px-3 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-md"}>
            {"Cà phê đẹp"}
          </span>
          <span className={"px-3 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-md"}>
            {"Ẩm thực địa phương"}
          </span>
          <span className={"px-3 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-md"}>
            {"Homestay rừng thông"}
          </span>
          <span className={"px-3 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-md"}>
            {"Ngân sách cân bằng"}
          </span>
        </div>
      </div>
      <div className={"md:col-span-7 bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Lịch trình đã chia sẻ gần đây"}
        </h2>
        <Link href={"/trips/overview"} className={"p-3 rounded-lg bg-background border border-border hover:border-primary flex items-center gap-3"}>
          <img src={"https://lh3.googleusercontent.com/aida/ALJJyrC6dFO2g00WzzHkDkwv_2LL6d-hEDpk8TAfrWDrzeEq_x82VYo5Cz7DqmffF0E6n_6jgiRvSHyGPwmOBJnAJZNYYNncimGRLCL4nNgjmAKSltGJ1x-a3FsJCCjmYvTu0pmv3TBTIYZ1EBzQ17awXCw5dd2xnHXq4xVrrZ5GjtNx11ZmGqDYXm_7w4W0wRo4o0LZUZ2VF6wGRT3FoaqBMlmwxktdY4DBo-z5qqFGBO_OV6rCrWiX"} alt={"Phú Quốc"} className={"w-16 h-16 rounded-md object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
          <div>
            <p className={"font-title text-title-md text-on-surface"}>
              {"Phú Quốc 4N3Đ nghỉ dưỡng tiết kiệm"}
            </p>
            <p className={"font-body text-body-md text-on-surface-muted tabular-nums"}>
              {"128 lượt lưu • 4.8 ★ • Công khai"}
            </p>
          </div>
        </Link>
      </div>
    </section>
  </main>
</div>

    </div>
  );
}
