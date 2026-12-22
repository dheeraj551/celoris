'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Briefcase,
  GraduationCap,
  Trophy,
  Sparkles,
  MapPin,
  Gift,
  Pause,
  Play,
  SkipForward,
  RefreshCw,
  ArrowUpRight,
} from 'lucide-react'

interface LiveJob {
  id: string
  title: string
  location: string
  budget: string
  workMode: string
  skills: string[]
  description: string
}

interface LiveInquiry {
  id: string
  studentName: string
  course: string
  mode: string
  location: string
  budget: string
  requirement: string
  appliedCount: number
  maxApplicants: number
}

interface LivePromptDrop {
  id: string
  title: string
  category: string
  modelTag: string
  previewImage: string
  videoUrl?: string | null
  shortSummary: string
}

interface LiveMonitorPayload {
  updatedAt: string
  stats: {
    openJobs: number
    openInquiries: number
    totalApplications: number
  }
  jobs: LiveJob[]
  inquiries: LiveInquiry[]
  promptDrops: LivePromptDrop[]
  ambientVideos?: string[]
}

type Slide =
  | { kind: 'job'; item: LiveJob }
  | { kind: 'inquiry'; item: LiveInquiry }
  | { kind: 'contest' }
  | { kind: 'prompt'; item: LivePromptDrop }

const SLIDE_DURATION_MS = 8500
const FALLBACK_AMBIENT_VIDEOS = [
  '/api/social/media/promptbox_clip21.mp4',
  '/api/social/media/promptbox_clip20.mp4',
  '/api/social/media/promptbox_clip22.mp4',
]

function getNextSundayCountdown(now: Date) {
  const target = new Date(now)
  const day = target.getDay()
  const daysUntilSunday = day === 0 ? (target.getHours() >= 21 ? 7 : 0) : 7 - day
  target.setDate(target.getDate() + daysUntilSunday)
  target.setHours(21, 0, 0, 0)
  const diff = Math.max(0, target.getTime() - now.getTime())
  return {
    days: String(Math.floor(diff / (1000 * 60 * 60 * 24))).padStart(2, '0'),
    hours: String(Math.floor((diff / (1000 * 60 * 60)) % 24)).padStart(2, '0'),
    mins: String(Math.floor((diff / (1000 * 60)) % 60)).padStart(2, '0'),
    secs: String(Math.floor((diff / 1000) % 60)).padStart(2, '0'),
  }
}

export function LiveMonitorClient() {
  const [data, setData] = useState<LiveMonitorPayload | null>(null)
  const [slideIndex, setSlideIndex] = useState(0)
  const [bgVideoIdx, setBgVideoIdx] = useState(0)
  const [paused, setPaused] = useState(false)
  const [progress, setProgress] = useState(0)
  const [now, setNow] = useState<Date>(() => new Date())

  const fetchFeed = useCallback(async () => {
    try {
      const res = await fetch('/api/live-monitor', { cache: 'no-store' })
      if (!res.ok) return
      const json: LiveMonitorPayload = await res.json()
      setData(json)
    } catch (err) {
      console.error('Live monitor refresh failed:', err)
    }
  }, [])

  useEffect(() => {
    fetchFeed()
    const interval = setInterval(fetchFeed, 45000)
    return () => clearInterval(interval)
  }, [fetchFeed])

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const ambientVideos = useMemo(() => {
    return data?.ambientVideos && data.ambientVideos.length > 0
      ? data.ambientVideos
      : FALLBACK_AMBIENT_VIDEOS
  }, [data])

  const slides = useMemo<Slide[]>(() => {
    if (!data) return [{ kind: 'contest' }]
    const list: Slide[] = []
    const maxLoops = Math.max(data.jobs.length, data.inquiries.length, 4)
    let promptPtr = 0
    for (let i = 0; i < Math.min(maxLoops, 10); i++) {
      if (data.jobs[i]) list.push({ kind: 'job', item: data.jobs[i] })
      if (data.inquiries[i]) list.push({ kind: 'inquiry', item: data.inquiries[i] })
      if (i % 2 === 0 && data.promptDrops[promptPtr]) {
        list.push({ kind: 'prompt', item: data.promptDrops[promptPtr] })
        promptPtr += 1
      }
      if (i % 3 === 1) {
        list.push({ kind: 'contest' })
      }
    }
    return list.length > 0 ? list : [{ kind: 'contest' }]
  }, [data])

  useEffect(() => {
    if (paused) return
    const tickMs = 80
    let elapsed = 0
    setProgress(0)
    const id = setInterval(() => {
      elapsed += tickMs
      if (elapsed >= SLIDE_DURATION_MS) {
        setSlideIndex((prev) => (prev + 1) % slides.length)
        elapsed = 0
        setProgress(0)
      } else {
        setProgress((elapsed / SLIDE_DURATION_MS) * 100)
      }
    }, tickMs)
    return () => clearInterval(id)
  }, [paused, slides.length, slideIndex])

  const activeSlide = slides[slideIndex % slides.length]
  const countdown = getNextSundayCountdown(now)
  const istTime = now.toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })

  const tickerText = useMemo(() => {
    if (!data) return 'CELORIS LIVE STUDIO · VERIFIED REMOTE ROLES · 0% COMMISSION TEACHING · SUNDAY 5,000 CR CONTEST'
    const parts: string[] = [
      `${data.stats.openJobs} VERIFIED REMOTE ROLES LIVE`,
      `${data.stats.openInquiries} OPEN STUDENT INQUIRIES · 0% COMMISSION`,
      `SUNDAY REEL CONTEST · 5,000 CR PRIZE POOL`,
      ...data.jobs.slice(0, 6).map((j) => `${j.title.toUpperCase()} (${j.budget})`),
      ...data.inquiries.slice(0, 5).map((s) => `${s.course.toUpperCase()} · ${s.location} (${s.appliedCount}/3)`),
    ]
    return parts.join('   ◆   ')
  }, [data])

  const activePromptVideo =
    activeSlide?.kind === 'prompt' && activeSlide.item.videoUrl ? activeSlide.item.videoUrl : null
  const activePromptImage =
    activeSlide?.kind === 'prompt' && !activeSlide.item.videoUrl ? activeSlide.item.previewImage : null

  return (
    <div className="fixed inset-0 z-[9999] bg-[#020305] flex items-center justify-center overflow-hidden select-none">
      <style>{`
        @keyframes celorisBroadcastMarquee {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
        .celoris-broadcast-marquee {
          display: inline-flex;
          white-space: nowrap;
          animation: celorisBroadcastMarquee 38s linear infinite;
        }
      `}</style>

      {/* Pure 9:16 Cinematic Canvas (1080x1920 native in OBS Browser Source) */}
      <div className="relative h-full aspect-[9/16] max-w-full bg-[#050608] text-white flex flex-col overflow-hidden shadow-[0_0_120px_rgba(0,0,0,0.9)] group">
        {/* LIVING CINEMATIC VIDEO / ARTWORK BACKGROUND (Matches Celoris Homepage Living Canvas) */}
        <div className="absolute inset-0 z-0 overflow-hidden bg-[#050608]">
          {activePromptImage ? (
            <motion.img
              key={activePromptImage}
              src={activePromptImage}
              alt="Celoris Studio Showcase"
              initial={{ opacity: 0, scale: 1.08 }}
              animate={{ opacity: 0.72, scale: 1.0 }}
              transition={{ duration: 1.4, ease: 'easeOut' }}
              className="w-full h-full object-cover object-top"
            />
          ) : (
            <video
              key={activePromptVideo || ambientVideos[bgVideoIdx % ambientVideos.length]}
              src={activePromptVideo || ambientVideos[bgVideoIdx % ambientVideos.length]}
              autoPlay
              muted
              playsInline
              loop={Boolean(activePromptVideo)}
              onEnded={() => setBgVideoIdx((i) => (i + 1) % ambientVideos.length)}
              className={`w-full h-full object-cover transition-all duration-1000 ${
                activePromptVideo ? 'opacity-80 scale-100' : 'opacity-40 scale-105 blur-[2px]'
              }`}
            />
          )}

          {/* Editorial Film Vignette & Atmospheric Depth (No flat black boxes!) */}
          <div
            className="absolute inset-0"
            style={{
              background: activePromptVideo || activePromptImage
                ? 'linear-gradient(180deg, rgba(5,6,8,0.82) 0%, rgba(5,6,8,0.18) 38%, rgba(5,6,8,0.35) 62%, rgba(5,6,8,0.96) 92%)'
                : 'linear-gradient(180deg, rgba(5,6,8,0.88) 0%, rgba(5,6,8,0.52) 45%, rgba(5,6,8,0.94) 92%)',
            }}
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 20% 20%, rgba(16,185,129,0.18) 0%, transparent 50%), radial-gradient(circle at 85% 75%, rgba(250,204,21,0.12) 0%, transparent 45%)',
            }}
          />
        </div>

        {/* Hover-only operator controls (invisible in OBS) */}
        <div className="absolute top-3 right-3 z-40 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-black/75 backdrop-blur-xl px-2 py-1 rounded-full border border-white/15">
          <button
            onClick={() => setPaused((p) => !p)}
            className="p-1.5 rounded-full hover:bg-white/10 text-white"
            title={paused ? 'Resume' : 'Pause'}
          >
            {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={() => setSlideIndex((prev) => (prev + 1) % slides.length)}
            className="p-1.5 rounded-full hover:bg-white/10 text-white"
            title="Next slide"
          >
            <SkipForward className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={fetchFeed}
            className="p-1.5 rounded-full hover:bg-white/10 text-emerald-400"
            title="Refresh live data"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* TOP BAR (Below IG/YT top safe margin) */}
        <header className="relative z-10 pt-[7.5%] px-[6%] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/celoris-logo.png"
              alt="Celoris Designs LLP"
              className="h-8 w-auto object-contain drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]"
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-xl border border-white/15 text-[10px] font-bold tracking-[0.16em] uppercase text-white">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#10b981] animate-pulse" />
              ON AIR
            </div>
            <div className="font-mono text-[10px] font-semibold text-white/80 bg-black/45 backdrop-blur-xl border border-white/10 px-2.5 py-1 rounded-full">
              {istTime} IST
            </div>
          </div>
        </header>

        {/* SUBTLE ECOSYSTEM TELEMETRY LINE (Hairline editorial bar, not clunky stat boxes) */}
        <div className="relative z-10 px-[6%] mt-3.5">
          <div className="flex items-center justify-between text-[10px] font-semibold tracking-[0.12em] uppercase text-white/75 border-y border-white/10 py-2 backdrop-blur-sm">
            <span>
              <strong className="text-[#FACC15] font-black">{data?.stats.openJobs ?? '—'}</strong> Verified Roles
            </span>
            <span className="text-white/25">/</span>
            <span>
              <strong className="text-emerald-400 font-black">{data?.stats.openInquiries ?? '—'}</strong> Student Leads
            </span>
            <span className="text-white/25">/</span>
            <span>
              <strong className="text-white font-black">0%</strong> Commission
            </span>
          </div>
        </div>

        {/* MAIN CINEMATIC STAGE */}
        <main className="relative z-10 flex-1 px-[6%] flex flex-col justify-center min-h-0">
          <AnimatePresence mode="wait">
            {/* SCENE 1: VERIFIED REMOTE ROLE */}
            {activeSlide?.kind === 'job' && (
              <motion.section
                key={`job-${activeSlide.item.id}`}
                initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -18, filter: 'blur(6px)' }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="relative rounded-[28px] bg-[#070B10]/65 backdrop-blur-2xl border border-white/15 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.65)] overflow-hidden"
              >
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-white/10">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-400 via-[#FACC15] to-emerald-400"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-300">
                    <Briefcase className="w-3.5 h-3.5" />
                    Celoris Job Center
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-white/80 bg-white/10 px-2.5 py-0.5 rounded-full">
                    <MapPin className="w-3 h-3 text-[#FACC15]" />
                    {activeSlide.item.location}
                  </span>
                </div>

                <h2 className="text-[26px] font-extrabold text-white leading-[1.15] tracking-tight mb-4">
                  {activeSlide.item.title}
                </h2>

                <div className="flex items-baseline justify-between border-y border-white/10 py-3.5 mb-4">
                  <div>
                    <div className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-white/50">
                      Verified Budget
                    </div>
                    <div className="text-2xl font-black text-[#FACC15] tracking-tight mt-0.5">
                      {activeSlide.item.budget}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-white/50">
                      Format
                    </div>
                    <div className="text-xs font-bold text-emerald-300 mt-1">
                      100% {activeSlide.item.workMode}
                    </div>
                  </div>
                </div>

                {activeSlide.item.description && (
                  <p className="text-[12.5px] text-white/75 leading-relaxed line-clamp-3 mb-4">
                    {activeSlide.item.description}
                  </p>
                )}

                {activeSlide.item.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {activeSlide.item.skills.map((sk) => (
                      <span
                        key={sk}
                        className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/10 text-white/85"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className="text-white/55">Pass Skill Exam → Direct Interview</span>
                  <span className="inline-flex items-center gap-1 text-[#FACC15]">
                    celorisdesigns.com/job-center <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </motion.section>
            )}

            {/* SCENE 2: LIVE STUDENT INQUIRY (0/3 CAP) */}
            {activeSlide?.kind === 'inquiry' && (
              <motion.section
                key={`inq-${activeSlide.item.id}`}
                initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -18, filter: 'blur(6px)' }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="relative rounded-[28px] bg-[#070B10]/65 backdrop-blur-2xl border border-white/15 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.65)] overflow-hidden"
              >
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-white/10">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-400 via-[#FACC15] to-emerald-400"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-300">
                    <GraduationCap className="w-4 h-4" />
                    Teach &amp; Earn · Live Inquiry
                  </span>
                  <span
                    className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                      activeSlide.item.appliedCount >= 2
                        ? 'bg-[#FACC15] text-[#050608]'
                        : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                    }`}
                  >
                    {activeSlide.item.appliedCount >= 2
                      ? '1 Spot Left'
                      : `${3 - activeSlide.item.appliedCount} of 3 Spots Open`}
                  </span>
                </div>

                <h2 className="text-[26px] font-extrabold text-white leading-[1.15] tracking-tight">
                  {activeSlide.item.course}
                </h2>
                <p className="text-xs text-white/65 font-medium mt-1.5 mb-4">
                  Learner: <span className="text-white font-semibold">{activeSlide.item.studentName}</span> ·{' '}
                  {activeSlide.item.mode} · {activeSlide.item.location}
                </p>

                <div className="flex items-center justify-between border-y border-white/10 py-3.5 mb-4">
                  <div>
                    <div className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-white/50">
                      Monthly Budget
                    </div>
                    <div className="text-2xl font-black text-[#FACC15] mt-0.5">
                      {activeSlide.item.budget}
                    </div>
                  </div>
                  <div className="w-32">
                    <div className="flex items-center justify-between text-[10px] font-bold text-white/70 mb-1.5">
                      <span>Trainer Slots</span>
                      <span className="text-white">{activeSlide.item.appliedCount}/3</span>
                    </div>
                    <div className="flex gap-1.5">
                      {[0, 1, 2].map((slot) => (
                        <span
                          key={slot}
                          className={`h-1.5 flex-1 rounded-full ${
                            slot < activeSlide.item.appliedCount
                              ? activeSlide.item.appliedCount === 2
                                ? 'bg-[#FACC15]'
                                : 'bg-emerald-400'
                              : 'bg-white/15'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <p className="text-[13px] text-white/80 leading-relaxed italic mb-5">
                  “{activeSlide.item.requirement}”
                </p>

                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className="text-white/55">Apply Free · Keep 100% of Fees</span>
                  <span className="inline-flex items-center gap-1 text-emerald-400">
                    celorisdesigns.com/teach <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </motion.section>
            )}

            {/* SCENE 3: SUNDAY CREATIVE REEL CONTEST */}
            {activeSlide?.kind === 'contest' && (
              <motion.section
                key="contest"
                initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -18, filter: 'blur(6px)' }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="relative rounded-[28px] bg-[#070B10]/65 backdrop-blur-2xl border border-white/15 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.65)] text-center overflow-hidden"
              >
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-white/10">
                  <div
                    className="h-full bg-gradient-to-r from-[#FACC15] to-emerald-400"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#FACC15] mb-3">
                  <Trophy className="w-3.5 h-3.5" />
                  Sunday Creative Reel Contest
                </div>

                <div className="text-5xl font-black tracking-tight text-white">
                  5,000 <span className="text-[#FACC15]">Cr</span>
                </div>
                <p className="text-xs text-white/70 mt-1.5 mb-5">
                  Weekly Prize Pool · Top 3 Creators Win Every Sunday
                </p>

                <div className="flex items-center justify-center gap-6 border-y border-white/10 py-3.5 mb-5 text-xs">
                  <div>
                    <div className="text-[9.5px] uppercase tracking-widest text-[#FACC15] font-bold">1st</div>
                    <div className="text-base font-black text-white mt-0.5">3,000 Cr</div>
                  </div>
                  <div className="h-7 w-px bg-white/10" />
                  <div>
                    <div className="text-[9.5px] uppercase tracking-widest text-white/50 font-bold">2nd</div>
                    <div className="text-base font-black text-white mt-0.5">1,250 Cr</div>
                  </div>
                  <div className="h-7 w-px bg-white/10" />
                  <div>
                    <div className="text-[9.5px] uppercase tracking-widest text-white/50 font-bold">3rd</div>
                    <div className="text-base font-black text-white mt-0.5">750 Cr</div>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2 font-mono mb-5">
                  {[
                    { v: countdown.days, l: 'DAYS' },
                    { v: countdown.hours, l: 'HRS' },
                    { v: countdown.mins, l: 'MIN' },
                    { v: countdown.secs, l: 'SEC' },
                  ].map((u) => (
                    <div key={u.l} className="bg-black/45 border border-white/10 rounded-xl py-2.5">
                      <div className="text-xl font-black text-white leading-none">{u.v}</div>
                      <div className="text-[9px] text-emerald-400 font-bold tracking-widest mt-1">{u.l}</div>
                    </div>
                  ))}
                </div>

                <div className="text-[11px] font-bold text-emerald-400">
                  celorisdesigns.com/community/contests
                </div>
              </motion.section>
            )}

            {/* SCENE 4: FULL-BLEED CINEMATIC PROMPT BOX SHOWCASE */}
            {activeSlide?.kind === 'prompt' && (
              <motion.section
                key={`prompt-${activeSlide.item.id}`}
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="mt-auto mb-3 rounded-[26px] bg-[#070B10]/70 backdrop-blur-2xl border border-white/15 p-5 shadow-[0_24px_80px_rgba(0,0,0,0.7)] relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-white/10">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-400 to-[#FACC15]"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="flex items-center justify-between mb-2">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-300">
                    <Sparkles className="w-3.5 h-3.5" />
                    Prompt Box · Free Copy-Paste
                  </span>
                  <span className="text-[10px] font-bold text-[#FACC15]">{activeSlide.item.modelTag}</span>
                </div>
                <h2 className="text-xl font-extrabold text-white leading-snug mb-1.5">
                  {activeSlide.item.title}
                </h2>
                <p className="text-xs text-white/75 line-clamp-2 leading-relaxed mb-3">
                  {activeSlide.item.shortSummary}
                </p>
                <div className="text-[11px] font-bold text-emerald-400 flex items-center justify-between">
                  <span className="text-white/55">Full Prompt Available Free</span>
                  <span>celorisdesigns.com/prompt-box</span>
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </main>

        {/* FOLLOW BONUS PILL + MINIMALIST TICKER (Safely above IG/YT bottom chat!) */}
        <footer className="relative z-10 px-[6%] pb-[15.5%] flex flex-col gap-2.5">
          <div className="rounded-2xl bg-black/60 backdrop-blur-2xl border border-[#FACC15]/40 px-4 py-3 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#FACC15] text-[#050608] flex items-center justify-center shrink-0">
              <Gift className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-[9.5px] font-black uppercase tracking-[0.18em] text-[#FACC15]">
                Follower Bonus
              </div>
              <div className="text-xs font-bold text-white leading-snug">
                Follow &amp; Comment <span className="text-[#FACC15]">&quot;START&quot;</span> for{' '}
                <span className="text-emerald-400">100 Free Celoris Credits</span>
              </div>
            </div>
          </div>

          <div className="rounded-full bg-black/55 backdrop-blur-xl border border-white/10 py-1.5 px-3 overflow-hidden flex items-center gap-2.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0 animate-pulse" />
            <div className="overflow-hidden flex-1">
              <div className="celoris-broadcast-marquee text-[10.5px] font-semibold tracking-wider text-white/85">
                <span className="pr-10">{tickerText}</span>
                <span className="pr-10">{tickerText}</span>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}
