'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck,
  Lock,
  CheckCircle2,
  MapPin,
  Award,
  ArrowUpRight,
  Clock,
  Zap,
  Share2,
  ChevronLeft,
  ChevronRight,
  Film,
  Palette,
  Megaphone,
  Code2,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { JobListing, UserProfile } from '../types';
import { soundFx } from '../utils/audio';

interface JobBriefBookProps {
  jobs: JobListing[];
  user: UserProfile;
  onSelectJob: (job: JobListing) => void;
  onLaunchExamForBadge: (badgeTitle: string) => void;
}

function getRoleVisual(job: JobListing) {
  const hay = `${job.title} ${job.industry} ${(job.requiredSkills || []).join(' ')}`.toLowerCase();
  if (hay.includes('reel') || hay.includes('video') || hay.includes('youtube') || hay.includes('premiere')) {
    return { Icon: Film, tone: 'text-emerald-300 bg-emerald-500/15 border-emerald-400/35', tag: 'VIDEO & MOTION' };
  }
  if (hay.includes('canva') || hay.includes('graphic') || hay.includes('design') || hay.includes('brand') || hay.includes('photoshop')) {
    return { Icon: Palette, tone: 'text-[#d9ff00] bg-[#d9ff00]/15 border-[#d9ff00]/35', tag: 'VISUAL DESIGN' };
  }
  if (hay.includes('ads') || hay.includes('marketing') || hay.includes('seo') || hay.includes('instagram') || hay.includes('growth')) {
    return { Icon: Megaphone, tone: 'text-cyan-300 bg-cyan-500/15 border-cyan-400/35', tag: 'GROWTH & ADS' };
  }
  if (hay.includes('web') || hay.includes('developer') || hay.includes('react') || hay.includes('python') || hay.includes('php')) {
    return { Icon: Code2, tone: 'text-amber-300 bg-amber-500/15 border-amber-400/35', tag: 'ENGINEERING' };
  }
  return { Icon: Sparkles, tone: 'text-emerald-300 bg-emerald-500/15 border-emerald-400/35', tag: 'CREATIVE BRIEF' };
}

/**
 * Interactive 3D Page-Flip Hiring Book:
 * - Left Page (Dark Carbon): Client Brief, Title, Budget, Skills
 * - Right Page (Warm Editorial Paper #F3EFE6): Deliverables, Exam Unlock, Apply CTA & Clickable Page-Turn Corner
 * - Clicking the page-turn corner, Prev/Next buttons, or Left/Right arrow keys flips the page in 3D perspective.
 */
export const JobBriefBook: React.FC<JobBriefBookProps> = ({
  jobs,
  user,
  onSelectJob,
  onLaunchExamForBadge,
}) => {
  const [pageIdx, setPageIdx] = useState(0);
  const [flipDir, setFlipDir] = useState<1 | -1>(1);

  // Keep page index valid if filter changes
  useEffect(() => {
    setPageIdx(0);
  }, [jobs.length, jobs[0]?.id]);

  const safeIdx = Math.min(pageIdx, Math.max(0, jobs.length - 1));
  const job = jobs[safeIdx];

  const turnPage = useCallback(
    (delta: 1 | -1) => {
      if (jobs.length <= 1) return;
      const next = safeIdx + delta;
      if (next < 0 || next >= jobs.length) return;
      soundFx.playClick();
      setFlipDir(delta);
      setPageIdx(next);
    },
    [jobs.length, safeIdx]
  );

  // Keyboard Left/Right arrow navigation for effortless flipping
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') turnPage(1);
      if (e.key === 'ArrowLeft') turnPage(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [turnPage]);

  if (!job) return null;

  const isApplied = user.appliedJobIds.includes(job.id);
  const userHasLevel = user.level >= job.minLevelRequired;
  const missingBadges = job.requiredBadges.filter(
    (b) => !user.verifiedBadges.some((ub) => ub.badgeTitle.toLowerCase() === b.toLowerCase())
  );
  const isUnlocked = job.tier === 'public' || (userHasLevel && missingBadges.length === 0);
  const { Icon: RoleIcon, tone: roleTone, tag: roleTag } = getRoleVisual(job);
  const nextJob = jobs[safeIdx + 1];

  // Chapter ribbon: show a clean 10-role window around current page
  const chapterStart = Math.floor(safeIdx / 10) * 10;
  const chapterEnd = Math.min(jobs.length, chapterStart + 10);
  const chapterSlice = jobs.slice(chapterStart, chapterEnd);

  return (
    <div className="space-y-5">
      {/* 3D Perspective Stage */}
      <div className="relative mx-auto" style={{ perspective: '2000px' }}>
        {/* Stacked physical book page edges underneath */}
        <div className="pointer-events-none hidden lg:block absolute -inset-x-2 -bottom-2.5 top-3 rounded-[2rem] bg-[#161922] border border-white/[0.06] shadow-[0_28px_70px_rgba(0,0,0,0.75)]" />
        <div className="pointer-events-none hidden lg:block absolute -inset-x-1 -bottom-1.5 top-1.5 rounded-[2rem] bg-[#1d212b] border border-white/[0.08]" />

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={job.id}
            initial={{
              opacity: 0,
              rotateY: flipDir === 1 ? 26 : -26,
              scale: 0.985,
              transformOrigin: flipDir === 1 ? 'left center' : 'right center',
            }}
            animate={{
              opacity: 1,
              rotateY: 0,
              scale: 1,
              transformOrigin: 'center center',
            }}
            exit={{
              opacity: 0,
              rotateY: flipDir === 1 ? -34 : 34,
              scale: 0.98,
              transformOrigin: flipDir === 1 ? 'left center' : 'right center',
            }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformStyle: 'preserve-3d' }}
            className="relative grid grid-cols-1 lg:grid-cols-2 rounded-[2rem] overflow-hidden border border-white/12 shadow-[0_24px_65px_rgba(0,0,0,0.7)]"
          >
            {/* Center Book Spine Crease Shadow (Desktop) */}
            <div className="pointer-events-none hidden lg:block absolute inset-y-0 left-1/2 -translate-x-1/2 w-10 z-20 bg-gradient-to-r from-black/35 via-black/65 to-black/20" />

            {/* ========================================================= */}
            {/* LEFT PAGE — DARK STUDIO CARBON (THE CLIENT BRIEF)         */}
            {/* ========================================================= */}
            <div className="relative bg-gradient-to-br from-[#0b0f17] via-[#090c12] to-[#06080d] p-6 sm:p-8 lg:p-9 flex flex-col justify-between gap-6 min-h-[420px] lg:min-h-[470px]">
              {/* Subtle Paper Grain Sheen */}
              <div className="pointer-events-none absolute -top-20 -left-20 w-64 h-64 rounded-full bg-emerald-500/10 blur-[90px]" />

              <div className="relative z-10 space-y-5">
                {/* Top Folio Bar */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${roleTone}`}>
                      <RoleIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-[10px] font-mono font-black uppercase tracking-[0.2em] text-emerald-400">
                        {roleTag}
                      </div>
                      <div className="text-xs font-semibold text-neutral-300">
                        {job.company}
                      </div>
                    </div>
                  </div>

                  <span className="px-3 py-1 rounded-full bg-white/[0.05] border border-white/10 text-[10.5px] font-mono font-bold text-neutral-300">
                    PAGE {String(safeIdx + 1).padStart(2, '0')} / {String(jobs.length).padStart(2, '0')}
                  </span>
                </div>

                {/* Role Title */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    {job.featured && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#d9ff00] text-black text-[9.5px] font-black uppercase tracking-wider">
                        <Zap className="w-2.5 h-2.5 fill-current" />
                        Featured Brief
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 text-[11px] text-neutral-400 font-mono">
                      <Clock className="w-3 h-3" />
                      {job.postedAgo}
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-[1.12]">
                    {job.title}
                  </h2>

                  <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed line-clamp-4">
                    {job.description}
                  </p>
                </div>

                {/* Budget & Location Stamps */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3.5 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 font-mono font-extrabold text-xs sm:text-sm">
                    {job.salaryRange}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/10 text-neutral-200 text-xs font-semibold">
                    <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                    {job.location}
                  </span>
                </div>

                {/* Skills */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {job.requiredSkills.slice(0, 6).map((skill) => (
                    <span
                      key={skill}
                      className="px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/10 text-neutral-300 text-[11px] font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Left Page Footer: Previous Page Corner */}
              <div className="relative z-10 pt-4 border-t border-white/[0.08] flex items-center justify-between">
                <button
                  type="button"
                  disabled={safeIdx === 0}
                  onClick={() => turnPage(-1)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 text-xs font-bold text-neutral-200 disabled:opacity-30 disabled:pointer-events-none transition-all cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous Page</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    onSelectJob(job);
                  }}
                  className="text-xs font-bold text-emerald-400 hover:text-emerald-300 underline underline-offset-4 cursor-pointer"
                >
                  Full Brief Details
                </button>
              </div>
            </div>

            {/* ========================================================= */}
            {/* RIGHT PAGE — WARM EDITORIAL PAPER (#F3EFE6) ACTION SHEET  */}
            {/* ========================================================= */}
            <div className="relative bg-[#F3EFE6] text-[#111318] p-6 sm:p-8 lg:p-9 flex flex-col justify-between gap-6 min-h-[400px] lg:min-h-[470px]">
              <div className="space-y-5">
                {/* Editorial Stamp Header */}
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-black/10">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-emerald-800" />
                    <span className="text-[10.5px] font-mono font-black uppercase tracking-[0.2em] text-[#3F434A]">
                      Celoris Hiring Sheet
                    </span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                      isUnlocked
                        ? 'bg-emerald-700 text-white'
                        : 'bg-[#111318] text-[#F3EFE6]'
                    }`}
                  >
                    {isUnlocked ? 'Ready to Apply' : 'Skill-Verified'}
                  </span>
                </div>

                {/* Key Deliverables */}
                <div className="space-y-2.5">
                  <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#5A5E66]">
                    What You&apos;ll Deliver
                  </div>
                  <ul className="space-y-2">
                    {(job.responsibilities?.length
                      ? job.responsibilities
                      : [
                          'Deliver clean, client-ready work aligned with the creative brief.',
                          'Communicate milestones directly after unlocking your Interview Code.',
                        ]
                    )
                      .slice(0, 3)
                      .map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-[#1F2329] leading-snug">
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                  </ul>
                </div>

                {/* Verification / Fast-Track Box */}
                <div className="rounded-2xl bg-white/80 border border-black/10 p-4 space-y-2">
                  {job.tier === 'certified' ? (
                    isUnlocked ? (
                      <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-800">
                        <ShieldCheck className="w-4 h-4 shrink-0" />
                        <span>Badge Verified — Instant Interview Priority Unlocked</span>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-amber-800">
                          <Lock className="w-3.5 h-3.5" />
                          <span>10-Min Proctored Assessment Required</span>
                        </div>
                        <div className="text-sm font-black text-[#111318]">
                          {job.requiredBadges[0] || `Level ${job.minLevelRequired} Badge`}
                        </div>
                        <p className="text-[11.5px] text-[#4B5058]">
                          Pass at 75%+ to receive your unique <strong>CEL-INT-XXXX</strong> Interview Code instantly.
                        </p>
                      </>
                    )
                  ) : (
                    <div className="flex items-center gap-2 text-xs font-bold text-emerald-800">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Open Public Role — Direct Application Enabled</span>
                    </div>
                  )}
                </div>

                {/* Primary CTA Row */}
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  {isApplied ? (
                    <span className="px-5 py-3 rounded-full bg-emerald-700 text-white text-xs font-black inline-flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4" />
                      Application Submitted
                    </span>
                  ) : job.tier === 'certified' && !isUnlocked ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (missingBadges.length > 0) {
                          onLaunchExamForBadge(missingBadges[0]);
                        } else {
                          onSelectJob(job);
                        }
                      }}
                      className="px-5 py-3 rounded-full bg-[#111318] hover:bg-emerald-800 text-[#d9ff00] text-xs font-black transition-all inline-flex items-center gap-2 shadow-md cursor-pointer"
                    >
                      <Award className="w-4 h-4" />
                      <span>Unlock Exam &amp; Get Code</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        soundFx.playClick();
                        onSelectJob(job);
                      }}
                      className="px-5 py-3 rounded-full bg-[#111318] hover:bg-emerald-800 text-white text-xs font-black transition-all inline-flex items-center gap-2 shadow-md cursor-pointer"
                    >
                      <span>Apply Now</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  )}

                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(
                      `💼 Verified Remote Role on Celoris:\n*${job.title}* (${job.salaryRange} · ${job.location})\n\nPass a quick skill check & get an instant Interview Code:\n👉 https://celorisdesigns.com/job-center`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Share this role on WhatsApp"
                    className="inline-flex items-center gap-1.5 px-4 py-3 rounded-full bg-white hover:bg-black/5 border border-black/15 text-[#111318] text-xs font-bold transition-colors"
                  >
                    <Share2 className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Share</span>
                  </a>
                </div>
              </div>

              {/* Right Page Bottom: Clickable "Turn Page" Corner Preview */}
              <div className="pt-4 border-t border-black/10 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  {nextJob ? (
                    <div className="text-[11px] text-[#5A5E66] truncate">
                      Next Page:{' '}
                      <span className="font-bold text-[#111318]">{nextJob.title}</span>
                    </div>
                  ) : (
                    <div className="text-[11px] font-mono text-[#5A5E66]">
                      End of Book · {jobs.length} roles reviewed
                    </div>
                  )}
                </div>

                <motion.button
                  whileHover={{ x: 3 }}
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  disabled={safeIdx >= jobs.length - 1}
                  onClick={() => turnPage(1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black disabled:opacity-35 disabled:pointer-events-none shadow-md transition-colors cursor-pointer shrink-0"
                >
                  <span>Turn Page</span>
                  <ChevronRight className="w-4 h-4" />
                </motion.button>
              </div>

              {/* Subtle Interactive Folded Dog-Ear Corner at Bottom-Right */}
              {safeIdx < jobs.length - 1 && (
                <button
                  type="button"
                  onClick={() => turnPage(1)}
                  title="Click corner to turn to next job"
                  aria-label="Turn to next job page"
                  className="hidden sm:block absolute bottom-0 right-0 w-10 h-10 bg-gradient-to-tl from-black/20 via-black/8 to-transparent hover:w-12 hover:h-12 transition-all cursor-pointer rounded-tl-xl"
                />
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Chapter Quick-Flip Ribbon (Jump to any of the 10 roles in current chapter) */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#0a0d14]/90 p-3.5 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[11px] font-mono text-neutral-400 shrink-0">
          <span>
            Chapter {Math.floor(safeIdx / 10) + 1} · Roles{' '}
            <strong className="text-white">
              {chapterStart + 1}–{chapterEnd}
            </strong>{' '}
            of <strong className="text-emerald-300">{jobs.length}</strong>
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap justify-center">
          {chapterStart > 0 && (
            <button
              type="button"
              onClick={() => {
                soundFx.playClick();
                setFlipDir(-1);
                setPageIdx(chapterStart - 1);
              }}
              className="px-2.5 py-1.5 rounded-full bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-[11px] font-mono font-bold text-neutral-300 cursor-pointer"
            >
              ← Prev 10
            </button>
          )}

          {chapterSlice.map((item, i) => {
            const absIdx = chapterStart + i;
            const active = absIdx === safeIdx;
            return (
              <button
                key={item.id}
                type="button"
                title={item.title}
                onClick={() => {
                  if (absIdx === safeIdx) return;
                  soundFx.playClick();
                  setFlipDir(absIdx > safeIdx ? 1 : -1);
                  setPageIdx(absIdx);
                }}
                className={`relative w-8 h-8 rounded-full text-[11px] font-mono font-bold transition-colors cursor-pointer ${
                  active ? 'text-black' : 'text-neutral-400 hover:text-white hover:bg-white/[0.08]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="book-page-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#d9ff00] shadow-[0_0_16px_rgba(217,255,0,0.35)]"
                  />
                )}
                <span className="relative z-10">{absIdx + 1}</span>
              </button>
            );
          })}

          {chapterEnd < jobs.length && (
            <button
              type="button"
              onClick={() => {
                soundFx.playClick();
                setFlipDir(1);
                setPageIdx(chapterEnd);
              }}
              className="px-2.5 py-1.5 rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 text-[11px] font-mono font-bold text-emerald-300 cursor-pointer"
            >
              Next 10 →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
