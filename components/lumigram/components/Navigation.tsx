"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import {
  Home,
  Hash,
  Bell,
  Mail,
  BarChart2,
  Briefcase,
  User as UserIcon,
  MoreHorizontal,
  Settings,
  Sun,
  Moon,
  PlusSquare,
  ArrowUpFromLine,
  Radio,
  GraduationCap,
  Trophy,
  Lightbulb,
  Sparkles,
  KeyRound,
} from 'lucide-react';
import { User, ThemeMode } from '../types';

interface NavigationProps {
  activeTab: 'feed' | 'explore' | 'messages' | 'activity' | 'profile' | 'ads';
  unreadMessagesCount: number;
  unreadNotificationsCount: number;
  currentUser: User;
  theme: ThemeMode;
  walletBalance?: number;
  isProUser?: boolean;
  onSelectTab: (tab: 'feed' | 'explore' | 'messages' | 'activity' | 'profile' | 'ads') => void;
  onOpenCreate: () => void;
  onOpenArch?: () => void;
  onOpenSettings: () => void;
  onToggleTheme: () => void;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  unreadMessagesCount,
  unreadNotificationsCount,
  currentUser,
  theme,
  walletBalance = 10000,
  isProUser = false,
  onSelectTab,
  onOpenCreate,
  onOpenSettings,
  onToggleTheme,
}) => {
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  return (
    <>
      {/* DESKTOP SIDEBAR - Discord-style Celoris Server Channels inside Social Base */}
      <aside className="hidden md:flex flex-col justify-between w-60 lg:w-64 h-screen sticky top-0 border-r border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-950 px-3.5 py-4 z-40 transition-colors select-none overflow-y-auto no-scrollbar">
        <div className="space-y-4">
          {/* Brand Logo: Clean Celoris Designs LLP Logo Only */}
          <div className="px-1.5 pt-1">
            <button
              onClick={() => onSelectTab('feed')}
              className="flex items-center group cursor-pointer focus:outline-none"
              aria-label="Celoris Designs LLP Home"
            >
              <img
                src="/celoris-logo.png"
                alt="Celoris Designs LLP"
                className="h-8 w-auto object-contain group-hover:scale-[1.03] transition-transform"
              />
            </button>
          </div>

          {/* Discord-Style Grouped Server Navigation */}
          <nav className="space-y-4" aria-label="Main Navigation">
            {/* GROUP 1: COMMUNITY */}
            <div className="space-y-0.5">
              <div className="px-2.5 mb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-neutral-400 dark:text-neutral-500">
                Community
              </div>

              <button
                onClick={() => onSelectTab('feed')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13px] transition-all cursor-pointer ${
                  activeTab === 'feed'
                    ? 'bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/30 font-bold text-neutral-900 dark:text-white'
                    : 'font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100/80 dark:hover:bg-neutral-900/70 hover:text-neutral-900 dark:hover:text-white border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Home size={16} className={activeTab === 'feed' ? 'text-emerald-500 dark:text-emerald-400' : ''} />
                  <span>social-feed</span>
                </span>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                  LIVE
                </span>
              </button>

              <button
                onClick={() => onSelectTab('explore')}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] transition-all cursor-pointer ${
                  activeTab === 'explore'
                    ? 'bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/30 font-bold text-neutral-900 dark:text-white'
                    : 'font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100/80 dark:hover:bg-neutral-900/70 hover:text-neutral-900 dark:hover:text-white border border-transparent'
                }`}
              >
                <Hash size={16} className={activeTab === 'explore' ? 'text-emerald-500 dark:text-emerald-400' : ''} />
                <span>explore</span>
              </button>

              <button
                onClick={() => onSelectTab('activity')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13px] transition-all cursor-pointer ${
                  activeTab === 'activity'
                    ? 'bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/30 font-bold text-neutral-900 dark:text-white'
                    : 'font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100/80 dark:hover:bg-neutral-900/70 hover:text-neutral-900 dark:hover:text-white border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Bell size={16} className={activeTab === 'activity' ? 'text-emerald-500 dark:text-emerald-400' : ''} />
                  <span>notifications</span>
                </span>
                {unreadNotificationsCount > 0 && (
                  <span className="w-2 h-2 rounded-full bg-rose-500" />
                )}
              </button>

              <button
                onClick={() => onSelectTab('messages')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13px] transition-all cursor-pointer ${
                  activeTab === 'messages'
                    ? 'bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/30 font-bold text-neutral-900 dark:text-white'
                    : 'font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100/80 dark:hover:bg-neutral-900/70 hover:text-neutral-900 dark:hover:text-white border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Mail size={16} className={activeTab === 'messages' ? 'text-emerald-500 dark:text-emerald-400' : ''} />
                  <span>messages</span>
                </span>
                {unreadMessagesCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-emerald-500 text-black min-w-[18px] text-center">
                    {unreadMessagesCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => onSelectTab('profile')}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] transition-all cursor-pointer ${
                  activeTab === 'profile'
                    ? 'bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/30 font-bold text-neutral-900 dark:text-white'
                    : 'font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100/80 dark:hover:bg-neutral-900/70 hover:text-neutral-900 dark:hover:text-white border border-transparent'
                }`}
              >
                <UserIcon size={16} className={activeTab === 'profile' ? 'text-emerald-500 dark:text-emerald-400' : ''} />
                <span>my-profile</span>
              </button>

              {isProUser && (
                <button
                  onClick={() => onSelectTab('ads')}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13px] transition-all cursor-pointer ${
                    activeTab === 'ads'
                      ? 'bg-emerald-500/10 dark:bg-emerald-950/40 border border-emerald-500/30 font-bold text-neutral-900 dark:text-neutral-100'
                      : 'font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100/80 dark:hover:bg-neutral-900/70 hover:text-neutral-900 dark:hover:text-white border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <BarChart2 size={16} className="text-emerald-500" />
                    <span>ad-studio</span>
                  </span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold">
                    ₹{walletBalance.toLocaleString('en-IN')}
                  </span>
                </button>
              )}
            </div>

            {/* GROUP 2: LEARN */}
            <div className="space-y-0.5">
              <div className="px-2.5 mb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-neutral-400 dark:text-neutral-500">
                Learn
              </div>
              <Link
                href="/classrooms"
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100/80 dark:hover:bg-neutral-900/70 hover:text-neutral-900 dark:hover:text-white transition-all"
              >
                <span className="flex items-center gap-2.5">
                  <Radio size={16} className="text-emerald-500" />
                  <span>live-classrooms</span>
                </span>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                  2x XP
                </span>
              </Link>
              <Link
                href="/courses"
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100/80 dark:hover:bg-neutral-900/70 hover:text-neutral-900 dark:hover:text-white transition-all"
              >
                <GraduationCap size={16} />
                <span>courses-vault</span>
              </Link>
            </div>

            {/* GROUP 3: CREATE */}
            <div className="space-y-0.5">
              <div className="px-2.5 mb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-neutral-400 dark:text-neutral-500">
                Create
              </div>
              <Link
                href="/community/contests"
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100/80 dark:hover:bg-neutral-900/70 hover:text-neutral-900 dark:hover:text-white transition-all"
              >
                <span className="flex items-center gap-2.5">
                  <Trophy size={16} className="text-[#FACC15]" />
                  <span>sunday-contest</span>
                </span>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-[#FACC15]/15 text-amber-600 dark:text-[#FACC15]">
                  5K CR
                </span>
              </Link>
              <Link
                href="/prompt-box"
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100/80 dark:hover:bg-neutral-900/70 hover:text-neutral-900 dark:hover:text-white transition-all"
              >
                <Lightbulb size={16} />
                <span>prompt-box</span>
              </Link>
              <Link
                href="/video-studio"
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100/80 dark:hover:bg-neutral-900/70 hover:text-neutral-900 dark:hover:text-white transition-all"
              >
                <Sparkles size={16} />
                <span>studios</span>
              </Link>
            </div>

            {/* GROUP 4: EARN */}
            <div className="space-y-0.5">
              <div className="px-2.5 mb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-neutral-400 dark:text-neutral-500">
                Earn
              </div>
              <Link
                href="/job-center"
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100/80 dark:hover:bg-neutral-900/70 hover:text-neutral-900 dark:hover:text-white transition-all"
              >
                <span className="flex items-center gap-2.5">
                  <Briefcase size={16} className="text-emerald-500" />
                  <span>certified-jobs</span>
                </span>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-[#FACC15]/15 text-amber-600 dark:text-[#FACC15]">
                  HIRING
                </span>
              </Link>
              <Link
                href="/interviews"
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100/80 dark:hover:bg-neutral-900/70 hover:text-neutral-900 dark:hover:text-white transition-all"
              >
                <KeyRound size={16} />
                <span>interview-gate</span>
              </Link>

              {/* More / Settings */}
              <div className="relative pt-1">
                <button
                  onClick={() => setShowMoreMenu(!showMoreMenu)}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100/80 dark:hover:bg-neutral-900/70 hover:text-neutral-900 dark:hover:text-white transition-all cursor-pointer"
                >
                  <MoreHorizontal size={16} />
                  <span>settings</span>
                </button>

                {showMoreMenu && (
                  <div className="absolute left-0 bottom-11 w-52 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-xl py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <button
                      onClick={() => {
                        setShowMoreMenu(false);
                        onOpenSettings();
                      }}
                      className="w-full px-4 py-2.5 text-left text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-2.5 cursor-pointer"
                    >
                      <Settings size={16} />
                      <span>Settings &amp; Privacy</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </nav>
        </div>

        {/* Official Celoris Designs LLP Compact Footer */}
        <div className="pt-4 pb-14 border-t border-neutral-800/70 mt-4">
          <div className="text-[10.5px] text-neutral-500 space-y-1.5 select-none leading-relaxed px-1">
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-neutral-400">
              <Link href="/about" className="hover:text-emerald-400 transition-colors">About</Link>
              <span>·</span>
              <Link href="/pricing" className="hover:text-emerald-400 transition-colors">Pricing</Link>
              <span>·</span>
              <Link href="/contact" className="hover:text-emerald-400 transition-colors">Contact</Link>
              <span>·</span>
              <Link href="/help" className="hover:text-emerald-400 transition-colors">Help</Link>
            </div>
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-neutral-400">
              <Link href="/privacy" className="hover:text-emerald-400 transition-colors">Privacy</Link>
              <span>·</span>
              <Link href="/terms" className="hover:text-emerald-400 transition-colors">Terms</Link>
              <span>·</span>
              <Link href="/refund-policy" className="hover:text-emerald-400 transition-colors">Refund</Link>
              <span>·</span>
              <Link href="/cookies" className="hover:text-emerald-400 transition-colors">Cookies</Link>
            </div>
            <div className="pt-1 space-y-0.5 text-[9.5px] text-neutral-500">
              <p className="font-semibold text-neutral-400">Celoris Designs LLP</p>
              <p>LLPIN: AAP-3965 · GST: 09AAOFC5435B1ZJ</p>
              <p>© 2019–2026 Celoris Designs LLP.</p>
            </div>
          </div>
        </div>
      </aside>

      {/* MOBILE TOP BAR */}
      <header className="md:hidden sticky top-0 z-40 bg-white/95 dark:bg-neutral-950/95 backdrop-blur-md border-b border-neutral-200 dark:border-neutral-800 px-4 py-2.5 flex items-center justify-between">
        <button
          onClick={() => onSelectTab('feed')}
          className="flex items-center cursor-pointer text-left"
          aria-label="Celoris Creator Hub Home"
        >
          <img
            src="/celoris-logo.png"
            alt="Celoris Creator Hub"
            className="h-8 w-auto object-contain drop-shadow-[0_1px_2px_rgba(0,0,0,0.28)] dark:drop-shadow-none"
          />
        </button>

        <div className="flex items-center gap-2">
          {isProUser && (
            <button
              onClick={() => onSelectTab(activeTab === 'ads' ? 'feed' : 'ads')}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold cursor-pointer"
            >
              <BarChart2 size={13} className="text-emerald-500" />
              <span>Ad Studio</span>
            </button>
          )}

          <button
            onClick={() => onSelectTab('messages')}
            aria-label="Direct messages"
            className="relative p-2 rounded-full text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
          >
            <Mail size={20} />
            {unreadMessagesCount > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-rose-500" />
            )}
          </button>
        </div>
      </header>

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-neutral-950/95 backdrop-blur-md border-t border-neutral-200 dark:border-neutral-800 px-4 py-2 flex items-center justify-around"
        aria-label="Mobile Navigation"
      >
        <button
          onClick={() => onSelectTab('feed')}
          aria-label="Home Feed"
          className={`p-2.5 rounded-xl cursor-pointer ${
            activeTab === 'feed'
              ? 'text-neutral-900 dark:text-neutral-100 font-bold'
              : 'text-neutral-500 dark:text-neutral-400'
          }`}
        >
          <Home size={22} className={activeTab === 'feed' ? 'stroke-[2.5px]' : ''} />
        </button>

        <button
          onClick={() => onSelectTab('explore')}
          aria-label="Explore"
          className={`p-2.5 rounded-xl cursor-pointer ${
            activeTab === 'explore'
              ? 'text-neutral-900 dark:text-neutral-100 font-bold'
              : 'text-neutral-500 dark:text-neutral-400'
          }`}
        >
          <Hash size={22} className={activeTab === 'explore' ? 'stroke-[2.5px]' : ''} />
        </button>

        <button
          onClick={onOpenCreate}
          aria-label="Create Post"
          className="p-2.5 rounded-xl text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
        >
          <PlusSquare size={22} />
        </button>

        <button
          onClick={() => onSelectTab('activity')}
          aria-label="Notifications"
          className={`p-2.5 rounded-xl cursor-pointer ${
            activeTab === 'activity'
              ? 'text-neutral-900 dark:text-neutral-100 font-bold'
              : 'text-neutral-500 dark:text-neutral-400'
          }`}
        >
          <Bell size={22} className={activeTab === 'activity' ? 'stroke-[2.5px]' : ''} />
        </button>

        <button
          onClick={() => onSelectTab('profile')}
          aria-label="Profile"
          className="p-2 rounded-xl cursor-pointer"
        >
          <UserIcon
            size={22}
            className={activeTab === 'profile' ? 'stroke-[2.5px] text-neutral-900 dark:text-neutral-100' : 'text-neutral-500'}
          />
        </button>
      </nav>
    </>
  );
};
