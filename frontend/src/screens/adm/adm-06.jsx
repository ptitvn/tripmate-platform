import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased flex-1 min-w-0 flex"} data-screen={"adm-06"}>



<div className={"flex-1 flex flex-col min-w-0"}>
  
  <main className={"flex-1 p-gutter-md lg:p-gutter-xl flex flex-col gap-gutter-lg max-w-[1200px] w-full mx-auto"}>
    <section className={"bg-surface border border-border rounded-xl overflow-hidden"}>
      <div className={"overflow-x-auto"}>
        <table className={"w-full text-left border-collapse"}>
          <thead>
            <tr className={"bg-background border-b border-border font-label text-label-md text-on-surface-muted"}>
              <th className={"py-3 px-4"}>
                {"Địa điểm"}
              </th>
              <th className={"py-3 px-4"}>
                {"Tỉnh / Thành phố"}
              </th>
              <th className={"py-3 px-4"}>
                {"Danh mục"}
              </th>
              <th className={"py-3 px-4"}>
                {"Trạng thái"}
              </th>
              <th className={"py-3 px-4 text-right"}>
                {"Thao tác"}
              </th>
            </tr>
          </thead>
          <tbody className={"divide-y divide-border font-body text-body-md"}>
            <tr>
              <td className={"py-3.5 px-4 flex items-center gap-3"}>
                <img src={"https://lh3.googleusercontent.com/aida/ALJJyrCyp9A6PgWAA-8dzXv4GaNcbTMaP6tUYYJEFM55fvvmXSbg2UTy_BFJQAo6X6rIbSDcvCcxOmu7NIw65WT4SIg0fRqpLemKRRO5IhTK-Dy0U_470fI1Qeoe68qlAZ0lDRLnbszfzxV5IcHYjY4OrXg83OolIG9WmGcCSmCPnubVCf71evSrJH4zkZZr_wisGimtGMJ9MM3HTlm8qjMRaqy2tBKYX02xjSp0EJ0dSOgOnFvb1A"} alt={"Đồi chè Cầu Đất"} className={"w-10 h-10 rounded-md object-cover"} loading={"lazy"} decoding={"async"} />
                <span className={"font-medium"}>
                  {"Đồi chè Cầu Đất"}
                </span>
              </td>
              <td className={"py-3.5 px-4"}>
                {"Lâm Đồng"}
              </td>
              <td className={"py-3.5 px-4"}>
                {"Thiên nhiên & Săn mây"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
                  {"Đã xuất bản"}
                </span>
              </td>
              <td className={"py-3.5 px-4 text-right"}>
                <Link href={"/screens/adm-08"} className={"font-label text-label-md text-primary hover:underline"}>
                  {"Chỉnh sửa"}
                </Link>
              </td>
            </tr>
            <tr>
              <td className={"py-3.5 px-4 flex items-center gap-3"}>
                <img src={"https://lh3.googleusercontent.com/aida/ALJJyrAgWRnRW6e8BzgSc-kjmjT2WwyXhYuPTxjYft95XEXSypntPfPsRcyk8niuw1NGM00LDWlcJfu1QBRuajzyXbVA7Id2yIg06SOjSSChlk4B2b4LmkbSCjX6UcztDMJbVdpmbKPoNWZljOawx56ZzCUEKBwMEk9KXhBTA3MCClN3xHHhaOLjQAs5BmemPujl2Bf6qB3hkr3OLRcbt2QlTKCo-_4IQH7lwOwsa_IS0AakmlhVsg"} alt={"Phố cổ Hội An"} className={"w-10 h-10 rounded-md object-cover"} loading={"lazy"} decoding={"async"} />
                <span className={"font-medium"}>
                  {"Phố cổ Hội An"}
                </span>
              </td>
              <td className={"py-3.5 px-4"}>
                {"Quảng Nam"}
              </td>
              <td className={"py-3.5 px-4"}>
                {"Di sản & Văn hoá"}
              </td>
              <td className={"py-3.5 px-4"}>
                <span className={"px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"}>
                  {"Đã xuất bản"}
                </span>
              </td>
              <td className={"py-3.5 px-4 text-right"}>
                <Link href={"/screens/adm-08"} className={"font-label text-label-md text-primary hover:underline"}>
                  {"Chỉnh sửa"}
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
