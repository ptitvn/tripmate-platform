'use client';
import { useState } from 'react';

function getInitials(name) {
  if (!name) return '?';
  const parts = String(name).trim().split(/\s+/);
  return parts.length >= 2
    ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
    : String(name).slice(0, 2).toUpperCase();
}

export default function UserAvatar({ user, sizeClass = 'w-9 h-9', textClass = 'text-xs' }) {
  const [imgFailed, setImgFailed] = useState(false);
  const name = user?.fullName || user?.name || user?.email || '';
  const src = user?.avatarUrl;

  if (src && !imgFailed) {
    return (
      <img
        src={src}
        alt={name || 'Ảnh đại diện'}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${sizeClass} rounded-full object-cover border border-border shrink-0`}
      />
    );
  }

  return (
    <span
      className={`${sizeClass} rounded-full bg-primary-container text-primary font-headline ${textClass} font-bold inline-flex items-center justify-center shrink-0`}
    >
      {user ? getInitials(name) : '?'}
    </span>
  );
}
