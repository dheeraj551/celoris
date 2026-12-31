'use client'

import { useState, useEffect, useMemo, useCallback, useRef } from 'react'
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
} from 'lucide-react'

interface LiveJob {
  id: string
  title: string
  location: string
  budget: string
  workMode: string
  skills: string[]
  image: string
  video?: string | null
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
  image: string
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
}

type Slide =
  | { kind: 'job'; item: LiveJob }
  | { kind: 'inquiry'; item: LiveInquiry }
  | { kind: 'contest' }
  | { kind: 'prompt'; item: LivePromptDrop }

const SLIDE_DURATION_MS = 7500
const TOTAL_HOME_FRAMES = 240

function getHomeFramePath(idx: number) {
  return `/animation-frames/optimized/frame-${String(idx + 1).padStart(4, '0')}.jpg`
}

/**
 * Plays the exact 240-frame Celoris Homepage living animation in a smooth ping-pong loop.
 */
function HomepageLivingCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imgsRef = useRef<(HTMLImageElement | null)[]>(new Array(TOTAL_HOME_FRAMES).fill(null))

  useEffect(() => {
    let active = true
    // Preload every 3rd frame first for instant smooth playback, then fill the rest
    const loadFrame = (i: number) => {
      if (imgsRef.current[i]) return
      const img = new Image()
      img.src = getHomeFramePath(i)
      imgsRef.current[i] = img
    }
    for (let i = 0; i < TOTAL_HOME_FRAMES; i += 3) loadFrame(i)
    const timer = setTimeout(() => {
      if (!active) return
      for (let i = 0; i < TOTAL_HOME_FRAMES; i++) loadFrame(i)
    }, 1200)

    let frame = 0
    let dir = 1
    let lastTs = 0
    let raf = 0

    const draw = (ts: number) => {
      if (!active) return
      if (ts - lastTs >= 42) {
        lastTs = ts
        frame += dir
        if (frame >= TOTAL_HOME_FRAMES - 1) {
          frame = TOTAL_HOME_FRAMES - 1
          dir = -1
        } else if (frame <= 0) {
          frame = 0
          dir = 1
        }

        const canvas = canvasRef.current
        const ctx = canvas?.getContext('2d')
        if (canvas && ctx) {
          const rect = canvas.getBoundingClientRect()
          if (canvas.width !== Math.round(rect.width) || canvas.height !== Math.round(rect.height)) {
            canvas.width = Math.max(1, Math.round(rect.width))
            canvas.height = Math.max(1, Math.round(rect.height))
          }
          // Find nearest loaded frame
          let img = imgsRef.current[frame]
          if (!img || !img.complete || img.naturalWidth === 0) {
            for (let off = 1; off < 30; off++) {
              const cand = imgsRef.current[Math.min(TOTAL_HOME_FRAMES - 1, frame + off)]
                || imgsRef.current[Math.max(0, frame - off)]
              if (cand && cand.complete && cand.naturalWidth > 0) {
                img = cand
                break
              }
            }
          }
          if (img && img.complete && img.naturalWidth > 0) {
            const scale = Math.max(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight)
            const w = img.naturalWidth * scale
            const h = img.naturalHeight * scale
            const focalX = 0.62 - (frame / TOTAL_HOME_FRAMES) * 0.14
            ctx.drawImage(img, (canvas.width - w) * focalX, (canvas.height - h) / 2, w, h)
          }
        }
      }
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => {
      active = false
      clearTimeout(timer)
      cancelAnimationFrame(raf)
    }
  }, [])

  return <canvas ref={canvasRef} className="w-full h-full block" />
}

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
  const [paused, setPaused] = useState(false)
  const [progress, setProgress] = useState(0)
  const [now, setNow] = useState<Date>(() => new Date())
  const [scale, setScale] = useState(1)

  // Auto-scale fixed 540x960 logical 9:16 broadcast stage so Chrome preview and OBS 1080x1920 (2x) render 100% identically
  useEffect(() => {
    const updateScale = () => {
      const vw = window.innerWidth
      const vh = window.innerHeight
      const next = Math.min(vw / 540, vh / 960)
      setScale(next > 0 ? next : 1)
    }
    updateScale()
    window.addEventListener('resize', updateScale)
    return () => window.removeEventListener('resize', updateScale)
  }, [])

  const fetchFeed = useCallback(async () => {
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return
    try {
      const res = await fetch('/api/live-monitor')
      if (!res.ok) return
      const json: LiveMonitorPayload = await res.json()
      setData(json)
    } catch (err) {
      console.error('Live monitor refresh failed:', err)
    }
  }, [])

  useEffect(() => {
    fetchFeed()
    const interval = setInterval(fetchFeed, 180000)
    return () => clearInterval(interval)
  }, [fetchFeed])

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const slides = useMemo<Slide[]>(() => {
    if (!data) return [{ kind: 'contest' }]
    const list: Slide[] = []
    const maxLoops = Math.max(data.jobs.length, data.inquiries.length, 4)
    let promptPtr = 0
    for (let i = 0; i < Math.min(maxLoops, 10); i++) {
      if (data.jobs[i]) list.push({ kind: 'job', item: data.jobs[i] })
      if (data.promptDrops[promptPtr]) {
        list.push({ kind: 'prompt', item: data.promptDrops[promptPtr] })
        promptPtr = (promptPtr + 1) % Math.max(1, data.promptDrops.length)
      }
      if (data.inquiries[i]) list.push({ kind: 'inquiry', item: data.inquiries[i] })
      if (i % 2 === 1) list.push({ kind: 'contest' })
    }
    return list.length > 0 ? list : [{ kind: 'contest' }]
  }, [data])

  useEffect(() => {
    if (paused) return
    const tickMs = 75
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

  return (
    <div className="fixed inset-0 z-[9999] bg-black flex items-center justify-center overflow-hidden select-none">
      <style>{`
        @keyframes celorisBroadcastMarquee {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
        @keyframes eqBar {
          0%, 100% { transform: scaleY(0.3); }
          50% { transform: scaleY(1); }
        }
        .celoris-broadcast-marquee {
          display: inline-flex;
          white-space: nowrap;
          animation: celorisBroadcastMarquee 36s linear infinite;
        }
      `}</style>

      {/* Pure 9:16 Fixed-Coordinate Broadcast Stage (540x960 logical -> scales 2.0x to 1080x1920 in OBS identically) */}
      <div
        style={{
          width: 540,
          height: 960,
          transform: `scale(${scale})`,
          transformOrigin: 'center center',
        }}
        className="relative shrink-0 bg-[#050608] text-white flex flex-col overflow-hidden shadow-[0_0_120px_rgba(0,0,0,0.95)] group"
      >
        {/* FULL-BLEED UNBLURRED LIVING VISUAL STAGE (100% Full-Color, Zero Blur!) */}
        <div className="absolute inset-0 z-0 overflow-hidden bg-[#050608]">
          <AnimatePresence mode="wait">
            {activeSlide?.kind === 'contest' && (
              <motion.div
                key="bg-homepage-canvas"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.7 }}
                className="w-full h-full"
              >
                <HomepageLivingCanvas />
              </motion.div>
            )}

            {activeSlide?.kind === 'job' && activeSlide.item.video && (
              <motion.video
                key={`bg-job-vid-${activeSlide.item.id}`}
                src={activeSlide.item.video}
                autoPlay
                muted
                loop
                playsInline
                initial={{ opacity: 0, scale: 1.06 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8 }}
                className="w-full h-full object-cover"
              />
            )}

            {activeSlide?.kind === 'job' && !activeSlide.item.video && (
              <motion.div
                key={`bg-job-img-${activeSlide.item.id}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
                className="relative w-full h-full flex items-center justify-center"
              >
                <img
                  src={activeSlide.item.image}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-45 scale-110"
                />
                <motion.img
                  src={activeSlide.item.image}
                  alt={activeSlide.item.title}
                  initial={{ scale: 1.05 }}
                  animate={{ scale: 1.0 }}
                  transition={{ duration: 7.5, ease: 'easeOut' }}
                  className="relative w-full h-full object-contain object-top pb-44"
                />
              </motion.div>
            )}

            {activeSlide?.kind === 'inquiry' && (
              <motion.div
                key={`bg-inq-img-${activeSlide.item.id}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
                className="relative w-full h-full flex items-center justify-center"
              >
                <img
                  src={activeSlide.item.image}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-45 scale-110"
                />
                <motion.img
                  src={activeSlide.item.image}
                  alt={activeSlide.item.course}
                  initial={{ scale: 1.06 }}
                  animate={{ scale: 1.0 }}
                  transition={{ duration: 7.5, ease: 'easeOut' }}
                  className="relative w-full object-contain px-3 -mt-28"
                />
              </motion.div>
            )}

            {activeSlide?.kind === 'prompt' && activeSlide.item.videoUrl && (
              <motion.video
                key={`bg-prompt-vid-${activeSlide.item.id}`}
                src={activeSlide.item.videoUrl}
                autoPlay
                muted
                loop
                playsInline
                initial={{ opacity: 0, scale: 1.05 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.7 }}
                className="w-full h-full object-cover"
              />
            )}

            {activeSlide?.kind === 'prompt' && !activeSlide.item.videoUrl && (
              <motion.div
                key={`bg-prompt-img-${activeSlide.item.id}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
                className="relative w-full h-full flex items-center justify-center"
              >
                <img
                  src={activeSlide.item.previewImage}
                  alt=""
                  className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-50 scale-110"
                />
                <motion.img
                  src={activeSlide.item.previewImage}
                  alt={activeSlide.item.title}
                  initial={{ scale: 1.05 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 7.5, ease: 'easeOut' }}
                  className="relative w-full h-full object-contain object-top pt-16 pb-48"
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Clean Cinema Vignette: Top 18% subtle shadow for logo, Middle 100% CLEAR, Bottom 48% rich dark gradient for crisp typography */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(5,6,8,0.72) 0%, rgba(5,6,8,0.08) 22%, rgba(5,6,8,0.04) 44%, rgba(5,6,8,0.78) 64%, rgba(5,6,8,0.97) 84%, rgba(5,6,8,1) 100%)',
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

        {/* TOP BAR (Sleek floating broadcast bug over full-bleed video) */}
        <header className="relative z-10 pt-[7%] px-[5.5%] flex items-center justify-between">
          <img
            src="/celoris-logo.png"
            alt="Celoris Designs LLP"
            className="h-8 w-auto object-contain drop-shadow-[0_3px_14px_rgba(0,0,0,0.9)]"
          />

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-[10px] font-black tracking-[0.16em] uppercase text-white">
              <span className="flex items-end gap-[2px] h-2.5">
                <span className="w-[2px] h-full bg-emerald-400 rounded-full origin-bottom" style={{ animation: 'eqBar 0.7s ease-in-out infinite' }} />
                <span className="w-[2px] h-full bg-[#FACC15] rounded-full origin-bottom" style={{ animation: 'eqBar 0.55s ease-in-out 0.15s infinite' }} />
                <span className="w-[2px] h-full bg-emerald-400 rounded-full origin-bottom" style={{ animation: 'eqBar 0.8s ease-in-out 0.3s infinite' }} />
              </span>
              LIVE
            </div>
            <div className="font-mono text-[10px] font-bold text-white bg-black/55 backdrop-blur-md border border-white/15 px-2.5 py-1 rounded-full">
              {istTime}
            </div>
          </div>
        </header>

        {/* FLOATING TOP-LEFT STATUS HOOK BADGE (Stops the scroll in 0.5 seconds!) */}
        <div className="relative z-10 px-[5.5%] mt-3 flex items-center justify-between">
          <AnimatePresence mode="wait">
            <motion.div
              key={`pill-${slideIndex}`}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.35 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/65 backdrop-blur-md border border-white/20 text-[11px] font-black uppercase tracking-[0.14em]"
            >
              {activeSlide?.kind === 'job' && (
                <>
                  <Briefcase className="w-3.5 h-3.5 text-[#FACC15]" />
                  <span className="text-[#FACC15]">Hiring Now</span>
                  <span className="text-white/40">·</span>
                  <span className="text-white">{data?.stats.openJobs ?? 16} Remote Roles</span>
                </>
              )}
              {activeSlide?.kind === 'inquiry' && (
                <>
                  <GraduationCap className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Teach &amp; Earn</span>
                  <span className="text-white/40">·</span>
                  <span className="text-white">0% Commission</span>
                </>
              )}
              {activeSlide?.kind === 'contest' && (
                <>
                  <Trophy className="w-3.5 h-3.5 text-[#FACC15]" />
                  <span className="text-[#FACC15]">Sunday Contest</span>
                  <span className="text-white/40">·</span>
                  <span className="text-white">Win 5,000 Cr</span>
                </>
              )}
              {activeSlide?.kind === 'prompt' && (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Free AI Prompt</span>
                  <span className="text-white/40">·</span>
                  <span className="text-white">{activeSlide.item.modelTag}</span>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* OPEN VISUAL WINDOW (Top/Middle 42% completely clear so viewers see the live moving animation & imagery!) */}
        <div className="flex-1" />

        {/* KINETIC BROADCAST LOWER-THIRD OVERLAY (Anchored seamlessly into the bottom gradient — NO floating dark box!) */}
        <section className="relative z-10 px-[6%] pb-3">
          {/* Thin slide progress line */}
          <div className="h-[2px] w-full bg-white/15 rounded-full overflow-hidden mb-4">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 to-[#FACC15]"
              style={{ width: `${progress}%` }}
            />
          </div>

          <AnimatePresence mode="wait">
            {/* JOB LOWER-THIRD */}
            {activeSlide?.kind === 'job' && (
              <motion.div
                key={`lt-job-${activeSlide.item.id}`}
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.16em] text-emerald-400 mb-1.5">
                  <MapPin className="w-3.5 h-3.5" />
                  {activeSlide.item.location} · 100% {activeSlide.item.workMode}
                </div>
                <h2 className="text-[28px] font-black text-white leading-[1.1] tracking-tight drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
                  {activeSlide.item.title}
                </h2>
                <div className="flex items-center justify-between mt-3">
                  <div className="inline-flex items-center bg-[#FACC15] text-[#050608] font-black text-lg px-3.5 py-1 rounded-lg tracking-tight shadow-lg">
                    {activeSlide.item.budget}
                  </div>
                  <span className="text-xs font-extrabold text-emerald-400">
                    celorisdesigns.com/job-center
                  </span>
                </div>
              </motion.div>
            )}

            {/* STUDENT INQUIRY LOWER-THIRD */}
            {activeSlide?.kind === 'inquiry' && (
              <motion.div
                key={`lt-inq-${activeSlide.item.id}`}
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-black uppercase tracking-[0.16em] text-emerald-400">
                    {activeSlide.item.studentName} · {activeSlide.item.mode} ({activeSlide.item.location})
                  </span>
                  <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-[#FACC15] text-[#050608]">
                    {activeSlide.item.appliedCount}/3 Applied · {3 - activeSlide.item.appliedCount} Left
                  </span>
                </div>
                <h2 className="text-[28px] font-black text-white leading-[1.1] tracking-tight drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
                  {activeSlide.item.course}
                </h2>
                <div className="flex items-center justify-between mt-3">
                  <div className="inline-flex items-center bg-emerald-400 text-[#050608] font-black text-lg px-3.5 py-1 rounded-lg tracking-tight shadow-lg">
                    {activeSlide.item.budget}
                  </div>
                  <span className="text-xs font-extrabold text-[#FACC15]">
                    Apply Free · celorisdesigns.com/teach
                  </span>
                </div>
              </motion.div>
            )}

            {/* SUNDAY CONTEST LOWER-THIRD */}
            {activeSlide?.kind === 'contest' && (
              <motion.div
                key="lt-contest"
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="text-[11px] font-black uppercase tracking-[0.18em] text-[#FACC15] mb-1">
                  Weekly AI &amp; Short-Form Creator Battle
                </div>
                <h2 className="text-[32px] font-black text-white leading-[1.08] tracking-tight">
                  Win <span className="text-[#FACC15]">5,000 Credits</span> This Sunday
                </h2>
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center gap-2 font-mono text-sm font-black">
                    <span className="bg-white/10 border border-white/15 px-2 py-1 rounded">{countdown.days}d</span>
                    <span className="bg-white/10 border border-white/15 px-2 py-1 rounded">{countdown.hours}h</span>
                    <span className="bg-white/10 border border-white/15 px-2 py-1 rounded">{countdown.mins}m</span>
                    <span className="bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 px-2 py-1 rounded">{countdown.secs}s</span>
                  </div>
                  <span className="text-xs font-extrabold text-emerald-400">
                    /community/contests
                  </span>
                </div>
              </motion.div>
            )}

            {/* PROMPT BOX LOWER-THIRD */}
            {activeSlide?.kind === 'prompt' && (
              <motion.div
                key={`lt-prompt-${activeSlide.item.id}`}
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="text-[11px] font-black uppercase tracking-[0.16em] text-emerald-400 mb-1">
                  Copy-Paste This Exact Prompt Free
                </div>
                <h2 className="text-[24px] font-black text-white leading-[1.15] tracking-tight line-clamp-2 drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
                  {activeSlide.item.title}
                </h2>
                <div className="flex items-center justify-between mt-2.5">
                  <span className="text-xs font-bold text-white/75">{activeSlide.item.category}</span>
                  <span className="text-xs font-extrabold text-[#FACC15]">
                    celorisdesigns.com/prompt-box
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* FOLLOW BONUS STRIP + LIVE TICKER (Cleanly above IG/YT bottom chat!) */}
        <footer className="relative z-10 px-[6%] pb-[15%] flex flex-col gap-2">
          <div className="rounded-xl bg-[#FACC15] text-[#050608] px-3.5 py-2.5 flex items-center justify-between shadow-lg">
            <div className="flex items-center gap-2.5 min-w-0">
              <Gift className="w-5 h-5 shrink-0" />
              <div className="text-xs font-black tracking-tight truncate">
                Follow &amp; Comment &quot;START&quot; → 100 Free Credits
              </div>
            </div>
            <span className="text-[10px] font-black uppercase tracking-wider bg-black text-[#FACC15] px-2 py-0.5 rounded-full shrink-0">
              LIVE PERK
            </span>
          </div>

          <div className="rounded-full bg-white/[0.08] backdrop-blur-md border border-white/10 py-1.5 px-3 overflow-hidden flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0 animate-pulse" />
            <div className="overflow-hidden flex-1">
              <div className="celoris-broadcast-marquee text-[10.5px] font-bold tracking-wider text-white/90">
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
