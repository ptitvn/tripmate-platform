import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col justify-center items-center p-gutter-md"} data-screen={"auth-07"}>

<main className={"max-w-md w-full bg-surface border border-border rounded-xl p-gutter-xl shadow-sm flex flex-col items-center text-center gap-gutter-lg"}>
  <span className={"w-14 h-14 rounded-full bg-success-container text-on-success-container flex items-center justify-center"}>
    <span className={"material-symbols-outlined text-[28px]"} aria-hidden={"true"}>
      {"check_circle"}
    </span>
  </span>
  <div className={"flex flex-col gap-2"}>
    <h1 className={"font-headline text-headline-sm text-on-surface"}>
      {"Đặt lại mật khẩu thành công"}
    </h1>
    <p className={"font-body text-body-md text-on-surface-muted"}>
      {"\n        Mật khẩu của bạn đã được cập nhật an toàn. Bây giờ bạn có thể đăng nhập lại vào TripMate AI.\n      "}
    </p>
  </div>
  <Link href={"/login"} className={"w-full py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
    {"\n      Đăng nhập ngay\n    "}
  </Link>
</main>

    </div>
  );
}
