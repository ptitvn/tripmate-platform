'use client';

import { useEffect, useId } from 'react';

// Reference-counted lock registry so nested Modals/Drawers never unlock body early.
const activeLocks = new Set();
let savedState = null;

function preventBackgroundTouchMove(e) {
  const target = e.target;
  if (target && typeof target.closest === 'function') {
    const dialogBody = target.closest('[data-tm-scroll-region="true"]');
    if (dialogBody) return;
  }
  if (e.cancelable) {
    e.preventDefault();
  }
}

function lockBodyScroll() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (savedState !== null) return;

  const docEl = document.documentElement;
  const body = document.body;
  const scrollY = window.scrollY || docEl.scrollTop || 0;
  const scrollbarWidth = Math.max(0, window.innerWidth - docEl.clientWidth);

  savedState = {
    scrollY,
    htmlOverflow: docEl.style.overflow,
    htmlOverscroll: docEl.style.overscrollBehavior,
    bodyPaddingRight: body.style.paddingRight,
  };

  // Lock overflow ONLY on html (documentElement), NOT body — setting overflow:hidden on body
  // makes body a scroll container and breaks position:sticky sidebars/headers!
  docEl.style.overflow = 'hidden';
  docEl.style.overscrollBehavior = 'none';
  if (scrollbarWidth > 0) {
    const computedPadding = parseFloat(window.getComputedStyle(body).paddingRight || '0') || 0;
    body.style.paddingRight = `${computedPadding + scrollbarWidth}px`;
  }

  document.addEventListener('touchmove', preventBackgroundTouchMove, { passive: false });
}

function unlockBodyScroll() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (activeLocks.size > 0 || savedState === null) return;

  const docEl = document.documentElement;
  const body = document.body;
  const prev = savedState;
  savedState = null;

  document.removeEventListener('touchmove', preventBackgroundTouchMove);

  docEl.style.overflow = prev.htmlOverflow;
  docEl.style.overscrollBehavior = prev.htmlOverscroll;
  body.style.paddingRight = prev.bodyPaddingRight;

  if (Math.abs((window.scrollY || 0) - prev.scrollY) > 1) {
    window.scrollTo({ top: prev.scrollY, left: 0, behavior: 'instant' });
  }
}

export function useScrollLock(locked) {
  const lockId = useId();

  useEffect(() => {
    if (!locked) return undefined;
    activeLocks.add(lockId);
    lockBodyScroll();

    return () => {
      activeLocks.delete(lockId);
      unlockBodyScroll();
    };
  }, [locked, lockId]);
}

export function getActiveScrollLockCount() {
  return activeLocks.size;
}
