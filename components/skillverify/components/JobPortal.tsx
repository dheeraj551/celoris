import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck,
  Lock,
  CheckCircle2,
  MapPin,
  Briefcase,
  Award,
  ArrowUpRight,
  AlertCircle,
  PlusCircle,
  Search,
  X,
  Clock,
  SlidersHorizontal,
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
  LayoutGrid,
} from 'lucide-react';
import { JobListing, JobTier, UserProfile } from '../types';
import { AnimatedTooltip } from './AnimatedTooltip';
import { soundFx } from '../utils/audio';
import { PostProjectModal } from './PostProjectModal';
import {
  CelorisLobbyStrip,
  JobFeedEditorialSpotlight,
  CelorisEcosystemFooter,
} from './CelorisLobbyShowcase';
import { JobBriefBook } from './JobBriefBook';

interface JobPortalProps {
  jobs: JobListing[];
  user: UserProfile;
  selectedTier: JobTier;
  onSelectTier: (tier: JobTier) => void;
  onSelectJob: (job: JobListing) => void;
  onLaunchExamForBadge: (badgeTitle: string) => void;
}

const JOBS_PER_PAGE = 10;

function getRoleVisual(job: JobListing) {
  const hay = `${job.title} ${job.industry} ${(job.requiredSkills || []).join(' ')}`.toLowerCase();
  if (hay.includes('reel') || hay.includes('video') || hay.includes('youtube') || hay.includes('premiere')) {
    return { Icon: Film, tone: 'text-emerald-300 bg-emerald-500/12 border-emerald-400/30', tag: 'VIDEO & MOTION' };
  }
  if (hay.includes('canva') || hay.includes('graphic') || hay.includes('design') || hay.includes('brand') || hay.includes('photoshop')) {
    return { Icon: Palette, tone: 'text-[#d9ff00] bg-[#d9ff00]/12 border-[#d9ff00]/30', tag: 'VISUAL DESIGN' };
  }
  if (hay.includes('ads') || hay.includes('marketing') || hay.includes('seo') || hay.includes('instagram') || hay.includes('growth')) {
    return { Icon: Megaphone, tone: 'text-cyan-300 bg-cyan-500/12 border-cyan-400/30', tag: 'GROWTH & ADS' };
  }
  if (hay.includes('web') || hay.includes('developer') || hay.includes('react') || hay.includes('python') || hay.includes('php')) {
    return { Icon: Code2, tone: 'text-amber-300 bg-amber-500/12 border-amber-400/30', tag: 'ENGINEERING' };
  }
  return { Icon: Sparkles, tone: 'text-emerald-300 bg-emerald-500/12 border-emerald-400/30', tag: 'CREATIVE BRIEF' };
}

export const JobPortal: React.FC<JobPortalProps> = ({
  jobs,
  user,
  selectedTier,
  onSelectTier,
  onSelectJob,
  onLaunchExamForBadge,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedIndustry, setSelectedIndustry] = useState<string>('All');
  const [selectedWorkMode, setSelectedWorkMode] = useState<string>('All');
  const [unlockedOnly, setUnlockedOnly] = useState<boolean>(false);
  const [postProjectOpen, setPostProjectOpen] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageDirection, setPageDirection] = useState<number>(1);
  const [viewMode, setViewMode] = useState<'book' | 'grid'>('book');
  const jobsSectionRef = useRef<HTMLDivElement>(null);

  // /job-center?post=1 opens the Post a Project modal directly
  useEffect(() => {
    try {
      if (new URLSearchParams(window.location.search).get('post') === '1') {
        setPostProjectOpen(true);
      }
    } catch {}
  }, []);

  // Dynamically derive industries from real jobs in the active tier
  const industries = useMemo(() => {
    const tierJobs = jobs.filter((j) => j.tier === selectedTier);
    const unique = Array.from(
      new Set(tierJobs.map((j) => j.industry).filter(Boolean))
    );
    return ['All', ...unique];
  }, [jobs, selectedTier]);

  // Reset industry filter if it doesn't exist when switching tiers
  useEffect(() => {
    if (selectedIndustry !== 'All' && !industries.includes(selectedIndustry)) {
      setSelectedIndustry('All');
    }
  }, [industries, selectedIndustry]);

  const workModes = ['All', 'Remote', 'Hybrid', 'On-site'];

  const calculateMatchScore = (job: JobListing): number | null => {
    if (!user.skills || user.skills.length === 0) return null;
    if (!job.requiredSkills || job.requiredSkills.length === 0) return null;
    const matching = job.requiredSkills.filter((req) =>
      user.skills.some((us) => {
        const a = us.toLowerCase();
        const b = req.toLowerCase();
        return a === b || a.includes(b) || b.includes(a);
      })
    );
    if (matching.length === 0) return null;
    return Math.min(100, Math.round((matching.length / job.requiredSkills.length) * 100));
  };

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return jobs.filter((job) => {
      if (job.tier !== selectedTier) return false;
      if (selectedIndustry !== 'All' && job.industry !== selectedIndustry) return false;
      if (selectedWorkMode !== 'All' && job.workMode !== selectedWorkMode) return false;

      if (q) {
        const hay = `${job.title} ${job.company} ${job.industry} ${job.description} ${(job.requiredSkills || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (unlockedOnly && job.tier === 'certified') {
        const hasLevel = user.level >= job.minLevelRequired;
        const hasBadges = job.requiredBadges.every((rb) =>
          user.verifiedBadges.some((ub) => ub.badgeTitle.toLowerCase() === rb.toLowerCase())
        );
        if (!hasLevel || !hasBadges) return false;
      }

      return true;
    });
  }, [jobs, selectedTier, selectedIndustry, selectedWorkMode, searchQuery, unlockedOnly, user]);

  const publicCount = jobs.filter((j) => j.tier === 'public').length;
  const certifiedCount = jobs.filter((j) => j.tier === 'certified').length;

  // Reset pagination to page 1 whenever filters or tier change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedIndustry, selectedWorkMode, unlockedOnly, selectedTier]);

  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / JOBS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * JOBS_PER_PAGE;
  const paginatedJobs = useMemo(
    () => filteredJobs.slice(startIndex, startIndex + JOBS_PER_PAGE),
    [filteredJobs, startIndex]
  );

  const goToPage = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(totalPages, nextPage));
    if (clamped === safePage) return;
    soundFx.playClick();
    setPageDirection(clamped > safePage ? 1 : -1);
    setCurrentPage(clamped);
    if (jobsSectionRef.current) {
      jobsSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Compact smart page number window (e.g., 1 … 4 5 6 … 9)
  const pageNumbers = useMemo(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages: (number | 'ellipsis')[] = [1];
    if (safePage > 3) pages.push('ellipsis');
    const start = Math.max(2, safePage - 1);
    const end = Math.min(totalPages - 1, safePage + 1);
    for (let p = start; p <= end; p++) pages.push(p);
    if (safePage < totalPages - 2) pages.push('ellipsis');
    pages.push(totalPages);
    return pages;
  }, [totalPages, safePage]);

  const handleCardMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  const spotlightVariant: 'studio' | 'teach' | 'community' =
    safePage % 3 === 1 ? 'studio' : safePage % 3 === 2 ? 'teach' : 'community';

  return (
    <div className="space-y-8 select-none pb-12">
      {/* ===================================================================== */}
      {/* EDITORIAL STUDIO HERO & DUAL-TIER SWITCHER                            */}
      {/* ===================================================================== */}
      <section className="relative rounded-[2rem] overflow-hidden border border-white/[0.08] bg-[#0a0c12]/90 backdrop-blur-2xl p-6 sm:p-9 shadow-[0_24px_70px_rgba(0,0,0,0.65)]">
        {/* Subtle Ambient Glow */}
        <div className="pointer-events-none absolute -top-24 right-10 w-80 h-80 rounded-full bg-emerald-500/12 blur-[100px]" />
        <div className="pointer-events-none absolute -bottom-24 left-10 w-72 h-72 rounded-full bg-[#d9ff00]/8 blur-[100px]" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.05] border border-white/10 text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Celoris Talent Network
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight leading-[1.08]">
                Get Certified.{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#d9ff00] via-emerald-300 to-teal-400">
                  Get Hired Faster.
                </span>
              </h1>
              <AnimatedTooltip
                id="tooltip-portal-desc"
                title="Dual-Tier Architecture"
                content="Switch between open public roles or anti-cheat verified certified roles. Verified badge holders skip initial screening and get direct hiring manager access."
                badge="How It Works"
                showPulse
              />
            </div>

            <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed max-w-xl">
              Verified freelance, retainer, and full-time creative &amp; engineering roles—matched directly to your passed skill assessments.
            </p>
          </div>

          {/* Right Controls: WhatsApp Alerts + Post a Project + Animated Dual-Tier Switcher */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <a
              href="https://whatsapp.com/channel/0029Vb6AQiOBA1ew8sbuot2z"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 text-xs font-bold transition-all cursor-pointer"
              title="Follow Celoris WhatsApp Channel for instant remote job alerts (100% private)"
            >
              <Zap className="w-3.5 h-3.5 text-emerald-400" />
              <span>WhatsApp Job Alerts</span>
            </a>

            <button
              type="button"
              onClick={() => {
                soundFx.playClick();
                setPostProjectOpen(true);
              }}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-white/15 bg-white/[0.05] hover:bg-white/[0.1] text-white text-xs font-bold transition-all cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 text-[#d9ff00]" />
              <span>Post a Project</span>
            </button>

            <div
              id="tour-portal-toggle"
              className="flex items-center p-1 bg-black/70 rounded-full border border-white/10 shadow-inner"
            >
              <button
                id="tab-public-jobs"
                type="button"
                onClick={() => {
                  soundFx.playClick();
                  onSelectTier('public');
                }}
                className={`relative px-4 py-2 rounded-full text-xs font-bold transition-colors flex items-center gap-2 cursor-pointer ${
                  selectedTier === 'public' ? 'text-black' : 'text-neutral-400 hover:text-white'
                }`}
              >
                {selectedTier === 'public' && (
                  <motion.span
                    layoutId="jobPortalTierPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-white shadow-sm"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>Public Jobs</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                      selectedTier === 'public'
                        ? 'bg-black/10 text-black'
                        : 'bg-white/10 text-neutral-300'
                    }`}
                  >
                    {publicCount}
                  </span>
                </span>
              </button>

              <button
                id="tab-certified-jobs"
                type="button"
                onClick={() => {
                  soundFx.playClick();
                  onSelectTier('certified');
                }}
                className={`relative px-4 py-2 rounded-full text-xs font-bold transition-colors flex items-center gap-2 cursor-pointer ${
                  selectedTier === 'certified' ? 'text-black' : 'text-neutral-400 hover:text-white'
                }`}
              >
                {selectedTier === 'certified' && (
                  <motion.span
                    layoutId="jobPortalTierPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#d9ff00] shadow-[0_0_20px_rgba(217,255,0,0.3)]"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Certified Roles</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                      selectedTier === 'certified'
                        ? 'bg-black/15 text-black'
                        : 'bg-emerald-500/20 text-emerald-400'
                    }`}
                  >
                    {certifiedCount}
                  </span>
                </span>
              </button>
            </div>
          </div>
        </div>

        <PostProjectModal open={postProjectOpen} onClose={() => setPostProjectOpen(false)} />

        {/* Certified Portal Strip */}
        <AnimatePresence>
          {selectedTier === 'certified' && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="relative z-10 mt-6 p-4 rounded-2xl bg-gradient-to-r from-emerald-950/50 via-black/40 to-black/60 border border-emerald-500/25 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#d9ff00]/15 border border-[#d9ff00]/30 flex items-center justify-center shrink-0 text-[#d9ff00]">
                  <Award className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-white block text-xs sm:text-sm">
                    Certified High-Priority Portal
                  </span>
                  <span className="text-[11px] text-neutral-400">
                    Clear a quick 10-minute skill exam to earn your verified badge and apply directly to clients.
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[11px] font-bold font-mono">
                  {user.verifiedBadges.length} Active {user.verifiedBadges.length === 1 ? 'Badge' : 'Badges'}
                </span>
                <label className="flex items-center gap-1.5 cursor-pointer font-semibold text-neutral-300 text-xs bg-white/[0.05] hover:bg-white/[0.08] px-3 py-1.5 rounded-full border border-white/10 transition-colors">
                  <input
                    type="checkbox"
                    checked={unlockedOnly}
                    onChange={(e) => setUnlockedOnly(e.target.checked)}
                    className="rounded border-white/20 accent-[#d9ff00] w-3.5 h-3.5"
                  />
                  <span>Unlocked Only</span>
                </label>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* ===================================================================== */}
      {/* MODERN GLASS SEARCH + HORIZONTAL PILL FILTERS                         */}
      {/* ===================================================================== */}
      <div className="space-y-3.5">
        <div className="flex flex-col md:flex-row md:items-center gap-3">
          {/* Command Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search roles, skills (Premiere Pro, Figma, AI, PHP), or companies..."
              className="w-full pl-11 pr-9 py-2.5 rounded-full bg-white/[0.04] border border-white/10 focus:border-emerald-400/60 text-xs sm:text-sm text-white placeholder:text-neutral-500 focus:outline-none backdrop-blur-xl transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Work Mode Pills */}
          <div className="flex items-center gap-1 p-1 rounded-full bg-white/[0.04] border border-white/10 self-start md:self-auto">
            {workModes.map((mode) => {
              const active = selectedWorkMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setSelectedWorkMode(mode)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-white text-black font-bold shadow-xs'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  {mode}
                </button>
              );
            })}
          </div>
        </div>

        {/* Industry Pills + Count */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 max-w-full">
            <span className="inline-flex items-center gap-1 text-[11px] text-neutral-500 font-semibold mr-1 shrink-0">
              <SlidersHorizontal className="w-3 h-3" />
              Category:
            </span>
            {industries.map((ind) => {
              const active = selectedIndustry === ind;
              return (
                <button
                  key={ind}
                  type="button"
                  onClick={() => setSelectedIndustry(ind)}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap border transition-all cursor-pointer ${
                    active
                      ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300'
                      : 'bg-white/[0.03] border-white/10 text-neutral-400 hover:text-white hover:border-white/20'
                  }`}
                >
                  {ind === 'All' ? 'All Categories' : ind}
                </button>
              );
            })}
          </div>

          <span className="text-[11px] font-mono text-neutral-500 shrink-0">
            Showing{' '}
            <strong className="text-white">
              {filteredJobs.length === 0
                ? '0'
                : `${startIndex + 1}–${Math.min(startIndex + JOBS_PER_PAGE, filteredJobs.length)}`}
            </strong>{' '}
            of <strong className="text-emerald-300">{filteredJobs.length}</strong>{' '}
            {filteredJobs.length === 1 ? 'role' : 'roles'}
          </span>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* CELORIS CREATOR LOBBY — ECOSYSTEM DIRECTORY STRIP                     */}
      {/* ===================================================================== */}
      <CelorisLobbyStrip />

      {/* ===================================================================== */}
      {/* KINETIC EDITORIAL JOB BOARD (3D BOOK VIEW DEFAULT + 10/PAGE GRID)     */}
      {/* ===================================================================== */}
      <div ref={jobsSectionRef} className="scroll-mt-20 space-y-6">
        {/* Top Live Page Strip + Book / Grid Switcher */}
        {filteredJobs.length > 0 && (
          <div className="flex items-center justify-between gap-3 flex-wrap px-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/10 text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {viewMode === 'book'
                  ? `Brief Book · ${filteredJobs.length} Roles`
                  : `Grid View · Page ${safePage} / ${totalPages}`}
              </span>
              <span className="text-xs text-neutral-500 hidden sm:inline">
                {viewMode === 'book'
                  ? 'Click Turn Page or use ← / → keys to flip through every brief'
                  : `Top ${JOBS_PER_PAGE} per page · Click any brief to inspect & unlock`}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              {/* Book View vs Grid View Toggle */}
              <div className="inline-flex items-center p-1 rounded-full bg-[#0c1018] border border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    setViewMode('book');
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                    viewMode === 'book'
                      ? 'bg-[#d9ff00] text-black shadow-sm'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Book View</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundFx.playClick();
                    setViewMode('grid');
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                    viewMode === 'grid'
                      ? 'bg-emerald-400 text-black shadow-sm'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Grid (10/pg)</span>
                </button>
              </div>

              {viewMode === 'grid' && totalPages > 1 && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => goToPage(safePage - 1)}
                    className="p-1.5 rounded-full bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-neutral-300 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-[11px] font-mono font-bold text-neutral-300 px-2">
                    {safePage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => goToPage(safePage + 1)}
                    className="p-1.5 rounded-full bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-neutral-300 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                    aria-label="Next page"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

      {filteredJobs.length === 0 ? (
        <div className="p-14 text-center rounded-3xl bg-white/[0.02] border border-white/[0.08] space-y-3">
          <AlertCircle className="w-10 h-10 text-neutral-500 mx-auto" />
          <h3 className="text-base font-bold text-white">No matching roles found</h3>
          <p className="text-xs text-neutral-400 max-w-sm mx-auto">
            Try clearing your search or category filter, or switch between Public Jobs and Certified Roles.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedIndustry('All');
              setSelectedWorkMode('All');
              setUnlockedOnly(false);
            }}
            className="px-4 py-2 rounded-full bg-white text-black text-xs font-bold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === 'book' ? (
        <JobBriefBook
          jobs={filteredJobs}
          user={user}
          onSelectJob={onSelectJob}
          onLaunchExamForBadge={onLaunchExamForBadge}
        />
      ) : (
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${selectedTier}-${safePage}-${selectedIndustry}-${selectedWorkMode}-${unlockedOnly}-${searchQuery}`}
            initial={{ opacity: 0, x: pageDirection * 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: pageDirection * -24 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-5"
          >
            {paginatedJobs.map((job, idx) => {
              const globalNum = String(startIndex + idx + 1).padStart(2, '0');
              const matchScore = calculateMatchScore(job);
              const isApplied = user.appliedJobIds.includes(job.id);
              const userHasLevel = user.level >= job.minLevelRequired;
              const missingBadges = job.requiredBadges.filter(
                (b) => !user.verifiedBadges.some((ub) => ub.badgeTitle.toLowerCase() === b.toLowerCase())
              );
              const isUnlocked = job.tier === 'public' || (userHasLevel && missingBadges.length === 0);
              const showSeparateWorkMode =
                job.workMode &&
                job.location &&
                job.workMode.toLowerCase() !== job.location.toLowerCase();
              const { Icon: RoleIcon, tone: roleTone, tag: roleTag } = getRoleVisual(job);
              const isLeadBrief = safePage === 1 && idx === 0;

              return (
                <React.Fragment key={job.id}>
                <motion.article
                  initial={{ opacity: 0, y: 18, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    duration: 0.32,
                    delay: idx * 0.045,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={{ y: -5, transition: { type: 'spring', stiffness: 360, damping: 24 } }}
                  whileTap={{ scale: 0.992 }}
                  onMouseMove={handleCardMouseMove}
                  onClick={() => {
                    soundFx.playClick();
                    onSelectJob(job);
                  }}
                  className={`group relative rounded-3xl p-6 border transition-colors duration-300 cursor-pointer flex flex-col justify-between gap-5 overflow-hidden ${
                    isLeadBrief ? 'lg:col-span-2 bg-gradient-to-br from-[#0c1411] via-[#0b0f17] to-[#0a0c12] border-emerald-400/40 hover:border-[#d9ff00]/60 shadow-[0_22px_60px_rgba(0,0,0,0.6)]' :
                    job.tier === 'certified'
                      ? isUnlocked
                        ? 'bg-[#0b0e14]/95 border-emerald-500/30 hover:border-emerald-400/70 shadow-[0_14px_40px_rgba(0,0,0,0.45)]'
                        : 'bg-[#0a0c11]/90 border-white/[0.09] hover:border-white/25 shadow-[0_14px_40px_rgba(0,0,0,0.45)]'
                      : 'bg-[#0b0e14]/95 border-white/[0.09] hover:border-emerald-400/50 shadow-[0_14px_40px_rgba(0,0,0,0.45)]'
                  }`}
                >
                  {/* Mouse-tracking studio radial spotlight glow (60fps CSS vars) */}
                  <div
                    className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{
                      background:
                        'radial-gradient(360px circle at var(--mx, 50%) var(--my, 50%), rgba(16,185,129,0.12), transparent 65%)',
                    }}
                  />

                  {/* Subtle Top Hover Highlight Line */}
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                  <div className="relative z-10 space-y-4">
                    {/* Top Meta Row: Index + Category Icon Tile + Company + Match */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-300 ${roleTone}`}>
                          <RoleIcon className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[10px] font-mono font-black text-neutral-500">
                              #{globalNum}
                            </span>
                            <span className="text-xs font-semibold text-neutral-300 truncate">
                              {job.company}
                            </span>
                            {isLeadBrief ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#d9ff00] text-black text-[9.5px] font-black uppercase tracking-wider shrink-0">
                                <Zap className="w-2.5 h-2.5 fill-current" />
                                Top Spotlight Brief
                              </span>
                            ) : job.featured ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#d9ff00]/15 text-[#d9ff00] border border-[#d9ff00]/30 text-[9.5px] font-black uppercase tracking-wider shrink-0">
                                <Zap className="w-2.5 h-2.5 fill-current" />
                                Featured
                              </span>
                            ) : null}
                          </div>
                          <div className="flex items-center gap-2 text-[11px] text-neutral-500 mt-0.5">
                            <span className="font-mono text-[10px] text-neutral-400 uppercase tracking-wider">{roleTag}</span>
                            <span>•</span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {job.postedAgo}
                            </span>
                          </div>
                        </div>
                      </div>

                      {isUnlocked && job.tier === 'certified' ? (
                        <div className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[10.5px] font-bold shrink-0">
                          Ready to Apply
                        </div>
                      ) : matchScore !== null ? (
                        <div className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[10.5px] font-bold shrink-0">
                          {matchScore}% Skill Match
                        </div>
                      ) : (
                        <div className="px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/10 text-neutral-300 text-[10.5px] font-semibold shrink-0">
                          {job.postedAgo?.includes('hour') || job.postedAgo?.includes('minute') || job.postedAgo === 'Just now'
                            ? 'New Brief'
                            : 'Verified Role'}
                        </div>
                      )}
                    </div>

                    {/* Role Title & Concise Excerpt */}
                    <div className="space-y-1.5">
                      <h3 className={`${isLeadBrief ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'} font-extrabold text-white leading-snug group-hover:text-emerald-300 transition-colors`}>
                        {job.title}
                      </h3>
                      {job.description && (
                        <p className="text-xs sm:text-[13px] text-neutral-400 leading-relaxed line-clamp-2 max-w-3xl">
                          {job.description}
                        </p>
                      )}
                    </div>

                    {/* Compensation & Location Strip */}
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="px-3 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 font-bold font-mono text-[11.5px]">
                        {job.salaryRange}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/[0.04] border border-white/10 text-neutral-300 text-[11px] font-medium">
                        <MapPin className="w-3 h-3 text-neutral-400" />
                        {job.location}
                      </span>
                      {showSeparateWorkMode && (
                        <span className="px-2.5 py-1 rounded-xl bg-white/[0.04] border border-white/10 text-neutral-300 text-[11px] font-medium">
                          {job.workMode}
                        </span>
                      )}
                    </div>

                    {/* Clean Skill Pills (Max 3 + counter) */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      {job.requiredSkills.slice(0, isLeadBrief ? 5 : 3).map((skill) => (
                        <span
                          key={skill}
                          className="px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.07] text-neutral-300 text-[11px] font-medium group-hover:border-white/15 transition-colors"
                        >
                          {skill}
                        </span>
                      ))}
                      {job.requiredSkills.length > (isLeadBrief ? 5 : 3) && (
                        <span className="px-2 py-1 text-[11px] text-neutral-500 font-medium">
                          +{job.requiredSkills.length - (isLeadBrief ? 5 : 3)} more
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Footer: Verification Badge + Action CTA */}
                  <div className="relative z-10 pt-4 border-t border-white/[0.07] flex items-center justify-between gap-3">
                    {job.tier === 'certified' ? (
                      isUnlocked ? (
                        <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-semibold min-w-0">
                          <ShieldCheck className="w-4 h-4 shrink-0" />
                          <span className="truncate">Verified Unlocked</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-xs text-amber-300/90 font-medium min-w-0">
                          <Lock className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">
                            Exam: {job.requiredBadges[0] || `Level ${job.minLevelRequired}`}
                          </span>
                        </div>
                      )
                    ) : (
                      <span className="text-[11px] text-neutral-400 font-medium">
                        Open Public Role
                      </span>
                    )}

                    <div className="shrink-0 flex items-center gap-2">
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(
                          `💼 Verified Remote Role on Celoris:\n*${job.title}* (${job.salaryRange} · ${job.location})\n\nPass a quick skill check & get an instant Interview Code:\n👉 https://celorisdesigns.com/job-center`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        title="Share this role on WhatsApp"
                        className="p-2 rounded-full bg-white/[0.06] hover:bg-emerald-500/20 border border-white/10 hover:border-emerald-400/40 text-neutral-300 hover:text-emerald-300 transition-colors"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                      </a>
                      {isApplied ? (
                        <span className="px-3.5 py-2 rounded-full bg-emerald-500/15 text-emerald-300 text-xs font-bold inline-flex items-center gap-1.5 border border-emerald-500/30">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Applied
                        </span>
                      ) : job.tier === 'certified' && !isUnlocked ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (missingBadges.length > 0) {
                              onLaunchExamForBadge(missingBadges[0]);
                            }
                          }}
                          className="px-4 py-2 rounded-full bg-[#d9ff00] hover:bg-[#c8eb00] text-black text-xs font-black transition-all inline-flex items-center gap-1.5 shadow-[0_0_20px_rgba(217,255,0,0.2)] cursor-pointer"
                        >
                          <Award className="w-3.5 h-3.5" />
                          <span>Unlock Exam</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="px-4 py-2 rounded-full bg-white hover:bg-[#d9ff00] text-black font-black text-xs transition-all inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <span>Apply Now</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </motion.article>
                {idx === 4 && <JobFeedEditorialSpotlight variant={spotlightVariant} />}
                </React.Fragment>
              );
            })}
          </motion.div>
        </AnimatePresence>
      )}

      {/* ===================================================================== */}
      {/* KINETIC ANIMATED PAGINATION DOCK (GRID VIEW — 10 ROLES PER PAGE)      */}
      {/* ===================================================================== */}
      {viewMode === 'grid' && totalPages > 1 && (
        <div className="pt-2">
          <div className="rounded-3xl border border-white/[0.09] bg-[#0a0d14]/95 backdrop-blur-xl p-4 sm:p-5 space-y-3.5 shadow-[0_18px_50px_rgba(0,0,0,0.5)]">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              {/* Range Counter */}
              <div className="text-xs font-mono text-neutral-400">
                Showing{' '}
                <span className="text-white font-bold">
                  {startIndex + 1}–{Math.min(startIndex + JOBS_PER_PAGE, filteredJobs.length)}
                </span>{' '}
                of <span className="text-emerald-300 font-bold">{filteredJobs.length}</span> roles
              </div>

              {/* Animated Page Pills */}
              <div className="flex items-center gap-1.5 flex-wrap justify-center">
                <motion.button
                  whileTap={{ scale: 0.94 }}
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => goToPage(safePage - 1)}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-bold text-neutral-200 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Prev</span>
                </motion.button>

                <div className="flex items-center gap-1 px-1">
                  {pageNumbers.map((item, i) =>
                    item === 'ellipsis' ? (
                      <span key={`e-${i}`} className="px-2 text-xs font-mono text-neutral-500">
                        …
                      </span>
                    ) : (
                      <button
                        key={item}
                        type="button"
                        onClick={() => goToPage(item)}
                        className={`relative w-9 h-9 rounded-full text-xs font-mono font-bold transition-colors cursor-pointer ${
                          safePage === item
                            ? 'text-black'
                            : 'text-neutral-300 hover:text-white hover:bg-white/[0.07]'
                        }`}
                      >
                        {safePage === item && (
                          <motion.span
                            layoutId="job-page-active"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-full bg-[#d9ff00] shadow-[0_0_20px_rgba(217,255,0,0.35)]"
                          />
                        )}
                        <span className="relative z-10">{item}</span>
                      </button>
                    )
                  )}
                </div>

                <motion.button
                  whileTap={{ scale: 0.94 }}
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => goToPage(safePage + 1)}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 text-xs font-bold text-emerald-300 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </motion.button>
              </div>
            </div>

            {/* Animated Progress Track */}
            <div className="h-1 w-full rounded-full bg-white/[0.06] overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-[#d9ff00]"
                animate={{ width: `${(safePage / totalPages) * 100}%` }}
                transition={{ type: 'spring', stiffness: 260, damping: 28 }}
              />
            </div>
          </div>
        </div>
      )}
      </div>

      {/* ===================================================================== */}
      {/* CELORIS ECOSYSTEM FOOTER DIRECTORY                                    */}
      {/* ===================================================================== */}
      <CelorisEcosystemFooter />
    </div>
  );
};
