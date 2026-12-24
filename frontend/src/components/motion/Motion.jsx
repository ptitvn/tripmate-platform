'use client';
import { useEffect, useState } from 'react';
import './motion.css';

export const INTRO_SESSION_KEY = 'tripmate_play_intro';

export function markPlayLoginIntro() {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
  } catch {
    // ignore storage errors
  }
}

/**
 * Mount once inside WorkspaceLayout (never remount with React key).
 * Plays Circular Reveal intro ONLY once right after successful login (incl. Google OAuth),
 * removes flag inside rAF so React Strict Mode double-mount in dev never swallows the intro,
 * cleans up veil on animation end or fallback timer, and stops immediately on interaction.
 */
export function TripIntro({ icon, children }) {
  const [play, setPlay] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    let shouldPlay = false;
    try {
      shouldPlay = window.sessionStorage.getItem(INTRO_SESSION_KEY) === '1';
    } catch {
      shouldPlay = false;
    }

    if (!shouldPlay) return undefined;
    if (reduced) {
      try {
        window.sessionStorage.removeItem(INTRO_SESSION_KEY);
      } catch {
        // ignore storage errors
      }
      return undefined;
    }

    const raf = window.requestAnimationFrame(() => {
      try {
        window.sessionStorage.removeItem(INTRO_SESSION_KEY);
      } catch {
        // ignore storage errors
      }
      setPlay(true);
    });
    const fallbackTimer = window.setTimeout(() => setPlay(false), 1500);
    const stopNow = () => setPlay(false);

    window.addEventListener('pointerdown', stopNow, { once: true, passive: true });
    window.addEventListener('keydown', stopNow, { once: true });

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(fallbackTimer);
      window.removeEventListener('pointerdown', stopNow);
      window.removeEventListener('keydown', stopNow);
    };
  }, []);

  return (
    <div className={play ? 'voyage intro' : 'voyage'}>
      {play && (
        <div
          className="voyageVeil"
          aria-hidden="true"
          onAnimationEnd={e => {
            if (e.animationName === 'vHide') setPlay(false);
          }}
        >
          <span className="voyageVeilLogo">{icon}</span>
        </div>
      )}
      {children}
    </div>
  );
}

/**
 * Animates ONLY the workspace content area when switching routes.
 * Sidebar & Header remain mounted and completely still.
 */
export function TripSection({ routeKey, children }) {
  return (
    <div key={routeKey} className="voyagePage flex-1 min-w-0 flex flex-col">
      {children}
    </div>
  );
}
