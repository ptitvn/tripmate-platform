import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"user-04"}>
<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl max-w-[1200px] w-full mx-auto flex flex-col gap-gutter-lg"}>
    <div className={"flex flex-wrap items-center justify-between gap-gutter-md"}>
      <div className={"flex flex-wrap items-center gap-2"}>
        <button type={"button"} className={"px-3.5 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Tất cả (4)"}
        </button>
        <button type={"button"} className={"px-3.5 py-1.5 rounded-full bg-surface border border-border text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Sắp tới (2)"}
        </button>
        <button type={"button"} className={"px-3.5 py-1.5 rounded-full bg-surface border border-border text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Bản nháp (1)"}
        </button>
        <button type={"button"} className={"px-3.5 py-1.5 rounded-full bg-surface border border-border text-on-surface font-label text-label-md"} data-demo-action={"placeholder"}>
          {"Đã hoàn thành (1)"}
        </button>
      </div>
      <div className={"inline-flex items-center gap-1 p-1 rounded-lg bg-surface border border-border"}>
        <Link href={"/trips"} className={"inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-on-surface-muted hover:text-on-surface font-label text-label-md"}>
          <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
            {"grid_view"}
          </span>
          <span>
            {"Lưới"}
          </span>
        </Link>
        <Link href={"/trips/list"} aria-current={"page"} className={"inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-secondary text-on-secondary font-label text-label-md"}>
          <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
            {"view_list"}
          </span>
          <span>
            {"Danh sách"}
          </span>
        </Link>
      </div>
    </div>
    <section className={"bg-surface border border-border rounded-xl overflow-hidden"}>
      <div className={"overflow-x-auto"}>
        <table className={"w-full text-left border-collapse"}>
          <thead>
            <tr className={"border-b border-border bg-background font-label text-label-md text-on-surface-muted"}>
              <th className={"py-3 px-gutter-md"}>
                {"Chuyến đi"}
              </th>
              <th className={"py-3 px-gutter-md"}>
                {"Thời gian"}
              </th>
              <th className={"py-3 px-gutter-md"}>
                {"Thành viên"}
              </th>
              <th className={"py-3 px-gutter-md"}>
                {"Ngân sách"}
              </th>
              <th className={"py-3 px-gutter-md"}>
                {"Trạng thái"}
              </th>
              <th className={"py-3 px-gutter-md text-right"}>
                {"Thao tác"}
              </th>
            </tr>
          </thead>
          <tbody className={"divide-y divide-border font-body text-body-md text-on-surface"}>
            <tr className={"hover:bg-background/60"}>
              <td className={"py-3.5 px-gutter-md"}>
                <div className={"flex items-center gap-3"}>
                  <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đà Lạt"} className={"w-12 h-12 rounded-md object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
                  <div>
                    <p className={"font-title text-title-md text-on-surface"}>
                      {"Đà Lạt 4N3Đ cùng nhóm Đại học"}
                    </p>
                    <p className={"font-body text-label-md text-on-surface-muted"}>
                      {"Lâm Đồng"}
                    </p>
                  </div>
                </div>
              </td>
              <td className={"py-3.5 px-gutter-md tabular-nums"}>
                {"18/12 – 21/12/2026"}
              </td>
              <td className={"py-3.5 px-gutter-md tabular-nums"}>
                {"4 người"}
              </td>
              <td className={"py-3.5 px-gutter-md font-mono text-mono-md tabular-nums"}>
                {"4.85M / 8.5M"}
              </td>
              <td className={"py-3.5 px-gutter-md"}>
                <span className={"px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-md"}>
                  {"Sắp tới"}
                </span>
              </td>
              <td className={"py-3.5 px-gutter-md text-right"}>
                <Link href={"/trips/overview"} className={"font-label text-label-md text-primary hover:text-primary-hover"}>
                  {"Mở →"}
                </Link>
              </td>
            </tr>
            <tr className={"hover:bg-background/60"}>
              <td className={"py-3.5 px-gutter-md"}>
                <div className={"flex items-center gap-3"}>
                  <img src={"https://lh3.googleusercontent.com/aida/ALJJyrA_fuKEAGyiw5BWY8FhNNvlnoyuJex4nhnQkVhcYLDmqR4YSbj7kQNGXBBeoeGt9MrFxAQx6osnJZxt4ED4Iue0YRatDpYyPdmJer3u3OhPkVTyjQx9NTupPWk46adQurD4qTU_I2_vCGAdNxgy5mHi8T-zHGBS_frcN7j144CxEi1MEjdG6I6BHuAdIGcX8-urLYcXAQFDUWmAkPVYK4GIz6EtABF2Qf4K25sKM5CDvWf1bfkc"} alt={"Hà Giang"} className={"w-12 h-12 rounded-md object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
                  <div>
                    <p className={"font-title text-title-md text-on-surface"}>
                      {"Hà Giang Loop 3N2Đ"}
                    </p>
                    <p className={"font-body text-label-md text-on-surface-muted"}>
                      {"Hà Giang"}
                    </p>
                  </div>
                </div>
              </td>
              <td className={"py-3.5 px-gutter-md tabular-nums"}>
                {"15/01 – 17/01/2027"}
              </td>
              <td className={"py-3.5 px-gutter-md tabular-nums"}>
                {"2 người"}
              </td>
              <td className={"py-3.5 px-gutter-md font-mono text-mono-md tabular-nums"}>
                {"6.400.000₫"}
              </td>
              <td className={"py-3.5 px-gutter-md"}>
                <span className={"px-2.5 py-1 rounded-full bg-secondary text-on-secondary font-label text-label-md"}>
                  {"Sắp tới"}
                </span>
              </td>
              <td className={"py-3.5 px-gutter-md text-right"}>
                <Link href={"/trips/overview"} className={"font-label text-label-md text-primary hover:text-primary-hover"}>
                  {"Mở →"}
                </Link>
              </td>
            </tr>
            <tr className={"hover:bg-background/60"}>
              <td className={"py-3.5 px-gutter-md"}>
                <div className={"flex items-center gap-3"}>
                  <img src={"https://lh3.googleusercontent.com/aida/ALJJyrAgWRnRW6e8BzgSc-kjmjT2WwyXhYuPTxjYft95XEXSypntPfPsRcyk8niuw1NGM00LDWlcJfu1QBRuajzyXbVA7Id2yIg06SOjSSChlk4B2b4LmkbSCjX6UcztDMJbVdpmbKPoNWZljOawx56ZzCUEKBwMEk9KXhBTA3MCClN3xHHhaOLjQAs5BmemPujl2Bf6qB3hkr3OLRcbt2QlTKCo-_4IQH7lwOwsa_IS0AakmlhVsg"} alt={"Hội An"} className={"w-12 h-12 rounded-md object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
                  <div>
                    <p className={"font-title text-title-md text-on-surface"}>
                      {"Đà Nẵng – Hội An Tết 2027"}
                    </p>
                    <p className={"font-body text-label-md text-on-surface-muted"}>
                      {"Quảng Nam"}
                    </p>
                  </div>
                </div>
              </td>
              <td className={"py-3.5 px-gutter-md"}>
                {"Chưa chốt ngày"}
              </td>
              <td className={"py-3.5 px-gutter-md tabular-nums"}>
                {"5 người"}
              </td>
              <td className={"py-3.5 px-gutter-md font-mono text-mono-md tabular-nums"}>
                {"Chưa thiết lập"}
              </td>
              <td className={"py-3.5 px-gutter-md"}>
                <span className={"px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-md"}>
                  {"Bản nháp"}
                </span>
              </td>
              <td className={"py-3.5 px-gutter-md text-right"}>
                <Link href={"/ai-planner"} className={"font-label text-label-md text-primary hover:text-primary-hover"}>
                  {"Chỉnh sửa →"}
                </Link>
              </td>
            </tr>
            <tr className={"hover:bg-background/60"}>
              <td className={"py-3.5 px-gutter-md"}>
                <div className={"flex items-center gap-3"}>
                  <img src={"https://lh3.googleusercontent.com/aida/ALJJyrC6dFO2g00WzzHkDkwv_2LL6d-hEDpk8TAfrWDrzeEq_x82VYo5Cz7DqmffF0E6n_6jgiRvSHyGPwmOBJnAJZNYYNncimGRLCL4nNgjmAKSltGJ1x-a3FsJCCjmYvTu0pmv3TBTIYZ1EBzQ17awXCw5dd2xnHXq4xVrrZ5GjtNx11ZmGqDYXm_7w4W0wRo4o0LZUZ2VF6wGRT3FoaqBMlmwxktdY4DBo-z5qqFGBO_OV6rCrWiX"} alt={"Phú Quốc"} className={"w-full max-w-[48px] h-12 rounded-md object-cover shrink-0"} loading={"lazy"} decoding={"async"} />
                  <div>
                    <p className={"font-title text-title-md text-on-surface"}>
                      {"Phú Quốc nghỉ dưỡng hè"}
                    </p>
                    <p className={"font-body text-label-md text-on-surface-muted"}>
                      {"Kiên Giang"}
                    </p>
                  </div>
                </div>
              </td>
              <td className={"py-3.5 px-gutter-md tabular-nums"}>
                {"10/07 – 13/07/2026"}
              </td>
              <td className={"py-3.5 px-gutter-md tabular-nums"}>
                {"6 người"}
              </td>
              <td className={"py-3.5 px-gutter-md font-mono text-mono-md tabular-nums"}>
                {"22.800.000₫"}
              </td>
              <td className={"py-3.5 px-gutter-md"}>
                <span className={"px-2.5 py-1 rounded-full bg-background border border-border text-on-surface-muted font-label text-label-md"}>
                  {"Hoàn thành"}
                </span>
              </td>
              <td className={"py-3.5 px-gutter-md text-right"}>
                <Link href={"/trips/overview"} className={"font-label text-label-md text-primary hover:text-primary-hover"}>
                  {"Báo cáo →"}
                </Link>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </main>
</div>

    </div>
  );
}
