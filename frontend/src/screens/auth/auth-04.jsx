import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col justify-center items-center p-gutter-md"} data-screen={"auth-04"}>

<main className={"max-w-md w-full bg-surface border border-border rounded-xl p-gutter-xl shadow-sm flex flex-col gap-gutter-lg"}>
  <div className={"flex items-center gap-2.5"}>
    <span className={"w-9 h-9 rounded-md bg-primary text-on-primary flex items-center justify-center"}>
      <span className={"material-symbols-outlined text-[20px]"} aria-hidden={"true"}>
        {"lock_reset"}
      </span>
    </span>
    <span className={"font-headline text-title-lg text-on-surface"}>
      {"TripMate AI"}
    </span>
  </div>
  <div className={"flex flex-col gap-1"}>
    <h1 className={"font-headline text-headline-sm text-on-surface"}>
      {"Quên mật khẩu?"}
    </h1>
    <p className={"font-body text-body-md text-on-surface-muted"}>
      {"Nhập địa chỉ email đã đăng ký, chúng tôi sẽ gửi hướng dẫn đặt lại mật khẩu mới cho bạn."}
    </p>
  </div>
  <form className={"flex flex-col gap-gutter-md"} data-next-route={"/screens/auth-05"}>
    <label className={"flex flex-col gap-1.5"}>
      <span className={"font-label text-label-md text-on-surface"}>
        {"Địa chỉ email"}
      </span>
      <input type={"email"} required={true} placeholder={"minhanh@example.com"} className={"w-full px-3.5 py-2.5 rounded-md bg-background border border-border text-on-surface placeholder:text-on-surface-muted font-body text-body-md focus:border-primary focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-primary focus:outline-none"} />
    </label>
    <button type={"submit"} className={"w-full py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
      {"\n        Gửi liên kết đặt lại mật khẩu\n      "}
    </button>
  </form>
  <Link href={"/login"} className={"inline-flex items-center justify-center gap-1.5 font-label text-label-md text-on-surface-muted hover:text-on-surface"}>
    <span className={"material-symbols-outlined text-[16px]"} aria-hidden={"true"}>
      {"arrow_back"}
    </span>
    <span>
      {"Quay lại đăng nhập"}
    </span>
  </Link>
</main>

    </div>
  );
}
