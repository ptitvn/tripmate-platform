import Link from "next/link";

export default function Screen(){
  return (
    <div className={"bg-background text-on-background font-body antialiased min-h-screen flex flex-col justify-center items-center p-gutter-md"} data-screen={"auth-08"}>

<main className={"max-w-md w-full bg-surface border border-border rounded-xl p-gutter-xl shadow-sm flex flex-col items-center text-center gap-gutter-lg"}>
  <span className={"w-14 h-14 rounded-full bg-error-container text-on-error-container flex items-center justify-center"}>
    <span className={"material-symbols-outlined text-[28px]"} aria-hidden={"true"}>
      {"gpp_maybe"}
    </span>
  </span>
  <div className={"flex flex-col gap-2"}>
    <span className={"self-center px-3 py-1 rounded-full bg-error-container text-on-error-container font-label text-label-md"}>
      {"Phiên đăng nhập hết hạn"}
    </span>
    <h1 className={"font-headline text-headline-sm text-on-surface"}>
      {"Không thể xác thực truy cập"}
    </h1>
    <p className={"font-body text-body-md text-on-surface-muted"}>
      {"\n        Liên kết xác minh đã hết hạn hoặc phiên đăng nhập của bạn không còn hợp lệ. Để bảo vệ dữ liệu chuyến đi riêng tư, vui lòng đăng nhập lại.\n      "}
    </p>
  </div>
  <div className={"w-full flex flex-col gap-gutter-sm"}>
    <Link href={"/login"} className={"w-full py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg"}>
      {"\n        Đăng nhập lại\n      "}
    </Link>
    <Link href={"/"} className={"w-full py-2.5 rounded-md bg-surface border border-border text-on-surface hover:border-primary font-label text-label-lg"}>
      {"\n        Về trang chủ\n      "}
    </Link>
  </div>
</main>

    </div>
  );
}
