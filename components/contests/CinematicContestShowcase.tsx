"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import {
  Trophy,
  Play,
  Pause,
  Sparkles,
  Flame,
  Film,
  Zap,
  Award,
  CheckCircle2,
  Clock,
  Users,
  ShieldCheck,
  HelpCircle,
  ArrowUpRight,
  RotateCw,
  Upload,
  Share2,
  Wallet,
} from "lucide-react"

export interface CinematicContestProps {
  contestTitle: string
  contestTheme: string
  prizePool: number
  prize1st: number
  prize2nd: number
  prize3rd: number
  entryFee: number
  entriesCount: number
  alreadyEntered: boolean
  signedIn: boolean
  walletBalance: number | null
  countdown: { days: string; hours: string; mins: string; secs: string; ended: boolean }
  onParticipate: () => void
  onViewRules: () => void
  onViewEntries: () => void
}

const TIMELINE_MILESTONES = [
  { step: "01", label: "Theme Drops", meta: "Monday 10 AM", icon: Sparkles },
  { step: "02", label: "Seat Opens", meta: "500 Cr Entry", icon: Zap },
  { step: "03", label: "Reel Upload", meta: "Up to 60s 9:16", icon: Upload },
  { step: "04", label: "Jury & Votes", meta: "Sunday 6 PM", icon: Flame },
  { step: "05", label: "Credits Paid", meta: "Sunday 10 PM", icon: Trophy },
]

const JURY_CRITERIA_SLIDES = [
  {
    id: "story",
    tab: "Hook & Story",
    heading: "THE FIRST 3 SECONDS",
    copy: "Does your opening frame stop the scroll immediately? Judges reward tight narrative arcs, bold creative twists, and unforgettable emotional payoff inside 15–60 seconds.",
    videoUrl: "https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip23.mp4",
    posterUrl: "https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip23_thumb.jpg",
    stat: "40% Weight",
  },
  {
    id: "pacing",
    tab: "Pacing & Sound",
    heading: "RHYTHM THAT HOLDS RETENTION",
    copy: "Crisp cuts on the beat, authentic ambient SFX, intentional pauses, and clean audio mixing elevate a good edit into a studio-grade reel.",
    videoUrl: "https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip21.mp4",
    posterUrl: "/videoediting.png",
    stat: "35% Weight",
  },
  {
    id: "visuals",
    tab: "Visual Craft",
    heading: "CINEMA GRADE & CONSISTENCY",
    copy: "Cohesive color palette, intentional camera movement, crisp typography, and zero sloppy AI artifacts — whether cut in Celoris 4K Studio, Premiere, or AI pipelines.",
    videoUrl: "https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip20.mp4",
    posterUrl: "https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_img16.jpg",
    stat: "25% Weight",
  },
]

const MARQUEE_REELS = [
  { title: "A Day in Japan", tag: "POV Film", image: "https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip23_thumb.jpg" },
  { title: "Crimson Drapery", tag: "85mm Studio", image: "https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_img18.jpg" },
  { title: "Skyline Editorial", tag: "Street Look", image: "https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_img16.jpg" },
  { title: "Leave a Blank", tag: "Print Poster", image: "https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_img15.png" },
  { title: "Midnight Muse", tag: "Dark Cinema", image: "https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_img14.jpg" },
  { title: "Quiet Afternoon", tag: "Story Card", image: "https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_img17.jpg" },
]

const AWARD_CATEGORIES = [
  {
    id: "reels-edit",
    title: "Master Cutter",
    reward: "TOP PICK",
    image: "/videoediting.png",
    accent: "from-emerald-500/80 to-teal-900/90",
    criteria:
      "Awarded for razor-sharp pacing, seamless transitions, kinetic captions, and rhythmic sound design that holds 90%+ watch time.",
  },
  {
    id: "ai-cinema",
    title: "AI Auteur",
    reward: "AI FILM",
    image: "https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip23_thumb.jpg",
    accent: "from-amber-500/80 to-stone-900/90",
    criteria:
      "Awarded for consistent character identity, believable lens physics, and atmospheric storytelling using modern AI video workflows.",
  },
  {
    id: "commercial",
    title: "Ad Director",
    reward: "BRAND SPOT",
    image: "https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_img18.jpg",
    accent: "from-rose-600/80 to-neutral-950/90",
    criteria:
      "Awarded for hyper-polished product commercials, luxury lighting, and scroll-stopping hooks ready for real Indian D2C brands.",
  },
  {
    id: "storyteller",
    title: "Storyteller",
    reward: "NARRATIVE",
    image: "https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_img17.jpg",
    accent: "from-cyan-600/80 to-slate-950/90",
    criteria:
      "Awarded for original micro-stories, humor, or emotional arcs that make viewers replay and share immediately.",
  },
  {
    id: "wildcard",
    title: "Wild Card",
    reward: "BOLD EXPERIMENT",
    image: "https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_img16.jpg",
    accent: "from-[#d9ff00]/70 to-emerald-950/95",
    criteria:
      "Awarded for rule-breaking mixed media, 2D/3D hybrids, or unexpected visual concepts nobody else dared to try.",
  },
]

const HOW_TO_ENTER_STEPS = [
  {
    num: "01",
    title: "Reserve Your Weekly Creator Seat",
    desc: "Lock in your spot for this Sunday's theme using 500 in-app Celoris Credits. Your entry enters the 5,000-Credit weekly pool automatically.",
    badge: "Instant Confirmation",
    image: "https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_img15.png",
  },
  {
    num: "02",
    title: "Cut Your 15–60s Vertical Reel (9:16)",
    desc: "Edit inside Celoris 4K Video Studio, FilmCraft, Premiere Pro, or any AI pipeline. Grab tested lighting & camera recipes straight from Prompt Box.",
    badge: "Any Tool Allowed",
    image: "/videoediting.png",
  },
  {
    num: "03",
    title: "Upload Direct MP4 or Share Your Link",
    desc: "Submit directly on this page before Sunday cut-off. Your reel immediately joins the public Submissions showcase for community upvotes.",
    badge: "Live Showcase",
    image: "https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip23_thumb.jpg",
  },
  {
    num: "04",
    title: "Win Up to 3,000 Credits + Get Spotted",
    desc: "Top 3 creators win 3,000 / 1,250 / 750 Studio Credits every Sunday night — plus featured placement in front of hiring brands on Celoris Job Center.",
    badge: "Top 3 Win Every Week",
    image: "https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_img18.jpg",
  },
]

const ESSENTIALS_BENTO = [
  { label: "Cadence", value: "Every Sunday", sub: "Fresh weekly creative brief" },
  { label: "Format", value: "15–60s · 9:16", sub: "Vertical Reels / Shorts" },
  { label: "Entry Seat", value: "500 Credits", sub: "In-app Celoris balance" },
  { label: "Weekly Pool", value: "5,000 Credits", sub: "Top 3 creators win" },
  { label: "Tools Allowed", value: "Any Studio", sub: "4K Studio, AI, Premiere, Blender" },
  { label: "Ownership", value: "100% Yours", sub: "Keep full rights + portfolio spotlight" },
]

export const CinematicContestShowcase: React.FC<CinematicContestProps> = ({
  contestTitle,
  contestTheme,
  prizePool,
  prize1st,
  prize2nd,
  prize3rd,
  entryFee,
  entriesCount,
  alreadyEntered,
  signedIn,
  walletBalance,
  countdown,
  onParticipate,
  onViewRules,
  onViewEntries,
}) => {
  // Auto-advancing jury criteria slideshow
  const [criteriaIdx, setCriteriaIdx] = useState(0)
  const [paused, setPaused] = useState(false)

  // 3D Flip state per award category card
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({})

  useEffect(() => {
    if (paused) return
    const id = window.setInterval(() => {
      setCriteriaIdx((prev) => (prev + 1) % JURY_CRITERIA_SLIDES.length)
    }, 6500)
    return () => window.clearInterval(id)
  }, [paused])

  const activeCriteria = JURY_CRITERIA_SLIDES[criteriaIdx]

  const toggleFlip = (id: string) => {
    setFlippedIds((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <div className="space-y-20 sm:space-y-28 pb-12">
      {/* ================================================================= */}
      {/* 1. FULL-BLEED LOOPING VIDEO HERO + 5-MILESTONE TIMELINE           */}
      {/* ================================================================= */}
      <section className="relative min-h-[640px] sm:min-h-[700px] flex flex-col justify-between overflow-hidden border-b border-white/[0.08]">
        {/* Looping Full-Bleed Background Video */}
        <video
          src="https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip23.mp4"
          poster="https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip23_thumb.jpg"
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover opacity-35 scale-105"
        />
        {/* Studio Vignette & Radial Emerald/Gold Aura */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 50% 30%, rgba(16,185,129,0.22) 0%, rgba(5,7,10,0.82) 58%, #05070A 100%)",
          }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05070A] via-transparent to-[#05070A]/80" />

        {/* Center Hero Stage */}
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 pt-14 sm:pt-20 pb-10 text-center flex-1 flex flex-col items-center justify-center">
          {/* Top Live Status Pill */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="inline-flex flex-wrap items-center justify-center gap-2 mb-6"
          >
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/70 backdrop-blur-md border border-emerald-400/40 text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-emerald-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Sunday Creative Battle · Live Now
            </span>
            {signedIn && walletBalance !== null && (
              <Link
                href="/pricing"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/70 hover:bg-black/90 backdrop-blur-md border border-[#d9ff00]/35 text-[11px] font-mono font-bold text-[#d9ff00] transition-colors"
              >
                <Wallet className="w-3.5 h-3.5" />
                <span>{Math.floor(walletBalance).toLocaleString()} Credits</span>
              </Link>
            )}
          </motion.div>

          {/* Outrageous Kinetic Cinema Emblem ("REEL CONTEST" — Per-Letter Wave + 3D Extrusion + Viewfinder Brackets) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="relative inline-block mb-7 px-6 sm:px-12 py-5 sm:py-7"
          >
            {/* Ambient Dual-Tone Cinema Backlight */}
            <div className="pointer-events-none absolute -inset-8 rounded-full bg-gradient-to-r from-emerald-500/25 via-[#d9ff00]/25 to-amber-400/25 blur-3xl animate-pulse" />

            {/* Cinema Viewfinder Corner Brackets */}
            <span className="pointer-events-none absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-[#d9ff00]/80" />
            <span className="pointer-events-none absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-emerald-400/80" />
            <span className="pointer-events-none absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-emerald-400/80" />
            <span className="pointer-events-none absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-[#d9ff00]/80" />

            {/* Top Studio Eyebrow */}
            <div className="relative z-10 flex items-center justify-center gap-2.5 text-[10px] sm:text-xs font-mono font-black uppercase tracking-[0.42em] text-emerald-300 mb-2">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
              <span>CELORIS CREATOR ARENA</span>
              <span className="text-[#d9ff00]">· 4K</span>
            </div>

            {/* Kinetic Skewed 3D-Extruded Per-Letter Animated Wordmark */}
            <h1
              aria-label="REEL CONTEST"
              className="relative z-10 -skew-x-6 select-none flex flex-wrap items-center justify-center gap-x-4 sm:gap-x-6 gap-y-1"
              style={{
                fontFamily: "'Impact', 'Arial Black', 'Oswald', system-ui, sans-serif",
              }}
            >
              {/* Word 1: REEL */}
              <span className="inline-flex">
                {"REEL".split("").map((char, i) => (
                  <motion.span
                    key={`r-${i}`}
                    animate={{
                      y: [0, -7, 0],
                      color: ["#FFFFFF", "#d9ff00", "#FFFFFF"],
                      textShadow: [
                        "0 4px 0 #064E3B, 0 8px 24px rgba(16,185,129,0.35)",
                        "0 6px 0 #059669, 0 0 32px rgba(217,255,0,0.95)",
                        "0 4px 0 #064E3B, 0 8px 24px rgba(16,185,129,0.35)",
                      ],
                    }}
                    transition={{
                      duration: 2.6,
                      repeat: Infinity,
                      repeatDelay: 1.4,
                      delay: i * 0.1,
                      ease: "easeInOut",
                    }}
                    className="inline-block text-5xl sm:text-7xl lg:text-[92px] font-black tracking-[0.04em] leading-[0.95] uppercase"
                  >
                    {char}
                  </motion.span>
                ))}
              </span>

              {/* Word 2: CONTEST */}
              <span className="inline-flex">
                {"CONTEST".split("").map((char, i) => (
                  <motion.span
                    key={`c-${i}`}
                    animate={{
                      y: [0, -8, 0],
                      color: ["#d9ff00", "#34D399", "#FACC15", "#d9ff00"],
                      textShadow: [
                        "0 5px 0 #065F46, 0 10px 30px rgba(217,255,0,0.4)",
                        "0 7px 0 #047857, 0 0 38px rgba(52,211,153,0.95)",
                        "0 5px 0 #92400E, 0 0 32px rgba(250,204,21,0.85)",
                        "0 5px 0 #065F46, 0 10px 30px rgba(217,255,0,0.4)",
                      ],
                    }}
                    transition={{
                      duration: 2.6,
                      repeat: Infinity,
                      repeatDelay: 1.4,
                      delay: (i + 4) * 0.1,
                      ease: "easeInOut",
                    }}
                    className="inline-block text-5xl sm:text-7xl lg:text-[92px] font-black tracking-[0.04em] leading-[0.95] uppercase"
                  >
                    {char}
                  </motion.span>
                ))}
              </span>
            </h1>

            {/* Sweeping Kinetic Laser Underline */}
            <div className="relative z-10 mt-3 h-[3px] w-full max-w-md mx-auto rounded-full bg-white/10 overflow-hidden">
              <motion.div
                className="h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-[#d9ff00] to-emerald-400"
                animate={{ x: ["-100%", "220%"] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
              />
            </div>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.12 }}
            className="text-sm sm:text-base text-neutral-300 max-w-xl mx-auto leading-relaxed mb-6"
          >
            <strong className="text-white">{contestTitle}</strong> — {contestTheme}. Reserve your
            weekly seat for {entryFee} credits and compete for the{" "}
            <strong className="text-[#d9ff00]">{prizePool.toLocaleString()} Credit Pool</strong>.
          </motion.p>

          {/* Live Countdown Strip (Ticks Backward to Friday 12:00 PM IST) */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.18 }}
            className="flex flex-wrap items-center justify-center gap-3 sm:gap-5 mb-8 text-xs font-mono"
          >
            <div className="px-5 py-2.5 rounded-2xl bg-black/70 backdrop-blur-md border border-[#d9ff00]/30 shadow-[0_0_24px_rgba(217,255,0,0.12)] flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-[#d9ff00]" />
              <span className="text-neutral-400 uppercase text-[10px] tracking-wider">Closes Friday 12 PM</span>
              <span className="text-white font-black tracking-wider text-sm">
                {countdown.days}d : {countdown.hours}h : {countdown.mins}m : {countdown.secs}s
              </span>
            </div>
          </motion.div>

          {/* Dual Hero CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.24 }}
            className="flex flex-wrap items-center justify-center gap-3"
          >
            <motion.button
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={onParticipate}
              className="px-7 py-3.5 rounded-full bg-gradient-to-r from-[#d9ff00] via-emerald-400 to-[#FACC15] text-black text-xs sm:text-sm font-black uppercase tracking-wider shadow-[0_0_35px_rgba(217,255,0,0.35)] inline-flex items-center gap-2 cursor-pointer"
            >
              <Flame className="w-4 h-4 fill-current" />
              <span>{alreadyEntered ? "Seat Reserved · View Entry" : "Participate Now"}</span>
              <ArrowUpRight className="w-4 h-4" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={onViewRules}
              className="px-6 py-3.5 rounded-full bg-black/70 hover:bg-white/10 backdrop-blur-md border border-white/20 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <HelpCircle className="w-4 h-4 text-emerald-400" />
              <span>How It Works</span>
            </motion.button>
          </motion.div>
        </div>

        {/* Bottom 5-Milestone Living Kinetic Broadcast Timeline (Zero Generic Boxes) */}
        <div className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-10 pb-10 pt-2">
          <div className="relative pt-4">
            {/* Continuous Horizontal Laser Rail (Desktop) */}
            <div className="pointer-events-none hidden sm:block absolute left-[8%] right-[8%] top-[34px] h-[2px] bg-white/10 overflow-hidden rounded-full">
              {/* Traveling Glowing Energy Comet */}
              <motion.div
                className="h-full w-44 rounded-full bg-gradient-to-r from-transparent via-[#d9ff00] to-emerald-400 shadow-[0_0_18px_#d9ff00]"
                animate={{ x: ["-30%", "560%"] }}
                transition={{ duration: 4.8, repeat: Infinity, ease: "linear" }}
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-y-6 gap-x-3 relative z-10">
              {TIMELINE_MILESTONES.map((m, idx) => {
                const Icon = m.icon
                return (
                  <motion.div
                    key={m.step}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 + idx * 0.08 }}
                    whileHover={{ y: -5 }}
                    className="group flex flex-col items-center text-center cursor-default"
                  >
                    {/* Floating Rotated Diamond Beacon Node */}
                    <div className="relative mb-3.5 flex items-center justify-center">
                      {/* Pulsing Outer Halo synced sequentially across the 5 milestones */}
                      <motion.div
                        aria-hidden="true"
                        animate={{
                          scale: [1, 1.45, 1],
                          opacity: [0.15, 0.7, 0.15],
                        }}
                        transition={{
                          duration: 2.2,
                          repeat: Infinity,
                          repeatDelay: 2.6,
                          delay: idx * 0.85,
                          ease: "easeInOut",
                        }}
                        className="absolute w-11 h-11 rotate-45 rounded-xl bg-gradient-to-br from-[#d9ff00]/40 to-emerald-400/40 blur-md"
                      />

                      {/* Crisp Geometric Diamond Frame */}
                      <motion.div
                        animate={{
                          borderColor: [
                            "rgba(255,255,255,0.16)",
                            "rgba(217,255,0,0.95)",
                            "rgba(52,211,153,0.7)",
                            "rgba(255,255,255,0.16)",
                          ],
                          scale: [1, 1.09, 1],
                        }}
                        transition={{
                          duration: 2.2,
                          repeat: Infinity,
                          repeatDelay: 2.6,
                          delay: idx * 0.85,
                          ease: "easeInOut",
                        }}
                        className="relative w-10 h-10 rotate-45 rounded-xl bg-[#070b10] border-2 flex items-center justify-center shadow-[0_8px_24px_rgba(0,0,0,0.7)] group-hover:border-[#d9ff00] transition-colors"
                      >
                        <Icon className="-rotate-45 w-4 h-4 text-emerald-300 group-hover:text-[#d9ff00] transition-colors" />
                      </motion.div>

                      {/* Floating Step Index Tag */}
                      <span className="absolute -top-2 -right-3 px-1.5 py-0.2 rounded-md bg-[#05070A] border border-white/15 text-[9px] font-mono font-black text-[#d9ff00]">
                        {m.step}
                      </span>
                    </div>

                    {/* Clean Typography Directly Over Video Canvas (No Box!) */}
                    <div className="text-xs sm:text-[13px] font-black uppercase tracking-wide text-white group-hover:text-[#d9ff00] transition-colors">
                      {m.label}
                    </div>
                    <div className="text-[10px] font-mono text-emerald-300/80 mt-0.5 tracking-wider">
                      {m.meta}
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 2. SCROLL-MORPHING METALLIC PRIZE POOL + 3-COLUMN PODIUM          */}
      {/* ================================================================= */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 text-center space-y-10">
        <div className="space-y-4">
          <div className="flex items-center justify-center gap-4">
            <span className="h-px w-16 sm:w-28 bg-gradient-to-r from-transparent to-emerald-400/60" />
            <span className="px-4 py-1 rounded-full bg-gradient-to-r from-emerald-500/20 to-[#d9ff00]/20 border border-emerald-400/40 text-[11px] font-mono font-black uppercase tracking-[0.25em] text-[#d9ff00]">
              Weekly Prize Pool
            </span>
            <span className="h-px w-16 sm:w-28 bg-gradient-to-l from-transparent to-emerald-400/60" />
          </div>

          {/* Oversized Metallic Sweep Display Numeral */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 24 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: true, amount: 0.45 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="relative inline-block"
          >
            <div className="text-6xl sm:text-8xl lg:text-[118px] font-black tracking-[-0.05em] leading-none bg-gradient-to-b from-[#FACC15] via-[#d9ff00] to-emerald-400 bg-clip-text text-transparent drop-shadow-[0_12px_40px_rgba(217,255,0,0.25)]">
              {prizePool.toLocaleString()}
            </div>
            <div className="text-xs sm:text-sm font-mono font-black uppercase tracking-[0.35em] text-emerald-300 mt-2">
              IN-APP STUDIO CREDITS EVERY SUNDAY
            </div>
          </motion.div>

          <p className="text-xs sm:text-sm text-neutral-400 max-w-2xl mx-auto">
            TOP 3 CREATORS WIN EVERY SINGLE WEEK — FUELING 4K VIDEO STUDIO, AI GENERATIONS, PROMPT BOX &amp; LIVE CLASSROOM CREDITS.
          </p>
        </div>

        {/* 3-Column Tilted-to-Aligned Podium Burst Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-end">
          {/* 2nd Place */}
          <motion.div
            initial={{ opacity: 0, y: 28, rotate: -3 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, delay: 0.08 }}
            whileHover={{ y: -6 }}
            className="order-2 md:order-1 rounded-3xl p-6 sm:p-7 bg-[#0b0f17] border border-emerald-500/30 shadow-[0_20px_50px_rgba(0,0,0,0.5)] space-y-3"
          >
            <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[10px] font-mono font-black uppercase tracking-widest">
              2nd Place · Runner-Up
            </span>
            <div className="text-4xl sm:text-5xl font-black text-white tracking-tight">
              {prize2nd.toLocaleString()}
              <span className="text-sm font-mono text-emerald-400 ml-1.5">CR</span>
            </div>
            <p className="text-xs text-neutral-400">2.5× entry return + Featured Creator Hub pin</p>
          </motion.div>

          {/* 1st Place Champion (Elevated Center) */}
          <motion.div
            initial={{ opacity: 0, y: 34, scale: 0.94 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55 }}
            whileHover={{ y: -8 }}
            className="order-1 md:order-2 relative rounded-3xl p-7 sm:p-8 bg-gradient-to-b from-[#131a12] via-[#0d1218] to-[#090c11] border-2 border-[#d9ff00]/65 shadow-[0_24px_70px_rgba(217,255,0,0.16)] space-y-3.5"
          >
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#d9ff00] text-black text-[10px] font-mono font-black uppercase tracking-widest">
              <Trophy className="w-3.5 h-3.5" />
              1st Place · Sunday Champion
            </div>
            <div className="text-5xl sm:text-6xl font-black text-[#d9ff00] tracking-tight">
              {prize1st.toLocaleString()}
              <span className="text-base font-mono text-white ml-1.5">CR</span>
            </div>
            <p className="text-xs text-neutral-300">
              6× return + Homepage Spotlight + Priority Hiring Visibility
            </p>
          </motion.div>

          {/* 3rd Place */}
          <motion.div
            initial={{ opacity: 0, y: 28, rotate: 3 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, delay: 0.14 }}
            whileHover={{ y: -6 }}
            className="order-3 rounded-3xl p-6 sm:p-7 bg-[#0b0f17] border border-amber-400/30 shadow-[0_20px_50px_rgba(0,0,0,0.5)] space-y-3"
          >
            <span className="inline-block px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300 text-[10px] font-mono font-black uppercase tracking-widest">
              3rd Place · Standout
            </span>
            <div className="text-4xl sm:text-5xl font-black text-white tracking-tight">
              {prize3rd.toLocaleString()}
              <span className="text-sm font-mono text-amber-300 ml-1.5">CR</span>
            </div>
            <p className="text-xs text-neutral-400">1.5× entry return + Verified Contest Badge</p>
          </motion.div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 3. AUTO-ADVANCING TABBED VIDEO CRITERIA SLIDESHOW                 */}
      {/* ================================================================= */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="text-[11px] font-mono font-bold uppercase tracking-[0.22em] text-emerald-400">
              How We Pick Winners
            </div>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight uppercase text-white">
              Three Things the Jury Looks At
            </h2>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {JURY_CRITERIA_SLIDES.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setCriteriaIdx(i)}
                className={`px-4 py-2 rounded-full text-xs font-extrabold transition-all cursor-pointer ${
                  criteriaIdx === i
                    ? "bg-[#d9ff00] text-black shadow-[0_0_20px_rgba(217,255,0,0.28)]"
                    : "bg-white/[0.05] text-neutral-300 hover:text-white border border-white/10"
                }`}
              >
                {s.tab}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="p-2 rounded-full bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 text-neutral-300 hover:text-white transition-colors cursor-pointer"
              title={paused ? "Resume slideshow" : "Pause slideshow"}
            >
              {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeCriteria.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.32 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-[2rem] overflow-hidden border border-white/10 bg-[#0b0e15] p-5 sm:p-7 shadow-[0_24px_65px_rgba(0,0,0,0.6)]"
          >
            <div className="lg:col-span-7 relative rounded-2xl overflow-hidden bg-black aspect-video border border-white/10">
              <video
                key={activeCriteria.videoUrl}
                src={activeCriteria.videoUrl}
                poster={activeCriteria.posterUrl}
                autoPlay
                muted
                loop
                playsInline
                className="w-full h-full object-cover"
              />
              <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/75 backdrop-blur-md border border-emerald-400/40 text-[10px] font-mono font-bold text-emerald-300 uppercase">
                {activeCriteria.stat}
              </span>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-center space-y-4 p-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-black uppercase tracking-[0.2em] text-[#d9ff00]">
                <Film className="w-3.5 h-3.5" />
                {activeCriteria.heading}
              </span>
              <h3 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                {activeCriteria.tab}
              </h3>
              <p className="text-sm text-neutral-300 leading-relaxed">{activeCriteria.copy}</p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={onParticipate}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-400 hover:bg-emerald-300 text-black text-xs font-black transition-colors cursor-pointer"
                >
                  <span>Enter This Week&apos;s Brief</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* ================================================================= */}
      {/* 4. INFINITE FILM MARQUEE + CENTER "YOUR REEL HERE" SPOTLIGHT      */}
      {/* ================================================================= */}
      <section className="relative overflow-hidden py-10 space-y-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 text-center space-y-2">
          <div className="text-[11px] font-mono font-bold uppercase tracking-[0.25em] text-emerald-400">
            Celoris Originals &amp; Prompt Box
          </div>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight uppercase text-white">
            Could Your Reel Be Next?
          </h2>
        </div>

        {/* Continuous Horizontal Marquee + Stationary Center Spotlight */}
        <div className="relative py-6">
          <div className="pointer-events-none absolute inset-y-0 left-0 w-24 sm:w-44 bg-gradient-to-r from-[#05070A] to-transparent z-10" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-24 sm:w-44 bg-gradient-to-l from-[#05070A] to-transparent z-10" />

          <motion.div
            className="flex gap-4 w-max"
            animate={{ x: ["0%", "-50%"] }}
            transition={{ duration: 32, ease: "linear", repeat: Infinity }}
          >
            {[...MARQUEE_REELS, ...MARQUEE_REELS].map((reel, idx) => (
              <div
                key={`${reel.title}-${idx}`}
                className="relative w-48 sm:w-56 aspect-[3/4] rounded-3xl overflow-hidden border border-white/10 bg-[#0b0e15] shrink-0 opacity-70"
              >
                <img
                  src={reel.image}
                  alt={reel.title}
                  loading="lazy"
                  className="w-full h-full object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3">
                  <div className="text-[9px] font-mono font-bold uppercase text-emerald-300">
                    {reel.tag}
                  </div>
                  <div className="text-xs font-black text-white truncate">{reel.title}</div>
                </div>
              </div>
            ))}
          </motion.div>

          {/* Fixed Elevated Center "YOUR REEL HERE" Mystery Spotlight */}
          <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none px-4">
            <motion.div
              whileHover={{ scale: 1.04 }}
              className="pointer-events-auto relative w-64 sm:w-72 rounded-3xl p-6 text-center bg-[#080d0b]/95 backdrop-blur-xl border-2 border-[#d9ff00] shadow-[0_0_65px_rgba(217,255,0,0.32)] space-y-4"
            >
              <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-[#d9ff00] to-emerald-400 text-black font-black text-3xl flex items-center justify-center shadow-[0_0_30px_rgba(217,255,0,0.45)]">
                ?
              </div>
              <div>
                <div className="text-[10px] font-mono font-black uppercase tracking-[0.25em] text-emerald-300">
                  Sunday Spotlight Slot
                </div>
                <div className="text-xl font-black text-white mt-1">YOUR REEL HERE</div>
              </div>
              <button
                type="button"
                onClick={onParticipate}
                className="w-full py-2.5 rounded-full bg-[#d9ff00] hover:bg-[#c8eb00] text-black text-xs font-black uppercase tracking-wider transition-colors cursor-pointer"
              >
                Submit Your Entry →
              </button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 5. INTERACTIVE 3D FLIP AWARD CATEGORY CARDS (TAP TO FLIP 180°)    */}
      {/* ================================================================= */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
        <div className="text-center space-y-2">
          <div className="text-[11px] font-mono font-bold uppercase tracking-[0.25em] text-emerald-400">
            Jury Spotlights
          </div>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight uppercase text-white">
            Five Award Categories
          </h2>
          <p className="text-xs font-mono uppercase tracking-widest text-neutral-400">
            Tap any card to flip &amp; see what the jury rewards
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {AWARD_CATEGORIES.map((cat) => {
            const isFlipped = Boolean(flippedIds[cat.id])
            return (
              <div
                key={cat.id}
                onClick={() => toggleFlip(cat.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault()
                    toggleFlip(cat.id)
                  }
                }}
                aria-pressed={isFlipped}
                style={{ perspective: "1200px" }}
                className="h-[310px] cursor-pointer group"
              >
                <motion.div
                  animate={{ rotateY: isFlipped ? 180 : 0 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformStyle: "preserve-3d" }}
                  className="relative w-full h-full"
                >
                  {/* FRONT FACE */}
                  <div
                    style={{ backfaceVisibility: "hidden" }}
                    className="absolute inset-0 rounded-3xl overflow-hidden border border-white/15 group-hover:border-[#d9ff00]/60 bg-[#0b0e15] flex flex-col justify-between p-4 shadow-[0_18px_45px_rgba(0,0,0,0.55)] transition-colors"
                  >
                    <img
                      src={cat.image}
                      alt={cat.title}
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className={`absolute inset-0 bg-gradient-to-t ${cat.accent} opacity-75`} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/25 to-transparent" />

                    <div className="relative z-10 flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-[9.5px] font-mono font-black text-[#d9ff00] uppercase">
                        {cat.reward}
                      </span>
                      <span className="w-7 h-7 rounded-full bg-black/60 backdrop-blur-md border border-white/15 flex items-center justify-center text-white">
                        <RotateCw className="w-3.5 h-3.5" />
                      </span>
                    </div>

                    <div className="relative z-10 space-y-1">
                      <div className="text-lg font-black text-white uppercase tracking-tight">
                        {cat.title}
                      </div>
                      <div className="text-[10px] font-mono text-emerald-300 uppercase tracking-wider">
                        Tap to see criteria
                      </div>
                    </div>
                  </div>

                  {/* BACK FACE */}
                  <div
                    style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                    className="absolute inset-0 rounded-3xl border-2 border-[#d9ff00]/60 bg-[#F3EFE6] text-[#111318] p-5 flex flex-col justify-between shadow-[0_20px_50px_rgba(0,0,0,0.6)]"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#111318] text-[#d9ff00] text-[9.5px] font-mono font-black uppercase">
                          Jury Criteria
                        </span>
                        <Award className="w-4 h-4 text-emerald-700" />
                      </div>
                      <h3 className="text-lg font-black uppercase tracking-tight">{cat.title}</h3>
                      <p className="text-xs text-[#373B42] leading-relaxed font-medium">
                        {cat.criteria}
                      </p>
                    </div>
                    <div className="text-[10px] font-mono font-bold uppercase text-emerald-800 flex items-center gap-1">
                      <RotateCw className="w-3 h-3" /> Tap to flip back
                    </div>
                  </div>
                </motion.div>
              </div>
            )
          })}
        </div>
      </section>

      {/* ================================================================= */}
      {/* 6. STICKY-LEFT / SCROLLING-RIGHT STEPPER + ESSENTIALS BENTO       */}
      {/* ================================================================= */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Sticky Left Column */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
          <div className="text-[11px] font-mono font-bold uppercase tracking-[0.25em] text-emerald-400">
            4-Step Entry Blueprint
          </div>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight uppercase text-white leading-[1.05]">
            How to Enter Your Reel
          </h2>
          <p className="text-sm text-neutral-400 leading-relaxed">
            Every week is a fresh shot at the 5,000-Credit pool. No heavy entry paperwork — build
            in any tool, submit in 60 seconds, and let your craft speak.
          </p>
          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={onParticipate}
              className="px-5 py-3 rounded-full bg-[#d9ff00] hover:bg-[#c8eb00] text-black text-xs font-black uppercase tracking-wider inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <span>Reserve Seat ({entryFee} Cr)</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onViewEntries}
              className="px-5 py-3 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <span>Watch Live Entries</span>
            </button>
          </div>
        </div>

        {/* Scrolling Right Steps with Vertical Dashed Spine */}
        <div className="lg:col-span-7 relative space-y-6 pl-6 sm:pl-8 border-l-2 border-dashed border-emerald-500/30">
          {HOW_TO_ENTER_STEPS.map((step, idx) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.45, delay: idx * 0.05 }}
              className="relative rounded-3xl overflow-hidden border border-white/10 bg-[#0b0e15] p-5 sm:p-6 shadow-[0_18px_45px_rgba(0,0,0,0.45)]"
            >
              {/* Glowing Step Marker on Spine */}
              <span className="absolute -left-[33px] sm:-left-[41px] top-7 w-4 h-4 rounded-full bg-[#d9ff00] border-4 border-[#05070A] shadow-[0_0_16px_rgba(217,255,0,0.8)]" />

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                <div className="sm:col-span-7 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-black text-[#d9ff00]">STEP {step.num}</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[10px] font-mono font-bold text-emerald-300">
                      {step.badge}
                    </span>
                  </div>
                  <h3 className="text-lg font-black text-white">{step.title}</h3>
                  <p className="text-xs text-neutral-400 leading-relaxed">{step.desc}</p>
                </div>
                <div className="sm:col-span-5 aspect-[16/10] rounded-2xl overflow-hidden border border-white/10">
                  <img
                    src={step.image}
                    alt={step.title}
                    loading="lazy"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ================================================================= */}
      {/* 7. QUICK FACTS BENTO — "THE ESSENTIALS"                           */}
      {/* ================================================================= */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="rounded-[2rem] border border-white/10 bg-[#0a0d14] p-6 sm:p-9 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <div className="text-[11px] font-mono font-bold uppercase tracking-[0.25em] text-emerald-400">
                Quick Reference
              </div>
              <h2 className="text-2xl sm:text-3xl font-black uppercase text-white mt-1">
                The Essentials
              </h2>
            </div>
            <button
              type="button"
              onClick={onViewRules}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#d9ff00] hover:underline cursor-pointer"
            >
              <span>Read Full Contest Rules</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5">
            {ESSENTIALS_BENTO.map((item) => (
              <div
                key={item.label}
                className="p-4 sm:p-5 rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:border-emerald-400/35 transition-colors space-y-1"
              >
                <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-400">
                  {item.label}
                </div>
                <div className="text-lg sm:text-xl font-black text-white">{item.value}</div>
                <div className="text-xs text-neutral-400">{item.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
