import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col justify-center items-center p-gutter-md"} data-screen={"auth-03"}>

<main className={"max-w-md w-full bg-surface border border-border rounded-xl p-gutter-xl shadow-sm flex flex-col items-center text-center gap-gutter-lg"}>
  <span className={"w-14 h-14 rounded-full bg-secondary text-primary flex items-center justify-center"}>
    <span className={"material-symbols-outlined text-[28px]"} aria-hidden={"true"}>
      {"mark_email_unread"}
    </span>
  </span>
  <div className={"flex flex-col gap-2"}>
    <span className={"self-center px-3 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-md"}>
      {"Đang chờ xác minh"}
    </span>
    <h1 className={"font-headline text-headline-sm text-on-surface"}>
      {"Kiểm tra hộp thư của bạn"}
    </h1>
    <p className={"font-body text-body-md text-on-surface-muted"}>
      {"\n        Chúng tôi đã gửi liên kết xác minh tới "}
      <strong>
        {"minhanh@example.com"}
      </strong>
      {". Nhấn vào liên kết trong email để kích hoạt tài khoản TripMate AI.\n      "}
    </p>
  </div>
  <div className={"w-full flex flex-col gap-gutter-sm"}>
    <Link href={"/screens/auth-09"} className={"w-full py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
      {"\n        Tôi đã xác minh email\n      "}
    </Link>
    <button type={"button"} className={"w-full py-2.5 rounded-md bg-surface border border-border text-on-surface hover:border-primary font-label text-label-lg"} data-demo-action={"placeholder"}>
      {"\n        Gửi lại email xác minh (58s)\n      "}
    </button>
  </div>
  <Link href={"/login"} className={"font-label text-label-md text-on-surface-muted hover:text-on-surface"}>
    {"\n      Quay lại trang đăng nhập\n    "}
  </Link>
</main>

    </div>
  );
}
