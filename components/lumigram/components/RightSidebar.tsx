"use client";
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { User } from '../types';
import {
  CheckCircle2,
  TrendingUp,
  Search,
  ArrowRight,
  Trophy,
  Briefcase,
  Flame,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { INITIAL_JOBS } from '@/components/skillverify/data/mockData';

interface RightSidebarProps {
  currentUser: User;
  suggestedUsers: User[];
  isProUser?: boolean;
  onToggleFollow: (user: User) => void;
  onSelectUser: (user: User) => void;
  onSearch?: (query: string) => void;
  onOpenAdStudio?: () => void;
  onOpenExplore?: () => void;
  onOpenArch?: () => void;
  onEditProfile?: () => void;
}

const LATEST_OFFERINGS_SLIDES = [
  {
    id: 'capcut-bootcamp',
    badge: '14-Day 1-on-1 Live',
    title: 'CapCut Pro Viral Reels Bootcamp',
    subtitle: 'Master viral hooks, pacing, kinetic captions & sound design.',
    cta: 'View Bootcamp',
    href: '/courses/capcut-pro-viral-reels',
    mediaUrl: '/capcut.jpg',
    mediaType: 'image' as const,
  },
  {
    id: 'kl-action-reel',
    badge: 'Prompt Box · New',
    title: 'Kuala Lumpur 15s Action Sequence',
    subtitle: 'Copy the exact Seedance prompt & watch the golden-hour reel.',
    cta: 'Get Prompt',
    href: '/prompt-box',
    mediaUrl: '/api/social/media/promptbox_clip21.mp4',
    mediaType: 'video' as const,
  },
  {
    id: 'vio-food-ad',
    badge: 'ViO Commercial Studio',
    title: 'Hyper-Realistic AI Food Ads',
    subtitle: 'Create tabletop street-food & product commercials in minutes.',
    cta: 'Open ViO Studio',
    href: '/vio-studio',
    mediaUrl: '/api/social/media/promptbox_clip20.mp4',
    mediaType: 'video' as const,
  },
  {
    id: 'motion-swap',
    badge: 'Motion Swap Studio',
    title: 'Dual-Ref Motion Transfer',
    subtitle: 'Lock person first, lock motion second — zero identity drift.',
    cta: 'Try Motion Swap',
    href: '/motion-swap',
    mediaUrl: '/api/social/media/promptbox_clip19.mp4',
    mediaType: 'video' as const,
  },
];

export const RightSidebar: React.FC<RightSidebarProps> = ({
  suggestedUsers,
  isProUser = false,
  onToggleFollow,
  onSelectUser,
  onSearch,
  onOpenAdStudio,
  onOpenExplore,
}) => {
  const [searchText, setSearchText] = useState('');
  const [offset, setOffset] = useState(0);
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % LATEST_OFFERINGS_SLIDES.length);
    }, 5500);
    return () => window.clearInterval(id);
  }, []);

  const currentSlide = LATEST_OFFERINGS_SLIDES[slideIdx];

  const visibleSuggestions =
    suggestedUsers.length <= 5
      ? suggestedUsers
      : Array.from({ length: 5 }, (_, i) => suggestedUsers[(offset + i) % suggestedUsers.length]);

  const handleRefreshSuggestions = () => {
    if (suggestedUsers.length > 5) {
      setOffset((prev) => (prev + 5) % suggestedUsers.length);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(searchText);
    } else if (onOpenExplore) {
      onOpenExplore();
    }
  };

  return (
    <aside className="hidden xl:block w-72 lg:w-80 h-screen sticky top-0 overflow-y-auto no-scrollbar p-4 space-y-3.5 shrink-0 select-none border-l border-neutral-800/70">
      {/* Top Pill Search Input */}
      <form onSubmit={handleSearchSubmit} className="relative">
        <Search
          size={15}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none"
        />
        <input
          type="text"
          value={searchText}
          onChange={(e) => {
            setSearchText(e.target.value);
            if (onSearch) onSearch(e.target.value);
          }}
          placeholder="Search Celoris..."
          className="w-full pl-9 pr-4 py-2.5 rounded-full bg-neutral-100/90 dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 text-xs text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all"
        />
      </form>

      {/* Sunday Creative Reel Contest Card */}
      <div className="rounded-2xl border border-emerald-500/30 dark:border-emerald-500/25 bg-gradient-to-br from-emerald-50 via-white to-amber-50/40 dark:from-emerald-950/40 dark:via-neutral-900 dark:to-neutral-900 p-4 space-y-2.5 shadow-2xs">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            <Trophy size={13} className="text-amber-500 dark:text-[#FACC15]" />
            Sunday Contest · Live
          </span>
          <span className="text-[10px] font-mono font-black px-2 py-0.5 rounded-full bg-[#FACC15] text-black">
            5,000 Cr
          </span>
        </div>
        <h3 className="text-xs font-extrabold text-neutral-900 dark:text-white leading-snug">
          SRC#01: Cinematic AI Brand Reel
        </h3>
        <p className="text-[11px] text-neutral-600 dark:text-neutral-400 leading-relaxed">
          500 Cr seat · Top 3 creators win 3,000 / 1,250 / 750 in-app Celoris credits.
        </p>
        <Link
          href="/community/contests"
          className="w-full py-2 px-3 rounded-full bg-[#FACC15] hover:bg-[#fde047] text-black font-black text-[11px] flex items-center justify-center gap-1.5 transition-colors"
        >
          <Flame size={13} />
          <span>Reserve Seat (500 Cr)</span>
        </Link>
      </div>

      {/* Latest Job Opening Card */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 rounded-2xl p-4 shadow-2xs space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[13px] font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-1.5">
            <Briefcase size={14} className="text-emerald-500" />
            <span>Latest Job Opening</span>
          </h2>
          <Link
            href="/job-center"
            className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
          >
            See all
          </Link>
        </div>
        <div className="space-y-2">
          {INITIAL_JOBS.filter((j) => j.tier === 'certified')
            .slice(-3)
            .reverse()
            .map((job) => (
              <Link
                key={job.id}
                href="/job-center"
                className="block rounded-xl bg-neutral-50 dark:bg-neutral-950/70 hover:bg-neutral-100 dark:hover:bg-neutral-800/80 border border-neutral-200/70 dark:border-neutral-800 p-2.5 transition-colors"
              >
                <div className="text-xs font-bold text-neutral-900 dark:text-neutral-100 line-clamp-1">
                  {job.title}
                </div>
                <div className="text-[10px] font-mono font-bold text-emerald-600 dark:text-[#FACC15] mt-0.5 truncate">
                  {job.salaryRange}
                </div>
              </Link>
            ))}
        </div>
      </div>

      {/* "Who to follow" Card */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 rounded-2xl p-4 shadow-2xs">
        <div className="flex items-center justify-between mb-3.5">
          <h2 className="text-[15px] font-bold text-neutral-900 dark:text-neutral-100">
            Who to follow
          </h2>
          {suggestedUsers.length > 5 && (
            <button
              type="button"
              onClick={handleRefreshSuggestions}
              className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              Refresh
            </button>
          )}
        </div>

        <div className="space-y-3">
          {visibleSuggestions.length === 0 ? (
            <p className="text-xs text-neutral-400 py-2">Loading community creators...</p>
          ) : (
            visibleSuggestions.map((user) => (
              <div key={user.id} className="flex items-center justify-between gap-2.5">
                <button
                  onClick={() => onSelectUser(user)}
                  className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer group flex-1"
                >
                  <img
                    src={user.avatar}
                    alt={user.name || user.username}
                    onError={(e) => {
                      const fallback = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || user.username)}&background=0f172a&color=fff`;
                      if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
                    }}
                    className="w-9 h-9 rounded-full object-cover shrink-0 ring-1 ring-neutral-200 dark:ring-neutral-700"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-xs text-neutral-900 dark:text-neutral-100 truncate group-hover:underline flex items-center gap-1">
                      <span className="truncate">{user.name || user.username}</span>
                      {user.isVerified && (
                        <CheckCircle2 size={12} className="text-blue-500 fill-blue-500 text-white shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                      @{user.username}
                    </p>
                  </div>
                </button>

                <button
                  onClick={() => onToggleFollow(user)}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer shrink-0 ${
                    user.isFollowing
                      ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-rose-50 hover:text-rose-600 border border-neutral-200 dark:border-neutral-700'
                      : 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200/60 dark:border-blue-900/50'
                  }`}
                >
                  {user.isFollowing ? 'Following' : 'Follow'}
                </button>
              </div>
            ))
          )}
        </div>

        {onOpenExplore && (
          <button
            type="button"
            onClick={onOpenExplore}
            className="mt-4 text-xs font-medium text-neutral-500 dark:text-neutral-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer block"
          >
            See more suggestions
          </button>
        )}
      </div>

      {/* Ad Studio Boost Card (Pro Users Only) */}
      {isProUser && (
        <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-50/90 via-white to-emerald-50/50 dark:from-blue-950/30 dark:via-neutral-900 dark:to-emerald-950/20 border border-blue-200/70 dark:border-blue-900/40 space-y-2.5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-1.5">
              <TrendingUp size={14} className="text-blue-600" />
              Ad Studio Boost
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-600 text-white font-bold">
              ₹10,000 LIVE
            </span>
          </div>
          <p className="text-[11px] text-neutral-600 dark:text-neutral-400 leading-relaxed">
            Amplify your creative projects and automated campaigns across Celoris Social Cloud.
          </p>
          <div className="flex items-center justify-between pt-1">
            <span className="text-[10px] font-medium text-neutral-400">Reach ~450k creators</span>
            {onOpenAdStudio && (
              <button
                type="button"
                onClick={onOpenAdStudio}
                className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>Boost Now</span>
                <ArrowRight size={12} />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Latest Offerings Slideshow */}
      <div className="rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 overflow-hidden shadow-2xs">
        <div className="px-4 pt-3.5 pb-2.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            <Sparkles size={13} />
            Latest Offerings
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Previous offering"
              onClick={() =>
                setSlideIdx(
                  (prev) => (prev - 1 + LATEST_OFFERINGS_SLIDES.length) % LATEST_OFFERINGS_SLIDES.length
                )
              }
              className="w-6 h-6 rounded-full bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 flex items-center justify-center text-neutral-600 dark:text-neutral-300 cursor-pointer"
            >
              <ChevronLeft size={13} />
            </button>
            <button
              type="button"
              aria-label="Next offering"
              onClick={() => setSlideIdx((prev) => (prev + 1) % LATEST_OFFERINGS_SLIDES.length)}
              className="w-6 h-6 rounded-full bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 flex items-center justify-center text-neutral-600 dark:text-neutral-300 cursor-pointer"
            >
              <ChevronRight size={13} />
            </button>
          </div>
        </div>

        <Link href={currentSlide.href} className="block group relative">
          <div className="relative aspect-[4/3] bg-black overflow-hidden">
            {currentSlide.mediaType === 'video' ? (
              <video
                key={currentSlide.mediaUrl}
                src={currentSlide.mediaUrl}
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
              />
            ) : (
              <img
                key={currentSlide.mediaUrl}
                src={currentSlide.mediaUrl}
                alt={currentSlide.title}
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />
            <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-black/70 border border-white/15 backdrop-blur-md text-[10px] font-bold text-[#FACC15]">
              {currentSlide.badge}
            </span>
            <div className="absolute inset-x-3 bottom-3 space-y-1">
              <h3 className="text-sm font-black text-white leading-snug line-clamp-2">
                {currentSlide.title}
              </h3>
              <p className="text-[11px] text-neutral-300 line-clamp-2 leading-snug">
                {currentSlide.subtitle}
              </p>
              <span className="inline-flex items-center gap-1 pt-1 text-[11px] font-bold text-emerald-400 group-hover:text-[#FACC15] transition-colors">
                <span>{currentSlide.cta}</span>
                <ArrowRight size={12} />
              </span>
            </div>
          </div>
        </Link>

        {/* Slide progress dots */}
        <div className="px-4 py-2.5 flex items-center justify-center gap-1.5 bg-neutral-50 dark:bg-neutral-950/60">
          {LATEST_OFFERINGS_SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              aria-label={`Slide ${idx + 1}`}
              onClick={() => setSlideIdx(idx)}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                idx === slideIdx
                  ? 'w-5 bg-emerald-400'
                  : 'w-1.5 bg-neutral-300 dark:bg-neutral-700 hover:bg-neutral-500'
              }`}
            />
          ))}
        </div>
      </div>
    </aside>
  );
};
