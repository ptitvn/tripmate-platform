'use client';

import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';

const ToastContext = createContext({
  showToast: () => {},
  dismissToast: () => {},
});

const TOAST_STYLES = {
  success: {
    wrap: 'border-emerald-200 bg-white text-[#0B253B]',
    iconBg: 'bg-[#E6F7F7] text-[#007F7B]',
    icon: 'check_circle',
    bar: 'bg-[#007F7B]',
  },
  info: {
    wrap: 'border-sky-200 bg-white text-[#102F43]',
    iconBg: 'bg-sky-50 text-sky-700',
    icon: 'info',
    bar: 'bg-sky-600',
  },
  warning: {
    wrap: 'border-amber-200 bg-white text-amber-950',
    iconBg: 'bg-amber-50 text-amber-700',
    icon: 'warning',
    bar: 'bg-amber-500',
  },
  error: {
    wrap: 'border-red-200 bg-white text-red-950',
    iconBg: 'bg-red-50 text-red-600',
    icon: 'error',
    bar: 'bg-red-600',
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  const dismissToast = useCallback((id) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    ({ type = 'info', title = '', message = '', duration = 4200 } = {}) => {
      if (!message && !title) return null;
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const safeType = TOAST_STYLES[type] ? type : 'info';
      setToasts((prev) => [{ id, type: safeType, title, message, duration }, ...prev].slice(0, 3));
      if (duration > 0) {
        const timer = setTimeout(() => dismissToast(id), duration);
        timersRef.current.set(id, timer);
      }
      return id;
    },
    [dismissToast]
  );

  const value = useMemo(() => ({ showToast, dismissToast }), [showToast, dismissToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-label="Thông báo thao tác"
        className="fixed top-20 right-4 z-[1400] flex flex-col gap-2.5 w-[min(360px,calc(100vw-2rem))] pointer-events-none"
      >
        {toasts.map((t) => {
          const st = TOAST_STYLES[t.type] || TOAST_STYLES.info;
          return (
            <div
              key={t.id}
              role="status"
              className={`pointer-events-auto rounded-2xl border shadow-lg overflow-hidden tm-fade-in motion-reduce:animate-none ${st.wrap}`}
            >
              <div className="p-3.5 flex items-start gap-3 text-xs">
                <span className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${st.iconBg}`}>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    {st.icon}
                  </span>
                </span>
                <div className="min-w-0 flex-1">
                  {t.title && <p className="font-headline font-bold text-[#102F43] leading-snug">{t.title}</p>}
                  {t.message && <p className="text-[#475569] mt-0.5 break-words leading-relaxed">{t.message}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => dismissToast(t.id)}
                  aria-label="Đóng thông báo nhanh"
                  className="w-6 h-6 rounded-lg flex items-center justify-center text-[#64748B] hover:text-[#102F43] shrink-0"
                >
                  <span className="material-symbols-outlined text-[16px]">close</span>
                </button>
              </div>
              <div className={`h-0.5 w-full ${st.bar} opacity-75`} />
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
