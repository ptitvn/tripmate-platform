import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import { NotificationProvider } from '@/context/NotificationContext';
import { GlobalAiAssistantProvider } from '@/context/GlobalAiAssistantContext';
import AnalyticsProvider from '@/components/analytics/AnalyticsProvider';

export const metadata = {
  title: { default: 'TripMate AI', template: '%s | TripMate AI' },
  description: 'Lên kế hoạch thông minh – Tận hưởng mọi hành trình.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Red+Hat+Mono:wght@500;600&display=swap"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap"
        />
      </head>
      <body suppressHydrationWarning>
        <AuthProvider>
          <ToastProvider>
            <NotificationProvider>
              <GlobalAiAssistantProvider>
                {children}
              </GlobalAiAssistantProvider>
              <AnalyticsProvider />
            </NotificationProvider>
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
