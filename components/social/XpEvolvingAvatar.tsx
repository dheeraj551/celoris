"use client";

import React from 'react';
import { levelInfo, xpForLevel } from '@/lib/xp-shared';
import { cn } from '@/lib/utils';

export interface AvatarStage {
  stage: number;
  minLevel: number;
  minXp: number;
  name: string;
  tagline: string;
  accent: string;
  bgFrom: string;
  bgTo: string;
}

export const AVATAR_STAGES: AvatarStage[] = [
  {
    stage: 1,
    minLevel: 1,
    minXp: 0,
    name: 'Baby Creator',
    tagline: 'Fresh out of sign-up with oversized headphones',
    accent: '#34D399',
    bgFrom: '#0C1E1A',
    bgTo: '#061014',
  },
  {
    stage: 2,
    minLevel: 3,
    minXp: xpForLevel(3),
    name: 'Chai-Powered Rookie',
    tagline: '2 AM tutorials fueled by cutting chai',
    accent: '#FBBF24',
    bgFrom: '#1E180C',
    bgTo: '#0B0D14',
  },
  {
    stage: 3,
    minLevel: 5,
    minXp: xpForLevel(5),
    name: 'Reel Grinder',
    tagline: 'Shades on, timeline cuts locked to the beat',
    accent: '#10B981',
    bgFrom: '#091E19',
    bgTo: '#070B12',
  },
  {
    stage: 4,
    minLevel: 8,
    minXp: xpForLevel(8),
    name: 'Studio Maverick',
    tagline: 'Black turtleneck & razor-sharp taste',
    accent: '#F59E0B',
    bgFrom: '#1C140A',
    bgTo: '#080A0F',
  },
  {
    stage: 5,
    minLevel: 12,
    minXp: xpForLevel(12),
    name: 'Pro Auteur',
    tagline: 'Directing pixels with a live emerald visor',
    accent: '#2DD4BF',
    bgFrom: '#081D21',
    bgTo: '#05080F',
  },
  {
    stage: 6,
    minLevel: 18,
    minXp: xpForLevel(18),
    name: 'Celoris Legend',
    tagline: 'Crowned studio icon — maximum aura unlocked',
    accent: '#FACC15',
    bgFrom: '#211A07',
    bgTo: '#070A0E',
  },
];

export function getAvatarStageForXp(lifetimeXp = 0): {
  current: AvatarStage;
  next: AvatarStage | null;
  level: number;
  xpToNextStage: number;
} {
  const { level } = levelInfo(Math.max(0, lifetimeXp));
  let idx = 0;
  for (let i = 0; i < AVATAR_STAGES.length; i++) {
    if (level >= AVATAR_STAGES[i].minLevel) idx = i;
  }
  const current = AVATAR_STAGES[idx];
  const next = idx < AVATAR_STAGES.length - 1 ? AVATAR_STAGES[idx + 1] : null;
  const xpToNextStage = next ? Math.max(0, next.minXp - Math.max(0, lifetimeXp)) : 0;
  return { current, next, level, xpToNextStage };
}

/**
 * Hybrid Pro/Verified gate for Creator Hub custom profile photos:
 * - Paid/Pro/Credit holders & Verified Trainers/Admins can upload & show a custom photo DP.
 * - Free social/student accounts showcase their funny XP-Evolving Celoris Avatar.
 */
export function canUseCustomSocialPhoto(profile?: {
  subscription_status?: string | null;
  role?: string | null;
  wallet_balance?: number | null;
} | null): boolean {
  if (!profile) return false;
  const sub = String(profile.subscription_status || '').toLowerCase();
  const role = String(profile.role || '').toLowerCase();
  const credits = Number(profile.wallet_balance || 0);
  if (['premium', 'pro', 'max', 'basic', 'paid'].includes(sub)) return true;
  if (credits > 0) return true;
  if (['tutor', 'trainer', 'instructor', 'admin', 'superadmin'].includes(role)) return true;
  return false;
}

function AvatarArtwork({ stage }: { stage: number }) {
  switch (stage) {
    case 1:
      // Stage 1: Baby Creator — oversized studio headphones, curly hair tuft, big curious eyes, cute pacifier
      return (
        <svg viewBox="0 0 160 160" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="av1Bg" cx="50%" cy="38%" r="65%">
              <stop offset="0%" stopColor="#13382E" />
              <stop offset="100%" stopColor="#070C10" />
            </radialGradient>
          </defs>
          <rect width="160" height="160" fill="url(#av1Bg)" />
          {/* Oversized Headphone Band */}
          <path d="M32 82 C32 30, 128 30, 128 82" fill="none" stroke="#10B981" strokeWidth="10" strokeLinecap="round" />
          <path d="M32 82 C32 30, 128 30, 128 82" fill="none" stroke="#A7F3D0" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
          {/* Baby Onesie Shoulders */}
          <path d="M38 158 C42 128, 118 128, 122 158 Z" fill="#1E293B" />
          <path d="M62 134 Q80 148 98 134 L94 158 L66 158 Z" fill="#F3EFE6" />
          <circle cx="80" cy="147" r="4" fill="#EF4444" />
          {/* Cute Chubby Head */}
          <circle cx="80" cy="88" r="38" fill="#FBD5B8" />
          {/* Oversized Earcups */}
          <rect x="26" y="72" width="18" height="32" rx="9" fill="#0F172A" stroke="#34D399" strokeWidth="2.5" />
          <rect x="116" y="72" width="18" height="32" rx="9" fill="#0F172A" stroke="#34D399" strokeWidth="2.5" />
          {/* Single Baby Hair Curl */}
          <path d="M76 50 C74 37, 90 36, 86 48 C84 52, 79 52, 80 46" fill="none" stroke="#1E1B18" strokeWidth="4" strokeLinecap="round" />
          {/* Big Curious Glossy Eyes */}
          <circle cx="65" cy="84" r="6.5" fill="#111827" />
          <circle cx="95" cy="84" r="6.5" fill="#111827" />
          <circle cx="67" cy="81.5" r="2.2" fill="#FFFFFF" />
          <circle cx="97" cy="81.5" r="2.2" fill="#FFFFFF" />
          {/* Rosy Cheeks */}
          <ellipse cx="53" cy="95" rx="6" ry="3.5" fill="#FB7185" opacity="0.45" />
          <ellipse cx="107" cy="95" rx="6" ry="3.5" fill="#FB7185" opacity="0.45" />
          {/* Pacifier */}
          <ellipse cx="80" cy="105" rx="11" ry="8" fill="#FACC15" stroke="#0F172A" strokeWidth="2" />
          <circle cx="80" cy="105" r="4" fill="#10B981" />
          <path d="M73 108 Q80 119 87 108" fill="none" stroke="#FACC15" strokeWidth="2.5" strokeLinecap="round" />
          {/* Tiny floating sparkle */}
          <circle cx="132" cy="36" r="2.5" fill="#FACC15" opacity="0.85" />
          <circle cx="28" cy="42" r="2" fill="#34D399" opacity="0.8" />
        </svg>
      );

    case 2:
      // Stage 2: Chai-Powered Rookie — messy hair, round glasses, sleepy smile, steaming cutting chai glass
      return (
        <svg viewBox="0 0 160 160" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="av2Bg" cx="50%" cy="38%" r="65%">
              <stop offset="0%" stopColor="#31240E" />
              <stop offset="100%" stopColor="#080A10" />
            </radialGradient>
          </defs>
          <rect width="160" height="160" fill="url(#av2Bg)" />
          {/* Hoodie */}
          <path d="M28 160 C34 124, 126 124, 132 160 Z" fill="#1E293B" />
          <path d="M62 128 L80 144 L98 128" fill="none" stroke="#FBBF24" strokeWidth="3" strokeLinecap="round" />
          {/* Messy 2AM Hair */}
          <path d="M40 80 C38 40, 122 40, 120 80 C112 58, 92 52, 80 54 C64 52, 48 60, 40 80 Z" fill="#18181B" />
          <path d="M58 44 L50 32 M80 40 L82 28 M102 44 L112 34" stroke="#18181B" strokeWidth="5" strokeLinecap="round" />
          {/* Face */}
          <rect x="46" y="54" width="68" height="72" rx="32" fill="#E8B996" />
          {/* Round Specs */}
          <circle cx="66" cy="86" r="11" fill="#0F172A" fillOpacity="0.18" stroke="#FBBF24" strokeWidth="2.8" />
          <circle cx="94" cy="86" r="11" fill="#0F172A" fillOpacity="0.18" stroke="#FBBF24" strokeWidth="2.8" />
          <line x1="77" y1="86" x2="83" y2="86" stroke="#FBBF24" strokeWidth="2.8" />
          {/* Slightly sleepy focused eyes */}
          <circle cx="66" cy="87" r="3.5" fill="#111827" />
          <circle cx="94" cy="87" r="3.5" fill="#111827" />
          <line x1="60" y1="82" x2="72" y2="82" stroke="#111827" strokeWidth="2" strokeLinecap="round" />
          <line x1="88" y1="82" x2="100" y2="82" stroke="#111827" strokeWidth="2" strokeLinecap="round" />
          {/* Determined grin */}
          <path d="M70 107 Q80 113 90 106" fill="none" stroke="#111827" strokeWidth="2.5" strokeLinecap="round" />
          {/* Cutting Chai Cup on Bottom-Right */}
          <path d="M112 122 L134 122 L130 148 L116 148 Z" fill="#F3EFE6" stroke="#111827" strokeWidth="2" />
          <path d="M115 130 L131 130 L129 146 L117 146 Z" fill="#B45309" />
          {/* Steam */}
          <path d="M119 116 Q116 110 120 104 M127 116 Q130 110 126 104" fill="none" stroke="#FDE68A" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
        </svg>
      );

    case 3:
      // Stage 3: Reel Grinder — backwards cap, cool emerald-tinted shades, smirk, clapperboard badge
      return (
        <svg viewBox="0 0 160 160" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="av3Bg" cx="50%" cy="38%" r="65%">
              <stop offset="0%" stopColor="#0E3028" />
              <stop offset="100%" stopColor="#06090F" />
            </radialGradient>
          </defs>
          <rect width="160" height="160" fill="url(#av3Bg)" />
          {/* Jacket */}
          <path d="M24 160 C32 124, 128 124, 136 160 Z" fill="#0F172A" />
          <path d="M64 130 L80 156 L96 130" fill="#10B981" />
          {/* Backwards Cap Brim */}
          <rect x="96" y="54" width="32" height="10" rx="5" fill="#059669" />
          {/* Head */}
          <rect x="46" y="52" width="68" height="74" rx="32" fill="#DDA682" />
          {/* Cap Dome */}
          <path d="M44 68 C46 38, 114 38, 116 68 Z" fill="#10B981" />
          <path d="M44 64 L116 64" stroke="#064E3B" strokeWidth="4" />
          {/* Cool Shades */}
          <rect x="50" y="76" width="27" height="16" rx="5" fill="#05070A" stroke="#34D399" strokeWidth="2" />
          <rect x="83" y="76" width="27" height="16" rx="5" fill="#05070A" stroke="#34D399" strokeWidth="2" />
          <line x1="77" y1="82" x2="83" y2="82" stroke="#34D399" strokeWidth="2.5" />
          <line x1="55" y1="80" x2="62" y2="87" stroke="#34D399" strokeWidth="2" opacity="0.6" />
          <line x1="88" y1="80" x2="95" y2="87" stroke="#34D399" strokeWidth="2" opacity="0.6" />
          {/* Confident Smirk */}
          <path d="M70 107 Q84 113 94 103" fill="none" stroke="#111827" strokeWidth="2.8" strokeLinecap="round" />
          {/* Mini Clapperboard Badge */}
          <rect x="108" y="114" width="32" height="24" rx="4" fill="#111827" stroke="#FACC15" strokeWidth="2" />
          <path d="M108 121 L140 121" stroke="#FACC15" strokeWidth="2" />
          <path d="M114 114 L119 121 M124 114 L129 121 M134 114 L139 121" stroke="#FACC15" strokeWidth="2" />
        </svg>
      );

    case 4:
      // Stage 4: Studio Maverick — black turtleneck, editorial haircut, golden stylus behind ear
      return (
        <svg viewBox="0 0 160 160" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="av4Bg" cx="50%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#2B1F0F" />
              <stop offset="100%" stopColor="#07090D" />
            </radialGradient>
          </defs>
          <rect width="160" height="160" fill="url(#av4Bg)" />
          {/* Subtle Editorial Halo Ring */}
          <circle cx="80" cy="84" r="56" fill="none" stroke="#F59E0B" strokeWidth="1.2" opacity="0.3" />
          {/* Black Turtleneck */}
          <path d="M24 160 C32 126, 128 126, 136 160 Z" fill="#111317" />
          <rect x="64" y="116" width="32" height="20" rx="6" fill="#181B22" />
          {/* Stylus Pen tucked behind ear */}
          <line x1="106" y1="68" x2="132" y2="52" stroke="#FACC15" strokeWidth="4" strokeLinecap="round" />
          {/* Head */}
          <rect x="48" y="50" width="64" height="72" rx="30" fill="#E6BE9E" />
          {/* Sleek Swept Editorial Hair */}
          <path d="M45 72 C44 38, 118 36, 115 72 C104 54, 70 50, 45 72 Z" fill="#141416" />
          {/* Thin Gold Rim Glasses */}
          <rect x="53" y="77" width="24" height="14" rx="4" fill="none" stroke="#F59E0B" strokeWidth="2" />
          <rect x="83" y="77" width="24" height="14" rx="4" fill="none" stroke="#F59E0B" strokeWidth="2" />
          <line x1="77" y1="84" x2="83" y2="84" stroke="#F59E0B" strokeWidth="2" />
          <circle cx="65" cy="84" r="3.2" fill="#111827" />
          <circle cx="95" cy="84" r="3.2" fill="#111827" />
          {/* Calm Creative Director Expression */}
          <path d="M71 106 Q80 110 89 106" fill="none" stroke="#111827" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 5:
      // Stage 5: Pro Auteur — glowing emerald cyber visor, crisp studio collar, electric yellow sparks
      return (
        <svg viewBox="0 0 160 160" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="av5Bg" cx="50%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#0B2E33" />
              <stop offset="100%" stopColor="#05070B" />
            </radialGradient>
            <linearGradient id="visorGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="50%" stopColor="#2DD4BF" />
              <stop offset="100%" stopColor="#FACC15" />
            </linearGradient>
          </defs>
          <rect width="160" height="160" fill="url(#av5Bg)" />
          {/* Tech Collar Jacket */}
          <path d="M22 160 C30 122, 130 122, 138 160 Z" fill="#0B0F14" stroke="#2DD4BF" strokeWidth="1.5" />
          <path d="M56 126 L80 146 L104 126" fill="none" stroke="#2DD4BF" strokeWidth="3" />
          {/* Head */}
          <rect x="48" y="48" width="64" height="74" rx="30" fill="#E3B998" />
          {/* Sharp Hair */}
          <path d="M46 70 C46 34, 116 34, 114 70 C102 52, 62 52, 46 70 Z" fill="#0F172A" />
          {/* Full-Width Emerald/Gold HUD Visor */}
          <rect x="44" y="73" width="72" height="18" rx="9" fill="#05070A" stroke="url(#visorGrad)" strokeWidth="2.8" />
          <line x1="54" y1="82" x2="106" y2="82" stroke="url(#visorGrad)" strokeWidth="3" strokeLinecap="round" opacity="0.9" />
          {/* Confident Smile */}
          <path d="M69 106 Q80 112 91 105" fill="none" stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round" />
          {/* Sparks */}
          <path d="M28 52 L32 44 L36 52 L44 56 L36 60 L32 68 L28 60 L20 56 Z" fill="#FACC15" opacity="0.85" />
          <circle cx="130" cy="48" r="3" fill="#2DD4BF" />
        </svg>
      );

    default:
      // Stage 6: Celoris Legend — floating golden crown, radiant emerald-gold aura, cosmic sparkles
      return (
        <svg viewBox="0 0 160 160" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="av6Bg" cx="50%" cy="38%" r="68%">
              <stop offset="0%" stopColor="#3B2E08" />
              <stop offset="60%" stopColor="#0C1E19" />
              <stop offset="100%" stopColor="#05070A" />
            </radialGradient>
            <linearGradient id="crownGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="50%" stopColor="#FACC15" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
          </defs>
          <rect width="160" height="160" fill="url(#av6Bg)" />
          {/* Legendary Aura Rings */}
          <circle cx="80" cy="88" r="64" fill="none" stroke="#FACC15" strokeWidth="1.5" strokeDasharray="5 5" opacity="0.45" />
          <circle cx="80" cy="88" r="54" fill="none" stroke="#34D399" strokeWidth="1" opacity="0.35" />
          {/* Floating Golden Crown */}
          <path d="M54 44 L60 22 L73 34 L80 16 L87 34 L100 22 L106 44 Z" fill="url(#crownGrad)" stroke="#FEF9C3" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="80" cy="36" r="3" fill="#10B981" />
          {/* Royal Studio Cloak */}
          <path d="M22 160 C32 124, 128 124, 138 160 Z" fill="#0B0F14" stroke="#FACC15" strokeWidth="2" />
          <path d="M62 128 L80 152 L98 128" fill="none" stroke="#FACC15" strokeWidth="3" />
          {/* Head */}
          <rect x="48" y="54" width="64" height="70" rx="30" fill="#ECC3A1" />
          <path d="M46 74 C48 44, 112 44, 114 74 C100 56, 62 56, 46 74 Z" fill="#111827" />
          {/* Glowing Emerald-Gold Eyes */}
          <circle cx="66" cy="86" r="5" fill="#10B981" />
          <circle cx="94" cy="86" r="5" fill="#10B981" />
          <circle cx="67.5" cy="84.5" r="1.8" fill="#FEF08A" />
          <circle cx="95.5" cy="84.5" r="1.8" fill="#FEF08A" />
          {/* Legendary Smile */}
          <path d="M68 106 Q80 115 92 106" fill="none" stroke="#111827" strokeWidth="2.8" strokeLinecap="round" />
          {/* Stars */}
          <path d="M26 42 L29 35 L32 42 L39 45 L32 48 L29 55 L26 48 L19 45 Z" fill="#FACC15" />
          <path d="M128 54 L130 49 L132 54 L137 56 L132 58 L130 63 L128 58 L123 56 Z" fill="#34D399" />
        </svg>
      );
  }
}

interface XpEvolvingAvatarProps {
  lifetimeXp?: number;
  customPhotoUrl?: string | null;
  allowCustomPhoto?: boolean;
  alt?: string;
  className?: string;
  showStageBadge?: boolean;
}

export function XpEvolvingAvatar({
  lifetimeXp = 0,
  customPhotoUrl,
  allowCustomPhoto = false,
  alt = 'Celoris Creator Avatar',
  className,
  showStageBadge = false,
}: XpEvolvingAvatarProps) {
  const { current, level } = getAvatarStageForXp(lifetimeXp);
  const [imgFailed, setImgFailed] = React.useState(false);

  React.useEffect(() => {
    setImgFailed(false);
  }, [customPhotoUrl]);

  const normalizedUrl = React.useMemo(() => {
    const raw = (customPhotoUrl || '').trim();
    if (!raw) return null;
    if (raw.startsWith('http://') || raw.startsWith('https://') || raw.startsWith('/') || raw.startsWith('data:image/')) {
      return raw;
    }
    return null;
  }, [customPhotoUrl]);

  const useCustom = Boolean(allowCustomPhoto && normalizedUrl && !imgFailed);

  return (
    <div className={cn('relative w-full h-full rounded-full overflow-hidden select-none', className)}>
      {useCustom ? (
        <img
          src={normalizedUrl!}
          alt={alt}
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover rounded-full"
        />
      ) : (
        <AvatarArtwork stage={current.stage} />
      )}

      {showStageBadge && !useCustom && (
        <span
          className="absolute bottom-1 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-black/80 backdrop-blur-md border border-white/15 text-[9px] font-bold uppercase tracking-wider whitespace-nowrap"
          style={{ color: current.accent }}
        >
          Lv {level} · {current.name}
        </span>
      )}
    </div>
  );
}
