'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

/**
 * TripMate AI — Design System UI Primitives (JavaScript + JSX)
 * Chuẩn hóa dựa trên hệ thống token Tailwind v3.4 hiện có (tailwind.config.cjs)
 * và thư viện trạng thái hệ thống Stitch (sys-11, sys-12, ui-01..07).
 */

const BUTTON_VARIANTS = {
  primary: 'bg-[var(--tm-primary)] text-white hover:bg-[var(--tm-primary-hover)] active:bg-[var(--tm-primary-dark)] border border-transparent shadow-xs',
  secondary: 'bg-[#E5F5EF] text-[var(--tm-primary-dark)] hover:bg-[#E6F7F7] border border-transparent',
  outline: 'bg-[var(--tm-surface)] text-[var(--tm-text)] border border-[var(--tm-border)] hover:border-[var(--tm-primary)] hover:text-[var(--tm-primary)]',
  ghost: 'bg-transparent text-[var(--tm-text-secondary)] hover:bg-[var(--tm-bg)] hover:text-[var(--tm-text)] border border-transparent',
  danger: 'bg-[var(--tm-danger)] text-white hover:bg-red-700 border border-transparent',
};

const BUTTON_SIZES = {
  sm: 'px-3 py-1.5 text-label-sm rounded-sm gap-1.5',
  md: 'px-gutter-md py-2.5 text-label-lg rounded-md gap-2',
  lg: 'px-gutter-lg py-3.5 text-label-lg rounded-lg gap-2',
};

export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  href,
  type = 'button',
  disabled = false,
  loading = false,
  className = '',
  children,
  ...props
}) {
  const classes = [
    'inline-flex items-center justify-center font-label transition-all duration-150 active:scale-[0.98]',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--tm-primary)]/40 focus-visible:ring-offset-1',
    'disabled:opacity-50 disabled:pointer-events-none',
    BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.primary,
    BUTTON_SIZES[size] || BUTTON_SIZES.md,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      {loading ? (
        <span className="material-symbols-outlined text-[18px] animate-spin" aria-hidden="true">
          progress_activity
        </span>
      ) : icon ? (
        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <span>{children}</span>
    </>
  );

  if (href) {
    return (
      <Link href={href} className={classes} {...props}>
        {content}
      </Link>
    );
  }

  return (
    <button type={type} disabled={disabled || loading} className={classes} {...props}>
      {content}
    </button>
  );
}

export function Input({ id, label, hint, error, icon, className = '', ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="font-label text-label-md text-on-surface">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {icon && (
          <span
            className="material-symbols-outlined text-[18px] text-on-surface-muted absolute left-3 pointer-events-none"
            aria-hidden="true"
          >
            {icon}
          </span>
        )}
        <input
          id={id}
          aria-invalid={Boolean(error)}
          className={[
            'w-full rounded-md bg-background py-2.5 font-body text-body-md text-on-surface placeholder:text-on-surface-muted',
            'focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none',
            icon ? 'pl-10 pr-3.5' : 'px-3.5',
            error ? 'border-2 border-error' : 'border border-border',
            className,
          ].join(' ')}
          {...props}
        />
      </div>
      {error ? (
        <span className="font-label text-label-sm text-error">{error}</span>
      ) : hint ? (
        <span className="font-body text-xs text-on-surface-muted">{hint}</span>
      ) : null}
    </div>
  );
}

export function Select({ id, label, error, options = [], className = '', children, ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="font-label text-label-md text-on-surface">
          {label}
        </label>
      )}
      <select
        id={id}
        aria-invalid={Boolean(error)}
        className={[
          'w-full rounded-md bg-background px-3.5 py-2.5 font-body text-body-md text-on-surface',
          'focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none',
          error ? 'border-2 border-error' : 'border border-border',
          className,
        ].join(' ')}
        {...props}
      >
        {children ||
          options.map(opt => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
      </select>
      {error && <span className="font-label text-label-sm text-error">{error}</span>}
    </div>
  );
}

export function Checkbox({ id, label, description, className = '', ...props }) {
  return (
    <label htmlFor={id} className={`inline-flex items-start gap-2.5 cursor-pointer ${className}`}>
      <input
        id={id}
        type="checkbox"
        className="mt-0.5 h-4 w-4 rounded-sm border-border text-primary focus:ring-primary"
        {...props}
      />
      <span className="flex flex-col">
        {label && <span className="font-label text-label-lg text-on-surface">{label}</span>}
        {description && <span className="font-body text-body-md text-on-surface-muted">{description}</span>}
      </span>
    </label>
  );
}

export function Radio({ id, label, description, className = '', ...props }) {
  return (
    <label htmlFor={id} className={`inline-flex items-start gap-2.5 cursor-pointer ${className}`}>
      <input
        id={id}
        type="radio"
        className="mt-0.5 h-4 w-4 border-border text-primary focus:ring-primary"
        {...props}
      />
      <span className="flex flex-col">
        {label && <span className="font-label text-label-lg text-on-surface">{label}</span>}
        {description && <span className="font-body text-body-md text-on-surface-muted">{description}</span>}
      </span>
    </label>
  );
}

export function Card({ interactive = false, padding = 'p-gutter-lg', className = '', children, ...props }) {
  return (
    <div
      className={[
        'bg-surface border border-border rounded-xl',
        interactive ? 'hover:border-primary transition-colors duration-state-change shadow-sm' : '',
        padding,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </div>
  );
}

const BADGE_VARIANTS = {
  primary: 'bg-primary-container text-primary',
  secondary: 'bg-secondary text-on-secondary',
  accent: 'bg-accent-container text-on-accent-container',
  success: 'bg-success-container text-on-success-container',
  warning: 'bg-warning-container text-on-warning-container',
  error: 'bg-error-container text-on-error-container',
  neutral: 'bg-background text-on-surface-muted border border-border',
};

export function Badge({ variant = 'secondary', icon, className = '', children }) {
  return (
    <span
      className={[
        'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-label text-label-md',
        BADGE_VARIANTS[variant] || BADGE_VARIANTS.secondary,
        className,
      ].join(' ')}
    >
      {icon && (
        <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
          {icon}
        </span>
      )}
      <span>{children}</span>
    </span>
  );
}

export function Avatar({ src, name = 'TripMate', size = 'md', className = '' }) {
  const sizeCls = size === 'sm' ? 'w-7 h-7 text-label-sm' : size === 'lg' ? 'w-12 h-12 text-title-md' : 'w-9 h-9 text-label-lg';
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map(part => part[0]?.toUpperCase() || '')
    .join('');

  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={name} className={`${sizeCls} rounded-full object-cover shrink-0 ${className}`} />;
  }

  return (
    <span
      aria-label={name}
      className={`${sizeCls} rounded-full bg-primary-container text-primary font-label inline-flex items-center justify-center shrink-0 ${className}`}
    >
      {initials || 'TM'}
    </span>
  );
}

export function Modal({ open, onClose, title, footer, children }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = e => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md" role="dialog" aria-modal="true">
      <button
        type="button"
        aria-label="Đóng hộp thoại"
        className="fixed inset-0 bg-on-background/50"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-lg rounded-xl bg-surface border border-border p-gutter-lg shadow-lg flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
          <h2 className="font-title text-title-lg text-on-surface">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="w-8 h-8 rounded-md text-on-surface-muted hover:bg-background inline-flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>
        <div className="font-body text-body-md text-on-surface">{children}</div>
        {footer && <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">{footer}</div>}
      </div>
    </div>
  );
}

export function Dropdown({ triggerLabel, items = [] }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative inline-block text-left">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(v => !v)}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-border bg-surface font-label text-label-md text-on-surface hover:border-primary"
      >
        <span>{triggerLabel}</span>
        <span className="material-symbols-outlined text-[18px]">expand_more</span>
      </button>
      {open && (
        <div className="absolute right-0 mt-1.5 w-52 rounded-lg border border-border bg-surface py-1 shadow-md z-40">
          {items.map((item, idx) =>
            item.href ? (
              <Link
                key={idx}
                href={item.href}
                onClick={() => setOpen(false)}
                className="block px-3.5 py-2 font-body text-body-md text-on-surface hover:bg-background"
              >
                {item.label}
              </Link>
            ) : (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setOpen(false);
                  item.onClick?.();
                }}
                className="w-full text-left px-3.5 py-2 font-body text-body-md text-on-surface hover:bg-background"
              >
                {item.label}
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}

export function Tooltip({ content, children }) {
  return (
    <span className="group relative inline-flex items-center">
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block group-focus-within:block whitespace-nowrap rounded-sm bg-on-surface px-2.5 py-1 font-label text-label-sm text-on-primary shadow"
      >
        {content}
      </span>
    </span>
  );
}

const TOAST_STYLES = {
  success: { box: 'bg-success-container text-on-success-container', icon: 'check_circle' },
  warning: { box: 'bg-warning-container text-on-warning-container', icon: 'warning' },
  error: { box: 'bg-error-container text-on-error-container', icon: 'error' },
  info: { box: 'bg-primary-container text-on-primary-container', icon: 'info' },
};

export function Toast({ variant = 'info', title, message, onClose }) {
  const cfg = TOAST_STYLES[variant] || TOAST_STYLES.info;
  return (
    <div
      role={variant === 'error' || variant === 'warning' ? 'alert' : 'status'}
      className={`p-4 rounded-xl flex items-start gap-3 shadow-sm border border-border ${cfg.box}`}
    >
      <span className="material-symbols-outlined text-[20px] shrink-0 mt-0.5" aria-hidden="true">
        {cfg.icon}
      </span>
      <div className="flex-1 flex flex-col gap-0.5">
        {title && <strong className="font-title text-title-md">{title}</strong>}
        {message && <span className="font-body text-body-md">{message}</span>}
      </div>
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Đóng thông báo" className="opacity-75 hover:opacity-100">
          <span className="material-symbols-outlined text-[18px]">close</span>
        </button>
      )}
    </div>
  );
}

export function Skeleton({ className = 'h-5 w-full' }) {
  return <div className={`animate-pulse rounded-md bg-border/60 ${className}`} aria-hidden="true" />;
}

export function LoadingState({ label = 'Đang tải dữ liệu…' }) {
  return (
    <div className="bg-surface border border-border rounded-xl p-gutter-lg flex flex-col gap-3" aria-busy="true" aria-label={label}>
      <Skeleton className="h-32 w-full rounded-lg" />
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function EmptyState({ icon = 'luggage', title, description, actionLabel, actionHref, onAction }) {
  return (
    <div className="bg-surface border border-border rounded-xl p-gutter-xl flex flex-col items-center text-center gap-4">
      <div className="w-12 h-12 rounded-xl bg-primary-container text-primary flex items-center justify-center">
        <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
          {icon}
        </span>
      </div>
      <div className="flex flex-col gap-1 max-w-md">
        <h2 className="font-title text-title-lg text-on-surface">{title}</h2>
        {description && <p className="font-body text-body-md text-on-surface-muted">{description}</p>}
      </div>
      {actionLabel && (actionHref || onAction) && (
        <Button href={actionHref} onClick={onAction} variant="primary" size="md">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function ErrorState({
  title = 'Đã xảy ra sự cố tải dữ liệu',
  description = 'Vui lòng kiểm tra lại kết nối mạng hoặc thử tải lại trang.',
  onRetry,
}) {
  return (
    <div role="alert" className="bg-surface border border-error/40 rounded-xl p-gutter-xl flex flex-col items-center text-center gap-4">
      <div className="w-12 h-12 rounded-xl bg-error-container text-error flex items-center justify-center">
        <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
          error
        </span>
      </div>
      <div className="flex flex-col gap-1 max-w-md">
        <h2 className="font-title text-title-lg text-on-surface">{title}</h2>
        <p className="font-body text-body-md text-on-surface-muted">{description}</p>
      </div>
      {onRetry && (
        <Button onClick={onRetry} variant="outline" size="md" icon="refresh">
          Thử lại
        </Button>
      )}
    </div>
  );
}
