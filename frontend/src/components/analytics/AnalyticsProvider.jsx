'use client';
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import Script from 'next/script';
import { Analytics as VercelAnalytics } from '@vercel/analytics/next';
import { useAuth } from '@/context/AuthContext';
import {
  getStoredAnalyticsConsent,
  isLocalOrAutomatedEnv,
  sendActiveHeartbeat,
  trackEvent,
} from '@/lib/analytics';

const GA_ID = (process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '').trim();
const GA_ENABLED = process.env.NEXT_PUBLIC_GA_ENABLED === 'true' && /^G-[A-Z0-9]+$/i.test(GA_ID);
const noopSubscribe = () => () => {};

function subscribeConsent(callback) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('tripmate:consent-changed', callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener('tripmate:consent-changed', callback);
    window.removeEventListener('storage', callback);
  };
}

export default function AnalyticsProvider() {
  const pathname = usePathname();
  const { user } = useAuth();
  const lastTrackedPathRef = useRef('');

  const isProdBrowser = useSyncExternalStore(
    noopSubscribe,
    () => !isLocalOrAutomatedEnv(),
    () => false
  );

  const localConsent = useSyncExternalStore(
    subscribeConsent,
    () => getStoredAnalyticsConsent(),
    () => 'UNSET'
  );

  const consentGranted =
    user?.analyticsConsent === 'GRANTED'
      ? true
      : user?.analyticsConsent === 'DENIED'
      ? false
      : localConsent === 'GRANTED';

  const shouldLoadVercel = isProdBrowser && consentGranted;
  const shouldLoadGa = GA_ENABLED && isProdBrowser && consentGranted;

  // 1. Deduplicated SPA Page View tracking (respects explicit consent)
  useEffect(() => {
    if (!pathname || lastTrackedPathRef.current === pathname) return;
    lastTrackedPathRef.current = pathname;
    if (!consentGranted) return;
    trackEvent('page_view', { routePath: pathname, user });

    if (pathname.startsWith('/explore/') && pathname.length > '/explore/'.length) {
      const slug = pathname.slice('/explore/'.length).split('/')[0];
      if (slug) trackEvent('destination_view', { routePath: pathname, targetKey: slug, user });
    }
  }, [pathname, consentGranted, user]);

  // 2. Controlled Active User Heartbeat (every 120s, paused when tab is hidden)
  useEffect(() => {
    if (!user?.id || !consentGranted) return undefined;
    sendActiveHeartbeat();
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        sendActiveHeartbeat();
      }
    }, 120000);
    return () => clearInterval(interval);
  }, [user?.id, consentGranted]);

  return (
    <>
      {shouldLoadVercel && <VercelAnalytics />}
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
