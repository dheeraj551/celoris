'use client';

import { useEffect, useState } from 'react';

const PLACEHOLDER_AVATAR_PATTERNS = [
  /picsum\.photos/i,
  /api\.dicebear\.com/i,
  /pravatar\.cc/i,
  /randomuser\.me/i,
  /ui-avatars\.com/i,
];

export function isValidTrainerAvatar(url?: string | null): url is string {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  return !PLACEHOLDER_AVATAR_PATTERNS.some((pattern) => pattern.test(trimmed));
}

export function getTrainerInitials(name?: string | null): string {
  if (!name || typeof name !== 'string') return 'T';
  const parts = name
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'T';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export interface TrainerAvatarProps {
  src?: string | null;
  name?: string | null;
  className?: string;
  textClassName?: string;
  title?: string;
}

export function TrainerAvatar({
  src,
  name,
  className = 'w-12 h-12 rounded-full',
  textClassName = 'text-base',
  title,
}: TrainerAvatarProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [src]);

  const displayName = name?.trim() || 'Celoris Trainer';
  const validSrc = !imgError && isValidTrainerAvatar(src) ? src.trim() : null;
  const initials = getTrainerInitials(displayName);

  if (validSrc) {
    return (
      <div className={`relative overflow-hidden shrink-0 bg-emerald-50 ${className}`} title={title || displayName}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={validSrc}
          alt={displayName}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden shrink-0 flex items-center justify-center select-none bg-gradient-to-br from-emerald-50 to-teal-100 text-emerald-700 font-bold tracking-tight border border-emerald-200/70 ${className}`}
      title={title || displayName}
      aria-label={displayName}
    >
      <span className={textClassName}>{initials}</span>
    </div>
  );
}

export default TrainerAvatar;
