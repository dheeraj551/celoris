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
  Maximize2,
} from 'lucide-react';

export interface EcosystemService {
  id: string;
  label: string;
  tag: string;
  href: string;
  image: string;
  objectPosition: string;
  accent: 'emerald' | 'yellow' | 'paper' | 'cyan';
  icon: React.ComponentType<{ className?: string }>;
}

export const CELORIS_ECOSYSTEM_SERVICES: EcosystemService[] = [
  {
    id: 'video-studio',
    label: '4K Video Studio',
    tag: 'FREE EDITOR',
    href: '/video-studio',
    image: '/videoediting.png',
    objectPosition: 'object-[center_20%]',
    accent: 'emerald',
    icon: Video,
  },
  {
    id: 'photolite',
    label: 'PhotoLite AI',
    tag: 'IMAGE STUDIO',
    href: '/photolite',
    image: '/api/social/media/promptbox_img16.jpg',
    objectPosition: 'object-[center_12%]',
    accent: 'yellow',
    icon: ImageIcon,
  },
  {
    id: 'prompt-box',
    label: 'Prompt Box',
    tag: 'AI PROMPTS',
    href: '/prompt-box',
    image: '/api/social/media/promptbox_img15.png',
    objectPosition: 'object-top',
    accent: 'paper',
    icon: Sparkles,
  },
  {
    id: 'teach',
    label: 'Teach · 0% Cut',
    tag: 'LIVE INQUIRIES',
    href: '/teach',
    image: '/api/social/media/promptbox_img13.jpg',
    objectPosition: 'object-[center_12%]',
    accent: 'emerald',
    icon: GraduationCap,
  },
  {
    id: 'learn',
    label: '1-on-1 Classes',
    tag: 'LIVE MENTORS',
    href: '/learn',
    image: '/api/social/media/promptbox_img12.png',
    objectPosition: 'object-[center_18%]',
    accent: 'cyan',
    icon: BookOpen,
  },
  {
    id: 'contests',
    label: 'Sunday Contests',
    tag: 'WIN 5K CREDITS',
    href: '/community/contests',
    image: '/api/social/media/promptbox_img14.jpg',
    objectPosition: 'object-[center_12%]',
    accent: 'yellow',
    icon: Trophy,
  },
  {
    id: 'creator-hub',
    label: 'Creator Hub',
    tag: '50K+ CREATORS',
    href: '/social',
    image: '/api/social/media/promptbox_img17.jpg',
    objectPosition: 'object-top',
    accent: 'cyan',
    icon: Users,
  },
  {
    id: 'pricing',
    label: 'Studio Pro',
    tag: 'FROM ₹499/MO',
    href: '/pricing',
    image: '/api/social/media/promptbox_img16.jpg',
    objectPosition: 'object-[center_12%]',
    accent: 'paper',
    icon: IndianRupee,
  },
];

/**
 * Visual-First Celoris Studio Lobby:
 * Left = Live embedded Celoris Showcase Monitor (/live-monitor)
 * Right = 6 full-bleed image tiles (zero paragraphs, instant visual scan)
 */
export const CelorisLobbyStrip: React.FC = () => {
  const featuredIds = ['video-studio', 'photolite', 'prompt-box', 'teach', 'learn', 'contests'];
  const items = featuredIds
    .map((id) => CELORIS_ECOSYSTEM_SERVICES.find((s) => s.id === id)!)
    .filter(Boolean);

  return (
    <section
      aria-label="Celoris Visual Lobby"
      className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch"
    >
      {/* LEFT: Embedded Live Showcase Monitor (Clean Studio Bezel + Unclipped 9:16 Viewport) */}
      <div className="lg:col-span-4 xl:col-span-3 flex flex-col rounded-3xl overflow-hidden border border-white/10 bg-[#05070A] shadow-[0_20px_55px_rgba(0,0,0,0.65)]">
        {/* Slim Studio Bezel Header so badge never overlaps the monitor content */}
        <div className="flex items-center justify-between px-3.5 py-2.5 bg-[#090c12] border-b border-white/[0.08] shrink-0">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold text-emerald-300 uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Live Showcase
          </span>

          <a
            href="/live-monitor"
            target="_blank"
            rel="noopener noreferrer"
            title="Open Live Showcase Monitor fullscreen"
            className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-emerald-500 text-neutral-300 hover:text-black border border-white/10 transition-colors"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Dedicated Live Monitor Viewport */}
        <div className="relative flex-1 min-h-[420px] lg:min-h-[500px] bg-[#05070A]">
          <iframe
            src="/live-monitor"
            title="Celoris Live Showcase Monitor"
            scrolling="no"
            loading="lazy"
            className="absolute inset-0 w-full h-full border-0 bg-[#05070A] pointer-events-none select-none"
          />
        </div>
      </div>

      {/* RIGHT: 6 Portrait-Proportioned Visual Poster Cards (No Head/Title Clipping) */}
      <div className="lg:col-span-8 xl:col-span-9 grid grid-cols-2 sm:grid-cols-3 gap-3">
        {items.map((svc) => {
          const tagColor =
            svc.accent === 'yellow'
              ? 'bg-[#d9ff00] text-black'
              : svc.accent === 'paper'
                ? 'bg-[#F3EFE6] text-black'
                : svc.accent === 'cyan'
                  ? 'bg-cyan-400 text-black'
                  : 'bg-emerald-400 text-black';

          return (
            <Link
              key={svc.id}
              href={svc.href}
              className="group relative rounded-3xl overflow-hidden border border-white/10 hover:border-emerald-400/60 bg-[#0a0c12] aspect-[4/5] sm:aspect-auto sm:min-h-[255px] flex flex-col justify-between p-3.5 shadow-[0_14px_35px_rgba(0,0,0,0.5)] transition-all duration-300"
            >
              {/* Full-Bleed Background Visual with Smart Portrait Focal Framing */}
              <img
                src={svc.image}
                alt={svc.label}
                loading="lazy"
                className={`absolute inset-0 w-full h-full object-cover ${svc.objectPosition} group-hover:scale-105 transition-transform duration-500`}
              />
              {/* Bottom-Only Vignette so top faces & poster art stay crisp */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/15 to-black/10 group-hover:from-black/75 transition-colors" />

              {/* Top Tag + Arrow */}
              <div className="relative z-10 flex items-center justify-between gap-2">
                <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-black uppercase tracking-wider shadow-sm ${tagColor}`}>
                  {svc.tag}
                </span>
                <span className="w-7 h-7 rounded-full bg-black/55 backdrop-blur-md border border-white/15 flex items-center justify-center text-white group-hover:bg-white group-hover:text-black transition-all">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>

              {/* Bottom Title Only */}
              <div className="relative z-10">
                <div className="text-sm sm:text-base font-black text-white tracking-tight leading-tight drop-shadow-sm">
                  {svc.label}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
};

/**
 * Visual-First Editorial Intermissions woven inside the Job Grid.
 * Uses real Celoris visuals + short punchy headlines (no walls of text).
 */
export const JobFeedEditorialSpotlight: React.FC<{ variant: 'studio' | 'teach' | 'community' }> = ({
  variant,
}) => {
  if (variant === 'studio') {
    return (
      <div className="lg:col-span-2 relative rounded-3xl overflow-hidden bg-[#F3EFE6] text-[#111318] border border-black/10 p-5 sm:p-6 shadow-[0_18px_50px_rgba(0,0,0,0.45)]">
        <div className="flex flex-col md:flex-row items-center justify-between gap-5">
          {/* Visual 3-Image Filmstrip */}
          <div className="flex items-center gap-2.5 shrink-0">
            {[
              { src: '/videoediting.png', href: '/video-studio', alt: '4K Video Studio' },
              { src: '/api/social/media/promptbox_img16.jpg', href: '/photolite', alt: 'PhotoLite AI' },
              { src: '/api/social/media/promptbox_img15.png', href: '/prompt-box', alt: 'Prompt Box' },
            ].map((thumb) => (
              <Link
                key={thumb.href}
                href={thumb.href}
                className="w-20 h-24 sm:w-24 sm:h-28 rounded-2xl overflow-hidden border border-black/15 shadow-md hover:-translate-y-1 transition-transform shrink-0"
              >
                <img src={thumb.src} alt={thumb.alt} loading="lazy" className="w-full h-full object-cover object-top" />
              </Link>
            ))}
          </div>

          {/* Minimal Copy + Pills */}
          <div className="flex-1 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 w-full">
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-black text-[#F3EFE6] text-[9.5px] font-mono font-bold uppercase tracking-widest mb-1.5">
                Free ₹0 Studio
              </span>
              <h3 className="text-lg sm:text-2xl font-black tracking-tight text-[#111318] leading-tight">
                Create. Edit. Ship in Browser.
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Link
                href="/video-studio"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#111318] hover:bg-emerald-700 text-white text-xs font-extrabold transition-colors"
              >
                <Video className="w-3.5 h-3.5 text-emerald-400" />
                <span>4K Studio</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/photolite"
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-white hover:bg-black/5 border border-black/15 text-[#111318] text-xs font-extrabold transition-colors"
              >
                <span>PhotoLite</span>
              </Link>
              <Link
                href="/prompt-box"
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-white/70 hover:bg-white border border-black/15 text-[#111318] text-xs font-bold transition-colors"
              >
                <span>Prompts</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'teach') {
    return (
      <div className="lg:col-span-2 relative rounded-3xl overflow-hidden border border-emerald-500/35 bg-[#07110d] min-h-[150px] flex items-center p-5 sm:p-6 shadow-[0_18px_50px_rgba(0,0,0,0.45)]">
        <img
          src="/api/social/media/promptbox_img13.jpg"
          alt="Teach on Celoris"
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#060f0c]/95 via-[#060f0c]/80 to-[#060f0c]/60" />

        <div className="relative z-10 w-full flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-400/15 border border-emerald-400/35 text-emerald-300 text-[9.5px] font-mono font-bold uppercase tracking-widest mb-1.5">
              0% Commission · Max 3 Trainers
            </span>
            <h3 className="text-lg sm:text-2xl font-black tracking-tight text-white leading-tight">
              Teach 1-on-1. Keep 100% of Your Fees.
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              href="/teach"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-emerald-400 hover:bg-emerald-300 text-black text-xs font-black transition-colors"
            >
              <GraduationCap className="w-4 h-4" />
              <span>Claim Leads</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/learn"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-black/55 hover:bg-black/80 backdrop-blur-md border border-white/15 text-white text-xs font-bold transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 text-emerald-300" />
              <span>Book Mentor</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="lg:col-span-2 relative rounded-3xl overflow-hidden border border-[#d9ff00]/35 bg-[#0c0e14] min-h-[150px] flex items-center p-5 sm:p-6 shadow-[0_18px_50px_rgba(0,0,0,0.45)]">
      <img
        src="/api/social/media/promptbox_img14.jpg"
        alt="Celoris Sunday Contests"
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover opacity-30"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#090b10]/95 via-[#090b10]/75 to-[#090b10]/55" />

      <div className="relative z-10 w-full flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#d9ff00]/15 border border-[#d9ff00]/40 text-[#d9ff00] text-[9.5px] font-mono font-bold uppercase tracking-widest mb-1.5">
            <Trophy className="w-3 h-3" />
            Sunday Contests · 5,000 Credits
          </span>
          <h3 className="text-lg sm:text-2xl font-black tracking-tight text-white leading-tight">
            Drop a Reel. Win Credits. Get Spotted.
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            href="/community/contests"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#d9ff00] hover:bg-[#c8eb00] text-black text-xs font-black transition-colors"
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>Enter Contest</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/social"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-black/55 hover:bg-black/80 backdrop-blur-md border border-white/15 text-white text-xs font-bold transition-colors"
          >
            <span>Creator Hub</span>
          </Link>
          <Link
            href="/pricing"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-black/45 hover:bg-black/75 backdrop-blur-md border border-white/15 text-neutral-200 text-xs font-bold transition-colors"
          >
            <span>Pro ₹499</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

/**
 * Bottom Visual Poster Strip — 8 image cards with zero paragraphs.
 */
export const CelorisEcosystemFooter: React.FC = () => {
  return (
    <section aria-label="Explore Celoris" className="mt-4 space-y-3">
      <div className="flex items-center justify-between px-1">
        <h3 className="text-sm sm:text-base font-black text-white tracking-tight">
          Explore Celoris
        </h3>
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-colors"
        >
          <span>Home</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
        {CELORIS_ECOSYSTEM_SERVICES.map((svc) => (
          <Link
            key={svc.id}
            href={svc.href}
            className="group relative rounded-2xl overflow-hidden border border-white/10 hover:border-emerald-400/50 aspect-[4/5] flex flex-col justify-end p-2.5 bg-[#0a0c12]"
          >
            <img
              src={svc.image}
              alt={svc.label}
              loading="lazy"
              className={`absolute inset-0 w-full h-full object-cover ${svc.objectPosition} group-hover:scale-105 transition-transform duration-500`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
            <div className="relative z-10">
              <div className="text-[8.5px] font-mono font-bold text-emerald-300 uppercase tracking-wider">
                {svc.tag}
              </div>
              <div className="text-xs font-black text-white leading-tight mt-0.5">
                {svc.label}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};
