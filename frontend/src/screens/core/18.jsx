
export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"18"}>







<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl max-w-[1200px] w-full mx-auto flex flex-col gap-gutter-xl"}>
    <section className={"grid grid-cols-2 lg:grid-cols-4 gap-gutter-md"}>
      <div className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-1"}>
        <span className={"font-label text-label-md text-on-surface-muted"}>
          {"Ngân sách dự kiến"}
        </span>
        <span className={"font-headline text-headline-sm text-on-surface tabular-nums"}>
          {"8.500.000₫"}
        </span>
      </div>
      <div className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-1"}>
        <span className={"font-label text-label-md text-on-surface-muted"}>
          {"Tổng đã chi"}
        </span>
        <span className={"font-headline text-headline-sm text-primary tabular-nums"}>
          {"4.850.000₫"}
        </span>
      </div>
      <div className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-1"}>
        <span className={"font-label text-label-md text-on-surface-muted"}>
          {"Còn lại"}
        </span>
        <span className={"font-headline text-headline-sm text-on-surface tabular-nums"}>
          {"3.650.000₫"}
        </span>
      </div>
      <div className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-1"}>
        <span className={"font-label text-label-md text-on-surface-muted"}>
          {"Trung bình / người"}
        </span>
        <span className={"font-headline text-headline-sm text-on-surface tabular-nums"}>
          {"1.212.500₫"}
        </span>
      </div>
    </section>
    <section className={"grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg"}>
      <div className={"lg:col-span-7 bg-surface border border-border rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-lg"}>
        <div className={"flex flex-col gap-gutter-sm"}>
          <div className={"flex items-center justify-between"}>
            <h2 className={"font-title text-title-lg text-on-surface"}>
              {"Tiến độ ngân sách"}
            </h2>
            <span className={"px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-md tabular-nums"}>
              {"57% đã sử dụng"}
            </span>
          </div>
          <div className={"w-full h-3 rounded-full bg-background overflow-hidden"}>
            <div className={"h-full bg-primary rounded-full w-[57%]"}></div>
          </div>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Chi tiêu đang trong tầm kiểm soát. Còn lại 3.650.000₫ cho các hoạt động tiếp theo."}
          </p>
        </div>
        <div className={"grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm pt-gutter-md border-t border-border"}>
          <div className={"p-3 rounded-lg bg-background border border-border"}>
            <p className={"font-label text-label-md text-on-surface-muted"}>
              {"Lưu trú"}
            </p>
            <p className={"font-mono text-mono-md text-on-surface tabular-nums"}>
              {"2.400.000₫"}
            </p>
          </div>
          <div className={"p-3 rounded-lg bg-background border border-border"}>
            <p className={"font-label text-label-md text-on-surface-muted"}>
              {"Di chuyển"}
            </p>
            <p className={"font-mono text-mono-md text-on-surface tabular-nums"}>
              {"1.200.000₫"}
            </p>
          </div>
          <div className={"p-3 rounded-lg bg-background border border-border"}>
            <p className={"font-label text-label-md text-on-surface-muted"}>
              {"Ăn uống"}
            </p>
            <p className={"font-mono text-mono-md text-on-surface tabular-nums"}>
              {"950.000₫"}
            </p>
          </div>
          <div className={"p-3 rounded-lg bg-background border border-border"}>
            <p className={"font-label text-label-md text-on-surface-muted"}>
              {"Tham quan"}
            </p>
            <p className={"font-mono text-mono-md text-on-surface tabular-nums"}>
              {"300.000₫"}
            </p>
          </div>
        </div>
      </div>
      <div className={"lg:col-span-5 bg-surface border border-border rounded-xl p-gutter-lg flex flex-col sm:flex-row items-center gap-gutter-lg"}>
        <div className={"relative w-36 h-36 shrink-0 flex items-center justify-center"}>
          <svg className={"w-36 h-36 -rotate-90"} viewBox={"0 0 36 36"} aria-label={"Biểu đồ tỷ trọng chi tiêu"}>
            <circle cx={"18"} cy={"18"} r={"15.915"} fill={"none"} stroke={"#E2E8F0"} strokeWidth={"4.2"}></circle>
            <circle cx={"18"} cy={"18"} r={"15.915"} fill={"none"} stroke={"#087F73"} strokeWidth={"4.2"} strokeDasharray={"49 51"} strokeDashoffset={"0"}></circle>
            <circle cx={"18"} cy={"18"} r={"15.915"} fill={"none"} stroke={"#F59E0B"} strokeWidth={"4.2"} strokeDasharray={"25 75"} strokeDashoffset={"-49"}></circle>
            <circle cx={"18"} cy={"18"} r={"15.915"} fill={"none"} stroke={"#16A34A"} strokeWidth={"4.2"} strokeDasharray={"20 80"} strokeDashoffset={"-74"}></circle>
          </svg>
          <div className={"absolute inset-0 flex flex-col items-center justify-center text-center"}>
            <span className={"font-label text-label-sm text-on-surface-muted"}>
              {"Đã chi"}
            </span>
            <span className={"font-mono text-mono-md text-on-surface tabular-nums"}>
              {"4.85M"}
            </span>
          </div>
        </div>
        <div className={"flex-1 w-full flex flex-col gap-2"}>
          <h2 className={"font-title text-title-md text-on-surface"}>
            {"Tỷ trọng chi tiêu"}
          </h2>
          <div className={"flex items-center justify-between font-body text-body-md"}>
            <span className={"flex items-center gap-2 text-on-surface"}>
              <span className={"w-2.5 h-2.5 rounded-full bg-primary"}></span>
              {"Lưu trú"}
            </span>
            <span className={"font-mono text-mono-md text-on-surface tabular-nums"}>
              {"49%"}
            </span>
          </div>
          <div className={"flex items-center justify-between font-body text-body-md"}>
            <span className={"flex items-center gap-2 text-on-surface"}>
              <span className={"w-2.5 h-2.5 rounded-full bg-accent"}></span>
              {"Di chuyển"}
            </span>
            <span className={"font-mono text-mono-md text-on-surface tabular-nums"}>
              {"25%"}
            </span>
          </div>
          <div className={"flex items-center justify-between font-body text-body-md"}>
            <span className={"flex items-center gap-2 text-on-surface"}>
              <span className={"w-2.5 h-2.5 rounded-full bg-success"}></span>
              {"Ăn uống"}
            </span>
            <span className={"font-mono text-mono-md text-on-surface tabular-nums"}>
              {"20%"}
            </span>
          </div>
          <div className={"flex items-center justify-between font-body text-body-md"}>
            <span className={"flex items-center gap-2 text-on-surface"}>
              <span className={"w-2.5 h-2.5 rounded-full bg-border-strong"}></span>
              {"Tham quan"}
            </span>
            <span className={"font-mono text-mono-md text-on-surface tabular-nums"}>
              {"6%"}
            </span>
          </div>
        </div>
      </div>
    </section>
    <section className={"bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
      <div className={"flex items-center justify-between gap-2"}>
        <h2 className={"font-title text-title-lg text-on-surface"}>
          {"Số dư ròng từng thành viên (4 người)"}
        </h2>
        <span className={"font-body text-body-md text-on-surface-muted tabular-nums"}>
          {"Mức chia bình quân: 1.212.500₫ / người"}
        </span>
      </div>
      <div className={"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md"}>
        <div className={"p-gutter-md rounded-lg bg-background border border-border flex flex-col gap-1"}>
          <div className={"flex items-center justify-between"}>
            <span className={"font-label text-label-lg text-on-surface"}>
              {"Thảo Vy"}
            </span>
            <span className={"px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-mono text-label-md tabular-nums"}>
              {"+1.187.500₫"}
            </span>
          </div>
          <span className={"font-body text-body-md text-on-surface-muted tabular-nums"}>
            {"Đã ứng: 2.400.000₫"}
          </span>
        </div>
        <div className={"p-gutter-md rounded-lg bg-background border border-border flex flex-col gap-1"}>
          <div className={"flex items-center justify-between"}>
            <span className={"font-label text-label-lg text-on-surface"}>
              {"Minh Anh"}
            </span>
            <span className={"px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-mono text-label-md tabular-nums"}>
              {"-12.500₫"}
            </span>
          </div>
          <span className={"font-body text-body-md text-on-surface-muted tabular-nums"}>
            {"Đã ứng: 1.200.000₫"}
          </span>
        </div>
        <div className={"p-gutter-md rounded-lg bg-background border border-border flex flex-col gap-1"}>
          <div className={"flex items-center justify-between"}>
            <span className={"font-label text-label-lg text-on-surface"}>
              {"Hoàng Nam"}
            </span>
            <span className={"px-2 py-0.5 rounded-full bg-warning-container text-on-warning-container font-mono text-label-md tabular-nums"}>
              {"-562.500₫"}
            </span>
          </div>
          <span className={"font-body text-body-md text-on-surface-muted tabular-nums"}>
            {"Đã ứng: 650.000₫"}
          </span>
        </div>
        <div className={"p-gutter-md rounded-lg bg-background border border-border flex flex-col gap-1"}>
          <div className={"flex items-center justify-between"}>
            <span className={"font-label text-label-lg text-on-surface"}>
              {"Quốc Bảo"}
            </span>
            <span className={"px-2 py-0.5 rounded-full bg-error-container text-on-error-container font-mono text-label-md tabular-nums"}>
              {"-612.500₫"}
            </span>
          </div>
          <span className={"font-body text-body-md text-on-surface-muted tabular-nums"}>
            {"Đã ứng: 600.000₫"}
          </span>
        </div>
      </div>
    </section>
    <section className={"grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg"}>
      <div className={"lg:col-span-8 bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-gutter-md"}>
        <div className={"flex items-center justify-between gap-2"}>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            {"Giao dịch chi tiêu"}
          </h2>
          <select aria-label={"Lọc danh mục"} className={"px-3 py-1.5 rounded-md bg-background border border-border text-on-surface font-label text-label-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"}>
            <option>
              {"Tất cả hạng mục"}
            </option>
            <option>
              {"Lưu trú"}
            </option>
            <option>
              {"Di chuyển"}
            </option>
            <option>
              {"Ăn uống"}
            </option>
          </select>
        </div>
        <div className={"overflow-x-auto"}>
          <table className={"w-full text-left border-collapse"}>
            <thead>
              <tr className={"border-b border-border font-label text-label-md text-on-surface-muted"}>
                <th className={"py-2.5 pr-4"}>
                  {"Khoản chi"}
                </th>
                <th className={"py-2.5 pr-4"}>
                  {"Hạng mục"}
                </th>
                <th className={"py-2.5 pr-4"}>
                  {"Người trả"}
                </th>
                <th className={"py-2.5 pr-4"}>
                  {"Chia nhóm"}
                </th>
                <th className={"py-2.5 text-right"}>
                  {"Số tiền"}
                </th>
              </tr>
            </thead>
            <tbody className={"font-body text-body-md text-on-surface divide-y divide-border"}>
              <tr>
                <td className={"py-3 pr-4"}>
                  <span className={"block font-label text-label-lg"}>
                    {"Homestay Rừng Thông (3 đêm)"}
                  </span>
                  <span className={"font-body text-label-md text-on-surface-muted tabular-nums"}>
                    {"10/12/2026"}
                  </span>
                </td>
                <td className={"py-3 pr-4"}>
                  <span className={"px-2.5 py-0.5 rounded-full bg-secondary text-on-secondary font-label text-label-md"}>
                    {"Lưu trú"}
                  </span>
                </td>
                <td className={"py-3 pr-4"}>
                  {"Thảo Vy"}
                </td>
                <td className={"py-3 pr-4 text-on-surface-muted"}>
                  {"4 người"}
                </td>
                <td className={"py-3 text-right font-mono text-mono-md tabular-nums"}>
                  {"2.400.000₫"}
                </td>
              </tr>
              <tr>
                <td className={"py-3 pr-4"}>
                  <span className={"block font-label text-label-lg"}>
                    {"Vé xe giường nằm khứ hồi"}
                  </span>
                  <span className={"font-body text-label-md text-on-surface-muted tabular-nums"}>
                    {"11/12/2026"}
                  </span>
                </td>
                <td className={"py-3 pr-4"}>
                  <span className={"px-2.5 py-0.5 rounded-full bg-accent-container text-on-accent-container font-label text-label-md"}>
                    {"Di chuyển"}
                  </span>
                </td>
                <td className={"py-3 pr-4"}>
                  {"Minh Anh"}
                </td>
                <td className={"py-3 pr-4 text-on-surface-muted"}>
                  {"4 người"}
                </td>
                <td className={"py-3 text-right font-mono text-mono-md tabular-nums"}>
                  {"1.200.000₫"}
                </td>
              </tr>
              <tr>
                <td className={"py-3 pr-4"}>
                  <span className={"block font-label text-label-lg"}>
                    {"Lẩu gà lá é Tao Ngộ"}
                  </span>
                  <span className={"font-body text-label-md text-on-surface-muted tabular-nums"}>
                    {"18/12/2026"}
                  </span>
                </td>
                <td className={"py-3 pr-4"}>
                  <span className={"px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-md"}>
                    {"Ăn uống"}
                  </span>
                </td>
                <td className={"py-3 pr-4"}>
                  {"Hoàng Nam"}
                </td>
                <td className={"py-3 pr-4 text-on-surface-muted"}>
                  {"4 người"}
                </td>
                <td className={"py-3 text-right font-mono text-mono-md tabular-nums"}>
                  {"650.000₫"}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div className={"lg:col-span-4 bg-surface border border-border rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-md"}>
        <div className={"flex flex-col gap-gutter-sm"}>
          <h2 className={"font-title text-title-lg text-on-surface"}>
            {"Gợi ý chia tiền nhóm"}
          </h2>
          <p className={"font-body text-body-md text-on-surface-muted"}>
            {"Tính toán tự động để cân bằng chi phí (chỉ mang tính ghi chú, không phải chuyển khoản trực tiếp)."}
          </p>
          <div className={"p-3 rounded-lg bg-background border border-border flex items-center justify-between"}>
            <span className={"font-body text-body-md text-on-surface"}>
              {"Hoàng Nam → Thảo Vy"}
            </span>
            <span className={"font-mono text-mono-md text-primary tabular-nums"}>
              {"562.500₫"}
            </span>
          </div>
          <div className={"p-3 rounded-lg bg-background border border-border flex items-center justify-between"}>
            <span className={"font-body text-body-md text-on-surface"}>
              {"Quốc Bảo → Thảo Vy"}
            </span>
            <span className={"font-mono text-mono-md text-primary tabular-nums"}>
              {"612.500₫"}
            </span>
          </div>
          <div className={"p-3 rounded-lg bg-background border border-border flex items-center justify-between"}>
            <span className={"font-body text-body-md text-on-surface"}>
              {"Minh Anh → Thảo Vy"}
            </span>
            <span className={"font-mono text-mono-md text-primary tabular-nums"}>
              {"12.500₫"}
            </span>
          </div>
        </div>
        <button type={"button"} className={"w-full py-2.5 rounded-md bg-secondary text-on-secondary hover:bg-primary-container font-label text-label-lg"} data-demo-action={"placeholder"}>
          {"\n            Đánh dấu đã tất toán\n          "}
        </button>
      </div>
    </section>
  </main>
</div>

    </div>
  );
}
