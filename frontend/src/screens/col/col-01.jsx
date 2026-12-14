
export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"col-01"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl max-w-[1040px] w-full mx-auto flex flex-col gap-gutter-lg"}>
    <section className={"bg-surface border border-border rounded-xl overflow-hidden"}>
      <div className={"p-gutter-md border-b border-border flex items-center justify-between"}>
        <h1 className={"font-title text-title-lg text-on-surface"}>
          {"Thành viên nhóm (4 người)"}
        </h1>
        <span className={"font-label text-label-md text-on-surface-muted"}>
          {"Chủ chuyến đi có toàn quyền chỉnh sửa"}
        </span>
      </div>
      <div className={"divide-y divide-border"}>
        <div className={"p-gutter-md flex items-center justify-between gap-4"}>
          <div className={"flex items-center gap-3"}>
            <img src={"https://lh3.googleusercontent.com/aida/ALJJyrD4NLQHt559AeNUSxi78X2x-Nhz9_bmIBgGvjxLmt8dE5RxJChnaluPfkD5U3n8b4lDgUCmu6itJPdlo-FfOBZTzxfNqCkkbbxibibDs2oWw0wM2Qc3ulk16hgmgbvuBRiKd639Pm_0KQPnIRKarJkE5XFi-sSNbrh63O1Kzvao2qX0AjeJ5iau1MBHUA38kTFL7Tfs3bmOTMqHqxfXmC8bW1ep00SUHP4CtDWs3mP0TWN946k"} alt={"Nguyễn Minh Anh"} className={"w-10 h-10 rounded-full object-cover"} loading={"lazy"} decoding={"async"} />
            <div>
              <p className={"font-title text-title-md text-on-surface"}>
                {"Nguyễn Minh Anh (Bạn)"}
              </p>
              <p className={"font-body text-body-md text-on-surface-muted"}>
                {"minhanh.travel@gmail.com"}
              </p>
            </div>
          </div>
          <span className={"px-3 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-md"}>
            {"Trưởng nhóm"}
          </span>
        </div>
        <div className={"p-gutter-md flex items-center justify-between gap-4"}>
          <div className={"flex items-center gap-3"}>
            <span className={"w-10 h-10 rounded-full bg-secondary text-on-secondary font-label text-label-lg flex items-center justify-center"}>
              {"TV"}
            </span>
            <div>
              <p className={"font-title text-title-md text-on-surface"}>
                {"Trần Thảo Vy"}
              </p>
              <p className={"font-body text-body-md text-on-surface-muted"}>
                {"thaovy.design@gmail.com"}
              </p>
            </div>
          </div>
          <select aria-label={"Quyền của Trần Thảo Vy"} className={"px-3 py-1.5 rounded-md bg-background border border-border font-label text-label-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Biên tập viên"}>
            <option>
              {"Biên tập viên"}
            </option>
            <option>
              {"Chỉ xem"}
            </option>
            <option>
              {"Xóa khỏi nhóm"}
            </option>
          </select>
        </div>
        <div className={"p-gutter-md flex items-center justify-between gap-4"}>
          <div className={"flex items-center gap-3"}>
            <span className={"w-10 h-10 rounded-full bg-accent-container text-on-accent-container font-label text-label-lg flex items-center justify-center"}>
              {"HN"}
            </span>
            <div>
              <p className={"font-title text-title-md text-on-surface"}>
                {"Lê Hoàng Nam"}
              </p>
              <p className={"font-body text-body-md text-on-surface-muted"}>
                {"hoangnam.it@gmail.com"}
              </p>
            </div>
          </div>
          <select aria-label={"Quyền của Lê Hoàng Nam"} className={"px-3 py-1.5 rounded-md bg-background border border-border font-label text-label-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Biên tập viên"}>
            <option>
              {"Biên tập viên"}
            </option>
            <option>
              {"Chỉ xem"}
            </option>
            <option>
              {"Xóa khỏi nhóm"}
            </option>
          </select>
        </div>
        <div className={"p-gutter-md flex items-center justify-between gap-4"}>
          <div className={"flex items-center gap-3"}>
            <span className={"w-10 h-10 rounded-full bg-background border border-border text-on-surface font-label text-label-lg flex items-center justify-center"}>
              {"QB"}
            </span>
            <div>
              <p className={"font-title text-title-md text-on-surface"}>
                {"Phạm Quốc Bảo"}
              </p>
              <p className={"font-body text-body-md text-on-surface-muted"}>
                {"quocbao.99@gmail.com"}
              </p>
            </div>
          </div>
          <select aria-label={"Quyền của Phạm Quốc Bảo"} className={"px-3 py-1.5 rounded-md bg-background border border-border font-label text-label-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} defaultValue={"Chỉ xem"}>
            <option>
              {"Biên tập viên"}
            </option>
            <option>
              {"Chỉ xem"}
            </option>
            <option>
              {"Xóa khỏi nhóm"}
            </option>
          </select>
        </div>
      </div>
    </section>
  </main>
</div>

    </div>
  );
}
