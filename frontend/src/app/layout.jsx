import "./globals.css";

export const metadata = {
  title: { default: "TripMate – Đi cùng nhau", template: "%s | TripMate" },
  description: "Khám phá Việt Nam, lên kế hoạch và quản lý chi phí chuyến đi tự túc.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
