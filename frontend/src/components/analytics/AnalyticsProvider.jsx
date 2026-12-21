'use client';
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import Script from 'next/script';
import { Analytics as VercelAnalytics } from '@vercel/analytics/next';
import { useAuth } from '@/context/AuthContext';
import { isLocalOrAutomatedEnv, sendActiveHeartbeat, trackEvent } from '@/lib/analytics';

const GA_ID = (process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '').trim();
const GA_ENABLED = process.env.NEXT_PUBLIC_GA_ENABLED === 'true' && /^G-[A-Z0-9]+$/i.test(GA_ID);
const noopSubscribe = () => () => {};

export default function AnalyticsProvider() {
  const pathname = usePathname();
  const { user } = useAuth();
  const lastTrackedPathRef = useRef('');
  const isProdBrowser = useSyncExternalStore(
    noopSubscribe,
    () => !isLocalOrAutomatedEnv(),
    () => false
  );
  const shouldLoadGa = GA_ENABLED && isProdBrowser;

  // 1. Deduplicated SPA Page View tracking
  useEffect(() => {
    if (!pathname || lastTrackedPathRef.current === pathname) return;
    lastTrackedPathRef.current = pathname;
    trackEvent('page_view', { routePath: pathname });

    if (pathname.startsWith('/explore/') && pathname.length > '/explore/'.length) {
      const slug = pathname.slice('/explore/'.length).split('/')[0];
      if (slug) trackEvent('destination_view', { routePath: pathname, targetKey: slug });
    }
  }, [pathname]);

  // 2. Controlled Active User Heartbeat (every 120s, paused when tab is hidden)
  useEffect(() => {
    if (!user?.id) return undefined;
    sendActiveHeartbeat();
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        sendActiveHeartbeat();
      }
    }, 120000);
    return () => clearInterval(interval);
  }, [user?.id]);

  return (
    <>
      {isProdBrowser && <VercelAnalytics />}
      {shouldLoadGa && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`}
            strategy="afterInteractive"
          />
          <Script id="tripmate-ga4-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              window.gtag = gtag;
              gtag('js', new Date());
              gtag('config', '${GA_ID}', { send_page_view: false, anonymize_ip: true });
            `}
          </Script>
        </>
      )}
    </>
  );
}
