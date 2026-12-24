'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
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
 * Shared Portal Drawer (Phase 17.1F):
 * - Renders directly into document.body via createPortal to escape any ancestor transform/overflow/stacking context.
 * - Separates fixed Header, independently scrollable Body (overscroll-behavior: contain), and fixed Footer.
 * - Reference-counted scroll lock, focus trap, focus restoration, ESC & backdrop dismiss, reduced-motion support.
 */
export default function Drawer({
  open,
  onClose,
  title,
  eyebrow,
  subtitle,
  children,
  footer,
  ariaLabel,
  resetScrollKey,
  closeOnBackdrop = true,
  closeOnEsc = true,
  widthClass = 'w-full sm:w-[480px] lg:w-[520px]',
  zIndexClass = 'z-[1300]',
}) {
  const isClient = useSyncExternalStore(emptySubscribe, getClientSnapshot, getServerSnapshot);
  const [entered, setEntered] = useState(false);
  const panelRef = useRef(null);
  const bodyRef = useRef(null);
  const previousFocusRef = useRef(null);

  useScrollLock(Boolean(open));

  // Animate slide-in & restore focus on close
  useEffect(() => {
    if (!open) {
      const rafOut = requestAnimationFrame(() => setEntered(false));
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        const el = previousFocusRef.current;
        previousFocusRef.current = null;
        requestAnimationFrame(() => {
          if (document.contains(el)) el.focus();
        });
      }
      return () => cancelAnimationFrame(rafOut);
    }

    previousFocusRef.current = document.activeElement;
    const raf = requestAnimationFrame(() => {
      setEntered(true);
      const panel = panelRef.current;
      if (!panel) return;
      const focusables = getFocusableElements(panel);
      if (focusables.length > 0) {
        focusables[0].focus();
      } else {
        panel.focus();
      }
    });

    return () => cancelAnimationFrame(raf);
  }, [open]);

  // Reset Drawer body scrollTop whenever opened or selected item changes (without touching background scroll)
  useEffect(() => {
    if (open && bodyRef.current) {
      bodyRef.current.scrollTop = 0;
    }
  }, [open, resetScrollKey]);

  // ESC & Focus Trap inside Drawer
  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && closeOnEsc) {
        // Only close if this drawer is the topmost open dialog
        const dialogs = document.querySelectorAll('[data-tm-dialog="true"]');
        const topDialog = dialogs[dialogs.length - 1];
        if (topDialog && panelRef.current && !topDialog.contains(panelRef.current)) {
          return;
        }
        e.stopPropagation();
        onClose?.();
        return;
      }

      if (e.key === 'Tab' && panelRef.current) {
        const focusables = getFocusableElements(panelRef.current);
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
      className={`fixed inset-0 ${zIndexClass} flex justify-end`}
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel || title || 'Chi tiết'}
    >
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={() => {
          if (closeOnBackdrop) onClose?.();
        }}
        className={`fixed inset-0 bg-black/45 transition-opacity duration-200 motion-reduce:transition-none ${
          entered ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Drawer Panel */}
      <aside
        ref={panelRef}
        tabIndex={-1}
        style={{
          height: '100dvh',
          maxHeight: '100dvh',
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        }}
        className={`relative z-10 ${widthClass} max-w-full bg-white shadow-2xl border-l border-[#E2E8F0] flex flex-col overflow-hidden outline-none transition-transform duration-200 ease-out motion-reduce:transition-none ${
          entered ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Fixed Header */}
        <header className="shrink-0 flex items-start justify-between gap-3 px-5 sm:px-6 py-4 border-b border-[#E2E8F0] bg-white">
          <div className="min-w-0">
            {eyebrow && (
              <span className="block text-[11px] font-label font-semibold uppercase tracking-wider text-[#007F7B]">
                {eyebrow}
              </span>
            )}
            {title && (
              <h2 className="font-headline text-lg font-extrabold text-[#102F43] mt-0.5 truncate">{title}</h2>
            )}
            {subtitle && <p className="text-xs text-[#64748B] truncate">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={() => onClose?.()}
            aria-label="Đóng"
            className="w-8 h-8 shrink-0 rounded-lg border border-[#E2E8F0] flex items-center justify-center text-[#64748B] hover:text-[#102F43] hover:bg-[#F8F7F3] transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </header>

        {/* Scrollable Body */}
        <div
          ref={bodyRef}
          data-tm-scroll-region="true"
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 sm:px-6 py-5"
        >
          {children}
        </div>

        {/* Fixed Footer */}
        {footer && (
          <footer className="shrink-0 px-5 sm:px-6 py-3.5 border-t border-[#E2E8F0] bg-[#F8F7F3] flex items-center justify-end gap-2">
            {footer}
          </footer>
        )}
      </aside>
    </div>,
    document.body
  );
}
