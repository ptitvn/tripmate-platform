'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { useScrollLock } from '@/hooks/useScrollLock';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

function getFocusableElements(container) {
  if (!container) return [];
  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
    (el) => el.offsetParent !== null || el.getClientRects().length > 0
  );
}

/**
 * Shared Portal Modal (Phase 17.1F):
 * - Renders directly into document.body via createPortal.
 * - Reference-counted scroll lock (safe when nested over a Drawer), ESC, focus trap, focus restoration.
 */
export default function Modal({
  open,
  onClose,
  children,
  ariaLabel,
  closeOnBackdrop = true,
  closeOnEsc = true,
  maxWidthClass = 'max-w-md',
  zIndexClass = 'z-[1350]',
}) {
  const isClient = useSyncExternalStore(emptySubscribe, getClientSnapshot, getServerSnapshot);
  const dialogRef = useRef(null);
  const previousFocusRef = useRef(null);

  useScrollLock(Boolean(open));

  useEffect(() => {
    if (!open) {
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        const el = previousFocusRef.current;
        previousFocusRef.current = null;
        requestAnimationFrame(() => {
          if (document.contains(el)) el.focus();
        });
      }
      return undefined;
    }

    previousFocusRef.current = document.activeElement;
    const raf = requestAnimationFrame(() => {
      if (!dialogRef.current) return;
      const focusables = getFocusableElements(dialogRef.current);
      if (focusables.length > 0) {
        focusables[0].focus();
      } else {
        dialogRef.current.focus();
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && closeOnEsc) {
        const dialogs = document.querySelectorAll('[data-tm-dialog="true"]');
        const topDialog = dialogs[dialogs.length - 1];
        if (topDialog && dialogRef.current && !topDialog.contains(dialogRef.current) && topDialog !== dialogRef.current) {
          return;
        }
        e.stopPropagation();
        onClose?.();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = getFocusableElements(dialogRef.current);
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, closeOnEsc, onClose]);

  if (!isClient || !open) return null;

  return createPortal(
    <div
      data-tm-dialog="true"
      className={`fixed inset-0 ${zIndexClass} flex items-center justify-center p-4`}
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel || 'Hộp thoại'}
    >
      <div
        aria-hidden="true"
        onClick={() => {
          if (closeOnBackdrop) onClose?.();
        }}
        className="fixed inset-0 bg-black/50"
      />
      <div
        ref={dialogRef}
        tabIndex={-1}
        className={`relative z-10 w-full ${maxWidthClass} max-h-[90dvh] flex flex-col overflow-hidden rounded-2xl bg-white border border-[#E2E8F0] shadow-xl outline-none`}
      >
        <div data-tm-scroll-region="true" className="flex-1 min-h-0 overflow-y-auto overscroll-contain">{children}</div>
      </div>
    </div>,
    document.body
  );
}
