import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col justify-center items-center p-gutter-md"} data-screen={"auth-06"}>

<main className={"max-w-md w-full bg-surface border border-border rounded-xl p-gutter-xl shadow-sm flex flex-col gap-gutter-lg"}>
  <div className={"flex flex-col gap-1"}>
    <h1 className={"font-headline text-headline-sm text-on-surface"}>
      {"Tạo mật khẩu mới"}
    </h1>
    <p className={"font-body text-body-md text-on-surface-muted"}>
      {"Chọn mật khẩu an toàn mà bạn chưa từng sử dụng trước đây."}
    </p>
  </div>
  <form className={"flex flex-col gap-gutter-md"} data-next-route={"/screens/auth-07"}>
    <label className={"flex flex-col gap-1.5"}>
      <span className={"font-label text-label-md text-on-surface"}>
        {"Mật khẩu mới"}
      </span>
      <input type={"password"} required={true} placeholder={"••••••••"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} data-auth-password={"true"} />
    </label>
    <label className={"flex flex-col gap-1.5"}>
      <span className={"font-label text-label-md text-on-surface"}>
        {"Xác nhận mật khẩu mới"}
      </span>
      <input type={"password"} required={true} placeholder={"••••••••"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} data-auth-password={"true"} />
    </label>
    <ul className={"p-3 rounded-lg bg-background border border-border flex flex-col gap-1.5 font-body text-body-md text-on-surface-muted"}>
      <li className={"flex items-center gap-2 text-primary"}>
        <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
          {"check_circle"}
        </span>
        {" Tối thiểu 8 ký tự"}
      </li>
      <li className={"flex items-center gap-2 text-primary"}>
        <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
          {"check_circle"}
        </span>
        {" Bao gồm chữ hoa, chữ thường và số"}
      </li>
    </ul>
    <button type={"submit"} className={"w-full py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
      {"\n        Lưu mật khẩu mới\n      "}
    </button>
  </form>
</main>

    </div>
  );
}
