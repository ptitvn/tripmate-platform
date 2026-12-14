import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col justify-center items-center p-gutter-md"} data-screen={"auth-05"}>

<main className={"max-w-md w-full bg-surface border border-border rounded-xl p-gutter-xl shadow-sm flex flex-col items-center text-center gap-gutter-lg"}>
  <span className={"w-14 h-14 rounded-full bg-secondary text-primary flex items-center justify-center"}>
    <span className={"material-symbols-outlined text-[28px]"} aria-hidden={"true"}>
      {"send"}
    </span>
  </span>
  <div className={"flex flex-col gap-2"}>
    <h1 className={"font-headline text-headline-sm text-on-surface"}>
      {"Email đặt lại mật khẩu đã được gửi"}
    </h1>
    <p className={"font-body text-body-md text-on-surface-muted"}>
      {"\n        Nếu tài khoản tồn tại với email "}
      <strong>
        {"minhanh@example.com"}
      </strong>
      {", bạn sẽ nhận được liên kết đặt lại mật khẩu trong vài phút (hiệu lực 15 phút).\n      "}
    </p>
  </div>
  <div className={"w-full flex flex-col gap-gutter-sm"}>
    <Link href={"/screens/auth-06"} className={"w-full py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
      {"\n        Mở trang đặt lại mật khẩu\n      "}
    </Link>
    <button type={"button"} className={"w-full py-2.5 rounded-md bg-surface border border-border text-on-surface hover:border-primary font-label text-label-lg"} data-demo-action={"placeholder"}>
      {"\n        Gửi lại email\n      "}
    </button>
  </div>
  <Link href={"/login"} className={"font-label text-label-md text-on-surface-muted hover:text-on-surface"}>
    {"\n      Quay lại đăng nhập\n    "}
  </Link>
</main>

    </div>
  );
}
