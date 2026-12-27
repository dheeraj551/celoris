'use client';

import React from 'react';
import Link from 'next/link';
import {
  Video,
  Image as ImageIcon,
  Sparkles,
  GraduationCap,
  BookOpen,
  Users,
  Trophy,
  IndianRupee,
  ArrowUpRight,
  Compass,
} from 'lucide-react';

export interface EcosystemService {
  id: string;
  label: string;
  tag: string;
  description: string;
  href: string;
  accent: 'emerald' | 'yellow' | 'paper' | 'cyan';
  icon: React.ComponentType<{ className?: string }>;
}

export const CELORIS_ECOSYSTEM_SERVICES: EcosystemService[] = [
  {
    id: 'video-studio',
    label: '4K Video Studio',
    tag: 'FREE IN BROWSER',
    description: 'Cut client reels, add captions & export 4K — no heavy install.',
    href: '/video-studio',
    accent: 'emerald',
    icon: Video,
  },
  {
    id: 'photolite',
    label: 'PhotoLite AI',
    tag: 'IMAGE STUDIO',
    description: 'Generate brand visuals, thumbnails & retouch product shots.',
    href: '/photolite',
    accent: 'yellow',
    icon: ImageIcon,
  },
  {
    id: 'prompt-box',
    label: 'Prompt Box',
    tag: 'CURATED ARCHIVE',
    description: 'Copy studio-grade art direction & AI prompts in one click.',
    href: '/prompt-box',
    accent: 'paper',
    icon: Sparkles,
  },
  {
    id: 'learn',
    label: '1-on-1 Live Classes',
    tag: 'UPSKILL FAST',
    description: 'Train with vetted mentors to pass exams & command higher rates.',
    href: '/learn',
    accent: 'cyan',
    icon: BookOpen,
  },
  {
    id: 'teach',
    label: 'Teach on Celoris',
    tag: '0% COMMISSION',
    description: 'Claim organic student inquiries (max 3 trainers). Keep 100% fees.',
    href: '/teach',
    accent: 'emerald',
    icon: GraduationCap,
  },
  {
    id: 'contests',
    label: 'Sunday Contests',
    tag: 'WIN 5,000 CREDITS',
    description: 'Submit your best reel every Sunday & get spotted by clients.',
    href: '/community/contests',
    accent: 'yellow',
    icon: Trophy,
  },
  {
    id: 'creator-hub',
    label: 'Creator Hub',
    tag: '50K+ CREATORS',
    description: 'Share work, earn XP, evolve your avatar & network with peers.',
    href: '/social',
    accent: 'cyan',
    icon: Users,
  },
  {
    id: 'pricing',
    label: 'Studio Pro Plans',
    tag: 'FROM ₹499/MO',
    description: 'Unlock priority exams, custom DP, and high-speed AI credits.',
    href: '/pricing',
    accent: 'paper',
    icon: IndianRupee,
  },
];

/**
 * Compact, tactile "Celoris Studio Lobby" strip rendered right inside the
 * Job Center so high-intent job traffic discovers Celoris's full ecosystem
 * without cluttering the role list.
 */
export const CelorisLobbyStrip: React.FC = () => {
  const featuredIds = ['video-studio', 'photolite', 'prompt-box', 'teach', 'learn', 'contests'];
  const items = featuredIds
    .map((id) => CELORIS_ECOSYSTEM_SERVICES.find((s) => s.id === id)!)
    .filter(Boolean);

  return (
    <section
      aria-label="Celoris Studio Lobby"
      className="rounded-3xl border border-white/[0.08] bg-[#0a0c12]/80 backdrop-blur-xl p-4 sm:p-5 space-y-3.5"
    >
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Compass className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xs sm:text-sm font-extrabold text-white tracking-tight">
                Celoris Creator Lobby
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-white/[0.05] border border-white/10 text-[9.5px] font-mono font-bold text-neutral-400 uppercase tracking-wider">
                All-in-One Ecosystem
              </span>
            </div>
            <p className="text-[11px] text-neutral-400">
              Tools, live mentorship &amp; income streams built for the exact roles below.
            </p>
          </div>
        </div>

        <Link
          href="/social"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.04] hover:bg-emerald-500/15 border border-white/10 hover:border-emerald-400/40 text-[11px] font-bold text-neutral-300 hover:text-emerald-300 transition-all"
        >
          <span>Enter Creator Hub</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Horizontal scrollable studio passboard on mobile, 3x2 / 6-col clean grid on desktop */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5">
        {items.map((svc) => {
          const Icon = svc.icon;
          const badgeStyle =
            svc.accent === 'yellow'
              ? 'text-[#d9ff00] bg-[#d9ff00]/10 border-[#d9ff00]/25'
              : svc.accent === 'paper'
                ? 'text-[#F3EFE6] bg-[#F3EFE6]/10 border-[#F3EFE6]/25'
                : svc.accent === 'cyan'
                  ? 'text-cyan-300 bg-cyan-500/10 border-cyan-500/25'
                  : 'text-emerald-300 bg-emerald-500/10 border-emerald-500/25';

          return (
            <Link
              key={svc.id}
              href={svc.href}
              className="group relative rounded-2xl p-3 bg-[#10131b]/90 hover:bg-[#141824] border border-white/[0.07] hover:border-emerald-400/40 transition-all duration-200 flex flex-col justify-between gap-2.5 overflow-hidden"
            >
              <div className="flex items-center justify-between gap-1.5">
                <span className={`w-7 h-7 rounded-xl border flex items-center justify-center shrink-0 ${badgeStyle}`}>
                  <Icon className="w-3.5 h-3.5" />
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 text-neutral-500 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>

              <div className="space-y-1">
                <div className="text-[9px] font-mono font-bold uppercase tracking-wider text-neutral-400">
                  {svc.tag}
                </div>
                <div className="text-xs font-extrabold text-white group-hover:text-emerald-300 transition-colors leading-tight">
                  {svc.label}
                </div>
                <p className="text-[10.5px] text-neutral-400 leading-snug line-clamp-2">
                  {svc.description}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
};

/**
 * Native editorial spotlight cards woven directly inside the Job Center grid
 * (spanning both columns on desktop) to turn high-volume job traffic into
 * Studio, Teach, Learn, Prompt Box, and Creator Hub sessions.
 */
export const JobFeedEditorialSpotlight: React.FC<{ variant: 'studio' | 'teach' | 'community' }> = ({
  variant,
}) => {
  if (variant === 'studio') {
    // High-contrast warm museum-paper editorial break (signature Celoris aesthetic)
    return (
      <div className="lg:col-span-2 relative rounded-3xl overflow-hidden bg-[#F3EFE6] text-[#111318] border border-black/10 p-6 sm:p-7 shadow-[0_18px_50px_rgba(0,0,0,0.45)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-black text-[#F3EFE6] text-[10px] font-mono font-bold uppercase tracking-[0.18em]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Celoris Cloud Studio · Free ₹0 Tier
            </div>
            <h3 className="text-xl sm:text-2xl font-black tracking-tight leading-tight text-[#111318]">
              Need portfolio pieces to win these roles? Build them right inside Celoris.
            </h3>
            <p className="text-xs sm:text-sm text-[#3F434A] leading-relaxed">
              Edit 4K reels in your browser, generate client-ready visuals with PhotoLite AI, or grab curated art-direction prompts from our Prompt Box — no credit card required.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/video-studio"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#111318] hover:bg-emerald-700 text-white text-xs font-extrabold transition-colors"
            >
              <Video className="w-3.5 h-3.5 text-emerald-400" />
              <span>Open 4K Video Studio</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/photolite"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white hover:bg-black/5 border border-black/15 text-[#111318] text-xs font-extrabold transition-colors"
            >
              <ImageIcon className="w-3.5 h-3.5 text-emerald-700" />
              <span>PhotoLite AI</span>
            </Link>
            <Link
              href="/prompt-box"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/70 hover:bg-white border border-black/15 text-[#111318] text-xs font-bold transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Prompt Box</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'teach') {
    return (
      <div className="lg:col-span-2 relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#081310] via-[#0b1017] to-[#0a0d14] border border-emerald-500/30 p-6 sm:p-7 shadow-[0_18px_50px_rgba(0,0,0,0.45)]">
        <div className="pointer-events-none absolute -right-12 -top-12 w-56 h-56 rounded-full bg-emerald-500/15 blur-[80px]" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[10px] font-mono font-bold uppercase tracking-[0.18em]">
              0% Commission · Strictly Max 3 Trainers Per Inquiry
            </div>
            <h3 className="text-xl sm:text-2xl font-black tracking-tight leading-tight text-white">
              Earn between projects — teach your skill 1-on-1 &amp; keep 100% of your fees.
            </h3>
            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
              Organic student inquiries for Python, Excel, Design, Video Editing &amp; Digital Marketing drop daily. Or book a live mentor yourself to clear any certification exam faster.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/teach"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-emerald-400 hover:bg-emerald-300 text-black text-xs font-black transition-colors shadow-[0_0_24px_rgba(16,185,129,0.28)]"
            >
              <GraduationCap className="w-4 h-4" />
              <span>Claim Student Inquiries</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/learn"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-white text-xs font-bold transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 text-emerald-300" />
              <span>Book a 1-on-1 Mentor</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 'community' variant
  return (
    <div className="lg:col-span-2 relative rounded-3xl overflow-hidden bg-[#0c0e14] border border-[#d9ff00]/30 p-6 sm:p-7 shadow-[0_18px_50px_rgba(0,0,0,0.45)]">
      <div className="pointer-events-none absolute -left-12 -bottom-12 w-56 h-56 rounded-full bg-[#d9ff00]/10 blur-[80px]" />
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#d9ff00]/15 border border-[#d9ff00]/35 text-[#d9ff00] text-[10px] font-mono font-bold uppercase tracking-[0.18em]">
            <Trophy className="w-3 h-3" />
            Creator Hub &amp; Sunday Contests
          </div>
          <h3 className="text-xl sm:text-2xl font-black tracking-tight leading-tight text-white">
            Win 5,000 Studio Credits every Sunday &amp; grow your public creator profile.
          </h3>
          <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
            Post your reels in the Creator Hub, climb XP levels with evolving avatars, or upgrade to Studio Pro (from ₹499/mo) for priority exam retakes &amp; verified custom DPs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/community/contests"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#d9ff00] hover:bg-[#c8eb00] text-black text-xs font-black transition-colors"
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>Join Sunday Contest</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/social"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-white text-xs font-bold transition-colors"
          >
            <Users className="w-3.5 h-3.5 text-emerald-400" />
            <span>Creator Hub</span>
          </Link>
          <Link
            href="/pricing"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-neutral-200 text-xs font-bold transition-colors"
          >
            <IndianRupee className="w-3.5 h-3.5 text-[#d9ff00]" />
            <span>Pro Plans</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

/**
 * Clean bottom Ecosystem Directory Footer for the Job Center so visitors who
 * finish browsing roles always have a clear next destination inside Celoris.
 */
export const CelorisEcosystemFooter: React.FC = () => {
  return (
    <section
      aria-label="Explore all Celoris services"
      className="mt-4 rounded-3xl border border-white/[0.08] bg-[#0a0c12]/90 p-6 sm:p-7 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-emerald-400">
            Explore Celoris Designs LLP
          </div>
          <h3 className="text-lg sm:text-xl font-black text-white mt-1">
            More than a Job Board — Your Entire Creative Cloud
          </h3>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-300 hover:text-emerald-300 transition-colors"
        >
          <span>Visit Celoris Home</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {CELORIS_ECOSYSTEM_SERVICES.map((svc) => {
          const Icon = svc.icon;
          return (
            <Link
              key={svc.id}
              href={svc.href}
              className="group p-3.5 rounded-2xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.07] hover:border-emerald-400/40 transition-all flex items-start gap-3"
            >
              <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-extrabold text-white group-hover:text-emerald-300 transition-colors truncate">
                    {svc.label}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-neutral-500 group-hover:text-white shrink-0" />
                </div>
                <p className="text-[11px] text-neutral-400 leading-snug mt-0.5 line-clamp-2">
                  {svc.description}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
};
