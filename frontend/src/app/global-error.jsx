'use client';
import Link from 'next/link';

export default function GlobalError({ error, reset }) {
  return (
    <html lang="vi">
      <body className="min-h-screen flex items-center justify-center bg-[#F8F7F3] text-[#102F43] p-6">
        <main className="max-w-md w-full rounded-2xl border border-[#E2E8F0] bg-white p-8 shadow-sm text-center flex flex-col gap-4">
          <h1 className="text-2xl font-extrabold tracking-tight">Đã xảy ra sự cố không mong muốn</h1>
          <p className="text-sm text-[#475569] leading-relaxed">
            Hệ thống tạm thời gặp lỗi hiển thị. Vui lòng thử tải lại trang. Nếu lỗi tiếp tục xảy ra, hãy liên hệ hỗ trợ.
          </p>
          {error?.digest && (
            <p className="text-xs font-mono text-[#64748B]">Mã tra cứu: {error.digest}</p>
          )}
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => reset?.()}
              className="px-5 py-2.5 rounded-full bg-[#007F7B] text-white text-sm font-semibold hover:bg-[#06695F] transition-colors"
            >
              Thử lại
            </button>
            <Link
              href="/"
              className="px-5 py-2.5 rounded-full border border-[#CBD5E1] text-sm font-semibold text-[#102F43] hover:bg-[#F1F5F9] transition-colors"
            >
              Về trang chủ
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
