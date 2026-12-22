'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import {
  Briefcase,
  GraduationCap,
  Trophy,
  Sparkles,
  MapPin,
  Users,
  Gift,
  Radio,
  Pause,
  Play,
  SkipForward,
  RefreshCw,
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
}

type Slide =
  | { kind: 'job'; item: LiveJob }
  | { kind: 'inquiry'; item: LiveInquiry }
  | { kind: 'contest' }
  | { kind: 'prompt'; item: LivePromptDrop }

const SLIDE_DURATION_MS = 8000

function getNextSundayCountdown(now: Date) {
  const target = new Date(now)
  const day = target.getDay() // 0 = Sun
  const daysUntilSunday = day === 0 ? (target.getHours() >= 21 ? 7 : 0) : 7 - day
  target.setDate(target.getDate() + daysUntilSunday)
  target.setHours(21, 0, 0, 0)
  const diff = Math.max(0, target.getTime() - now.getTime())
  const d = Math.floor(diff / (1000 * 60 * 60 * 24))
  const h = Math.floor((diff / (1000 * 60 * 60)) % 24)
  const m = Math.floor((diff / (1000 * 60)) % 60)
  const s = Math.floor((diff / 1000) % 60)
  return {
    days: String(d).padStart(2, '0'),
    hours: String(h).padStart(2, '0'),
    mins: String(m).padStart(2, '0'),
    secs: String(s).padStart(2, '0'),
  }
}

export function LiveMonitorClient() {
  const [data, setData] = useState<LiveMonitorPayload | null>(null)
  const [slideIndex, setSlideIndex] = useState(0)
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

  // Initial load + 45s auto-refresh for live Supabase updates on air
  useEffect(() => {
    fetchFeed()
    const interval = setInterval(fetchFeed, 45000)
    return () => clearInterval(interval)
  }, [fetchFeed])

  // 1s live IST clock + contest countdown
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  // Build interleaved broadcast playlist: Job -> Inquiry -> Job -> Prompt -> Inquiry -> Contest -> ...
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

  // Auto-advance every 8 seconds with smooth progress bar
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
    second: '2-digit',
    hour12: true,
  })

  // Bottom ticker items
  const tickerText = useMemo(() => {
    if (!data) return 'CELORIS LIVE MONITOR · VERIFIED REMOTE JOBS · 0% COMMISSION TEACHING · SUNDAY 5,000 CR CONTEST'
    const parts: string[] = [
      `⚡ ${data.stats.openJobs} VERIFIED REMOTE ROLES LIVE`,
      `📚 ${data.stats.openInquiries} OPEN STUDENT INQUIRIES (0% COMMISSION)`,
      `🏆 SUNDAY REEL CONTEST: 5,000 CR PRIZE POOL`,
      ...data.jobs.slice(0, 6).map((j) => `💼 ${j.title.toUpperCase()} (${j.budget})`),
      ...data.inquiries.slice(0, 5).map((s) => `🎓 ${s.course.toUpperCase()} · ${s.location} (${s.appliedCount}/3 TRAINERS)`),
    ]
    return parts.join('   •   ')
  }, [data])

  return (
    <div className="fixed inset-0 z-[9999] bg-black flex items-center justify-center overflow-hidden select-none">
      <style>{`
        @keyframes celorisMarquee {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
        .celoris-marquee {
          display: inline-flex;
          white-space: nowrap;
          animation: celorisMarquee 36s linear infinite;
        }
      `}</style>

      {/* Pure 9:16 Broadcast Canvas (1080x1920 native in OBS Browser Source) */}
      <div className="relative h-full aspect-[9/16] max-w-full bg-[#05070A] text-white flex flex-col overflow-hidden shadow-2xl border-x border-white/5 group">
        {/* Subtle studio radial aura + broadcast grid */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 18%, rgba(16,185,129,0.16) 0%, rgba(5,7,10,0) 55%), radial-gradient(circle at 80% 72%, rgba(250,204,21,0.09) 0%, rgba(5,7,10,0) 45%)',
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />

        {/* Hover-only operator controls (invisible in OBS) */}
        <div className="absolute top-3 right-3 z-30 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity bg-black/75 backdrop-blur-md px-2 py-1 rounded-full border border-white/10">
          <button
            onClick={() => setPaused((p) => !p)}
            className="p-1.5 rounded-full hover:bg-white/10 text-white"
            title={paused ? 'Resume rotation' : 'Pause rotation'}
          >
            {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={() => setSlideIndex((prev) => (prev + 1) % slides.length)}
            className="p-1.5 rounded-full hover:bg-white/10 text-white"
            title="Next card"
          >
            <SkipForward className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={fetchFeed}
            className="p-1.5 rounded-full hover:bg-white/10 text-emerald-400"
            title="Refresh live Supabase data"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* TOP SAFE MARGIN (~6% for IG/YT live header overlay) */}
        <div className="relative z-10 pt-[7%] px-[5.5%] flex flex-col gap-3">
          {/* Masthead */}
          <div className="flex items-center justify-between">
            <img
              src="/celoris-logo.png"
              alt="Celoris Designs LLP"
              className="h-8 sm:h-9 w-auto object-contain"
            />
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-500/20 border border-rose-500/50 text-rose-300 text-[11px] font-black tracking-widest uppercase">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                LIVE
              </span>
              <span className="font-mono text-[11px] font-bold text-slate-300 bg-white/5 border border-white/10 px-2.5 py-1 rounded-full">
                {istTime}
              </span>
            </div>
          </div>

          {/* Live Ecosystem Metrics Strip */}
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-[#0B1118]/90 border border-white/10 rounded-xl py-2 px-2.5 text-center">
              <div className="text-lg font-black text-[#FACC15] leading-none">
                {data?.stats.openJobs ?? '—'}
              </div>
              <div className="text-[9px] font-bold uppercase tracking-wider text-slate-400 mt-1">
                Verified Jobs
              </div>
            </div>
            <div className="bg-[#0B1118]/90 border border-white/10 rounded-xl py-2 px-2.5 text-center">
              <div className="text-lg font-black text-emerald-400 leading-none">
                {data?.stats.openInquiries ?? '—'}
              </div>
              <div className="text-[9px] font-bold uppercase tracking-wider text-slate-400 mt-1">
                Student Leads
              </div>
            </div>
            <div className="bg-[#0B1118]/90 border border-white/10 rounded-xl py-2 px-2.5 text-center">
              <div className="text-lg font-black text-white leading-none">0%</div>
              <div className="text-[9px] font-bold uppercase tracking-wider text-slate-400 mt-1">
                Commission
              </div>
            </div>
          </div>
        </div>

        {/* MAIN STAGE (Center Spotlight Card — unobstructed on IG & YT Vertical Live) */}
        <div className="relative z-10 flex-1 px-[5.5%] py-4 flex flex-col justify-center min-h-0">
          <div className="relative w-full bg-[#0B1118]/95 border border-white/15 rounded-3xl overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.65)] flex flex-col">
            {/* Top Auto-Advance Progress Bar */}
            <div className="h-1 w-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 to-[#FACC15] transition-all duration-75"
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* SCENE 1: VERIFIED JOB SPOTLIGHT */}
            {activeSlide?.kind === 'job' && (
              <div className="p-6 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.16em] text-[#FACC15]">
                    <Briefcase className="w-3.5 h-3.5" />
                    Verified Remote Role
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    Hiring Now
                  </span>
                </div>

                <h2 className="text-2xl font-black text-white leading-tight tracking-tight">
                  {activeSlide.item.title}
                </h2>

                <div className="bg-[#FACC15] text-[#05070A] rounded-2xl px-4 py-3 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] font-black uppercase tracking-widest opacity-70">
                      Project Budget
                    </div>
                    <div className="text-xl font-black leading-tight mt-0.5">
                      {activeSlide.item.budget}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="inline-flex items-center gap-1 text-xs font-extrabold bg-black/10 px-2.5 py-1 rounded-full">
                      <MapPin className="w-3.5 h-3.5" />
                      {activeSlide.item.location}
                    </div>
                  </div>
                </div>

                {activeSlide.item.description && (
                  <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                    {activeSlide.item.description}
                  </p>
                )}

                {activeSlide.item.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {activeSlide.item.skills.map((sk) => (
                      <span
                        key={sk}
                        className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-slate-200"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                )}

                <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px]">
                  <span className="text-slate-400 font-semibold">Pass Skill Exam → Direct Interview</span>
                  <span className="text-emerald-400 font-black">celorisdesigns.com/job-center</span>
                </div>
              </div>
            )}

            {/* SCENE 2: LIVE STUDENT INQUIRY (MAX 3 TRAINERS) */}
            {activeSlide?.kind === 'inquiry' && (
              <div className="p-6 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.16em] text-emerald-400">
                    <GraduationCap className="w-4 h-4" />
                    Live Student Inquiry
                  </span>
                  <span
                    className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                      activeSlide.item.appliedCount >= 2
                        ? 'bg-amber-500/20 text-amber-300 border-amber-400/50 animate-pulse'
                        : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                    }`}
                  >
                    {activeSlide.item.appliedCount >= 2
                      ? '1 Spot Left!'
                      : `${3 - activeSlide.item.appliedCount} Spots Open`}
                  </span>
                </div>

                <div>
                  <h2 className="text-2xl font-black text-white leading-tight">
                    {activeSlide.item.course}
                  </h2>
                  <p className="text-xs text-slate-400 font-semibold mt-1">
                    Student: <span className="text-white">{activeSlide.item.studentName}</span> ·{' '}
                    {activeSlide.item.mode} ({activeSlide.item.location})
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Student Budget
                    </div>
                    <div className="text-lg font-black text-[#FACC15] mt-0.5">
                      {activeSlide.item.budget}
                    </div>
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                      <Users className="w-3 h-3 text-emerald-400" />
                      Trainer Cap
                    </div>
                    <div className="text-lg font-black text-white mt-0.5">
                      {activeSlide.item.appliedCount} / 3{' '}
                      <span className="text-[11px] font-semibold text-slate-400">Applied</span>
                    </div>
                    <div className="flex gap-1 mt-1.5">
                      {[0, 1, 2].map((slot) => (
                        <span
                          key={slot}
                          className={`h-1.5 flex-1 rounded-full ${
                            slot < activeSlide.item.appliedCount
                              ? activeSlide.item.appliedCount === 2
                                ? 'bg-amber-400'
                                : 'bg-emerald-400'
                              : 'bg-white/15'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed bg-black/30 border border-white/5 rounded-xl p-3 italic">
                  “{activeSlide.item.requirement}”
                </p>

                <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px]">
                  <span className="text-slate-300 font-semibold">Apply Free · Keep 100% Fees</span>
                  <span className="text-emerald-400 font-black">celorisdesigns.com/teach</span>
                </div>
              </div>
            )}

            {/* SCENE 3: SUNDAY CREATIVE REEL CONTEST */}
            {activeSlide?.kind === 'contest' && (
              <div className="p-6 flex flex-col gap-4 text-center">
                <div className="inline-flex items-center justify-center gap-1.5 text-[11px] font-black uppercase tracking-[0.18em] text-[#FACC15]">
                  <Trophy className="w-4 h-4" />
                  Sunday Creative Reel Contest
                </div>

                <div>
                  <div className="text-4xl font-black text-white tracking-tight">
                    5,000 <span className="text-[#FACC15]">Credits</span>
                  </div>
                  <p className="text-xs text-slate-300 mt-1">
                    Weekly Prize Pool for India&apos;s Top AI &amp; Short-Form Creators
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-[#FACC15]/15 border border-[#FACC15]/40 rounded-xl py-2.5">
                    <div className="text-[10px] font-bold text-[#FACC15] uppercase">1st Place</div>
                    <div className="text-base font-black text-white mt-0.5">3,000 Cr</div>
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-xl py-2.5">
                    <div className="text-[10px] font-bold text-slate-300 uppercase">2nd Place</div>
                    <div className="text-base font-black text-white mt-0.5">1,250 Cr</div>
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-xl py-2.5">
                    <div className="text-[10px] font-bold text-slate-400 uppercase">3rd Place</div>
                    <div className="text-base font-black text-white mt-0.5">750 Cr</div>
                  </div>
                </div>

                {/* Live Countdown */}
                <div className="bg-black/40 border border-emerald-500/30 rounded-2xl p-3">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-400 mb-2">
                    Next Contest Deadline
                  </div>
                  <div className="grid grid-cols-4 gap-2 font-mono">
                    {[
                      { v: countdown.days, l: 'DAYS' },
                      { v: countdown.hours, l: 'HRS' },
                      { v: countdown.mins, l: 'MIN' },
                      { v: countdown.secs, l: 'SEC' },
                    ].map((unit) => (
                      <div key={unit.l} className="bg-[#0B1118] border border-white/10 rounded-lg py-2">
                        <div className="text-lg font-black text-white leading-none">{unit.v}</div>
                        <div className="text-[9px] text-slate-400 mt-1">{unit.l}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="text-xs font-black text-emerald-400">
                  Reserve Seat → celorisdesigns.com/community/contests
                </div>
              </div>
            )}

            {/* SCENE 4: PROMPT BOX VISUAL DROP */}
            {activeSlide?.kind === 'prompt' && (
              <div className="flex flex-col">
                <div className="relative h-64 w-full bg-black overflow-hidden">
                  <img
                    src={activeSlide.item.previewImage}
                    alt={activeSlide.item.title}
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1118] via-transparent to-black/40" />
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/75 border border-emerald-400/40 text-emerald-300 text-[10px] font-black uppercase tracking-wider">
                    <Sparkles className="w-3 h-3" />
                    Free Prompt Box Drop
                  </span>
                </div>
                <div className="p-5 flex flex-col gap-2.5">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-[#FACC15]">
                    {activeSlide.item.modelTag} · {activeSlide.item.category}
                  </div>
                  <h2 className="text-lg font-black text-white leading-snug line-clamp-2">
                    {activeSlide.item.title}
                  </h2>
                  <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                    {activeSlide.item.shortSummary}
                  </p>
                  <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400 font-semibold">100% Free Copy-Paste Prompt</span>
                    <span className="text-emerald-400 font-black">celorisdesigns.com/prompt-box</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* FOLLOW BONUS CALLOUT + CONTINUOUS LIVE TICKER (Safely above IG/YT bottom chat!) */}
        <div className="relative z-10 px-[5.5%] pb-[15%] flex flex-col gap-2.5">
          <div className="bg-gradient-to-r from-emerald-500/20 via-[#0B1118] to-[#FACC15]/20 border border-[#FACC15]/50 rounded-2xl px-4 py-3 flex items-center gap-3 shadow-lg">
            <div className="w-9 h-9 rounded-xl bg-[#FACC15] text-[#05070A] flex items-center justify-center shrink-0">
              <Gift className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-black uppercase tracking-widest text-[#FACC15]">
                Live Stream Follow Bonus
              </div>
              <div className="text-xs font-extrabold text-white leading-snug">
                Follow &amp; Comment <span className="text-[#FACC15]">&quot;START&quot;</span> → Get{' '}
                <span className="text-emerald-400">100 Free Celoris Credits</span>
              </div>
            </div>
          </div>

          {/* Live Ticker Strip */}
          <div className="bg-black/80 border border-white/10 rounded-xl py-2 overflow-hidden flex items-center">
            <span className="shrink-0 ml-2 mr-2.5 inline-flex items-center gap-1 bg-emerald-500 text-[#05070A] text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded">
              <Radio className="w-3 h-3" />
              FEED
            </span>
            <div className="overflow-hidden flex-1">
              <div className="celoris-marquee text-[11px] font-bold text-slate-200 tracking-wide">
                <span className="pr-10">{tickerText}</span>
                <span className="pr-10">{tickerText}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
