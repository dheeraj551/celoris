"use client"

import React, { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Film,
  Flag,
  Flame,
  Heart,
  Link2,
  Loader2,
  Play,
  ShieldCheck,
  Sparkles,
  Trophy,
  Upload,
  Wallet,
  X,
} from "lucide-react"
import { DashboardShell } from "@/components/home-new/DashboardShell"
import { CinematicContestShowcase } from "@/components/contests/CinematicContestShowcase"
import { CreatorReferralCard } from "@/components/referrals/CreatorReferralCard"

interface ContestEntry {
  id: string
  contest_id: string
  user_id: string
  creator_name: string
  creator_handle: string | null
  title: string
  caption: string | null
  media_url: string
  media_source: "upload" | "link"
  thumbnail_url: string | null
  tools_used: string | null
  votes_count: number
  winner_rank: number | null
  credits_awarded: number
  created_at: string
}

interface SundayContest {
  id: string
  slug: string
  code: string
  title: string
  theme: string
  description: string
  entry_fee_credits: number
  prize_pool_credits: number
  prize_1st_credits: number
  prize_2nd_credits: number
  prize_3rd_credits: number
  status: "upcoming" | "open" | "judging" | "finished"
  starts_at: string
  ends_at: string
  cover_media_url: string | null
  cover_media_type: "video" | "image"
  video_length_label: string
  is_featured: boolean
  entries_count: number
  winners: ContestEntry[]
}

const SPOTLIGHT_SLIDES = [
  {
    badgePrimary: "1st Place Reward",
    badgeSecondary: "In-App Credits Only",
    prize: "3,000 CREDITS",
    title: "Weekly Sunday Champion",
    subtitle: "Awarded to the #1 most creative Reel every Sunday night + Featured Spotlight on Celoris.",
    ctaLabel: "Reserve Your Seat",
    mediaUrl: "https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip17.mp4",
  },
  {
    badgePrimary: "2nd Place Reward",
    badgeSecondary: "Skill-Based Judging",
    prize: "1,250 CREDITS",
    title: "Creative Runner-Up",
    subtitle: "2.5x your entry credits back to fuel your next AI videos, Prompt Box tools, and studio runs.",
    ctaLabel: "See Prize Split",
    mediaUrl: "https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip14.mp4",
  },
  {
    badgePrimary: "3rd Place Reward",
    badgeSecondary: "Top 3 Win Every Week",
    prize: "750 CREDITS",
    title: "Community Standout",
    subtitle: "Even 3rd place walks away in profit — built to reward consistency and bold creative experiments.",
    ctaLabel: "View Rules",
    mediaUrl: "https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip15.mp4",
  },
  {
    badgePrimary: "Every Sunday",
    badgeSecondary: "500 Cr Entry Seat",
    prize: "5,000 POOL",
    title: "One Theme. One Week.",
    subtitle: "Spend 500 credits to lock your weekly creator seat. Pure skill showcase — non-withdrawable credits.",
    ctaLabel: "Join This Week",
    mediaUrl: "https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_clip16.mp4",
  },
]

function LaurelIcon({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M21 34C13.5 31 8 24.5 7 16C11.5 16.5 15.5 19.5 17 24C14 19 13 13 15 7.5C19 10.5 21.5 15 21.5 20.5C20.5 16 21.5 11 25 7.5C26.5 12 26 17.5 23.5 22.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M43 34C50.5 31 56 24.5 57 16C52.5 16.5 48.5 19.5 47 24C50 19 51 13 49 7.5C45 10.5 42.5 15 42.5 20.5C43.5 16 42.5 11 39 7.5C37.5 12 38 17.5 40.5 22.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="20" r="3" fill="currentColor" />
    </svg>
  )
}

function formatShortDate(iso: string) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return "Sunday"
  return d.toLocaleDateString("en-US", { month: "short", day: "2-digit" })
}

/**
 * Computes the timestamp (ms) for the upcoming Friday at 12:00 PM IST (UTC+5:30).
 * Always rolls cleanly to the next Friday 12:00 PM IST so the countdown never stalls at 00:00:00:00.
 */
function getNextFridayNoonIstMs(nowMs: number): number {
  const IST_OFFSET_MS = 5.5 * 3600 * 1000
  const istDate = new Date(nowMs + IST_OFFSET_MS)
  const day = istDate.getUTCDay() // 0 = Sun ... 5 = Fri, 6 = Sat
  let daysUntilFriday = (5 - day + 7) % 7

  const targetIst = new Date(istDate.getTime())
  targetIst.setUTCDate(targetIst.getUTCDate() + daysUntilFriday)
  targetIst.setUTCHours(12, 0, 0, 0)

  if (targetIst.getTime() <= istDate.getTime()) {
    targetIst.setUTCDate(targetIst.getUTCDate() + 7)
  }

  return targetIst.getTime() - IST_OFFSET_MS
}

function useFridayNoonCountdown() {
  const [nowMs, setNowMs] = useState<number>(() => Date.now())

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])

  return useMemo(() => {
    const targetMs = getNextFridayNoonIstMs(nowMs)
    const diff = Math.max(0, targetMs - nowMs)
    const totalSec = Math.floor(diff / 1000)
    const days = Math.floor(totalSec / 86400)
    const hours = Math.floor((totalSec % 86400) / 3600)
    const mins = Math.floor((totalSec % 3600) / 60)
    const secs = totalSec % 60
    const pad = (n: number) => String(n).padStart(2, "0")
    return { days: pad(days), hours: pad(hours), mins: pad(mins), secs: pad(secs), ended: false }
  }, [nowMs])
}

export function SundayContestsClient() {
  const [contests, setContests] = useState<SundayContest[]>([])
  const [selectedContestId, setSelectedContestId] = useState<string | null>(null)
  const [entries, setEntries] = useState<ContestEntry[]>([])
  const [signedIn, setSignedIn] = useState(false)
  const [walletBalance, setWalletBalance] = useState<number | null>(null)
  const [votedIds, setVotedIds] = useState<Set<string>>(new Set())
  const [enteredContestIds, setEnteredContestIds] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  // Carousel state (matches Higgsfield's right-side spotlight card)
  const [slideIdx, setSlideIdx] = useState(0)

  // Submit Seat Modal state
  const [submitOpen, setSubmitOpen] = useState(false)
  const [submitContest, setSubmitContest] = useState<SundayContest | null>(null)
  const [mediaMode, setMediaMode] = useState<"upload" | "link">("upload")
  const [reelTitle, setReelTitle] = useState("")
  const [reelCaption, setReelCaption] = useState("")
  const [toolsUsed, setToolsUsed] = useState("Celoris Video Studio")
  const [reelUrl, setReelUrl] = useState("")
  const [uploading, setUploading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [modalError, setModalError] = useState<string | null>(null)
  const [modalSuccess, setModalSuccess] = useState<string | null>(null)

  // Active video preview modal
  const [previewEntry, setPreviewEntry] = useState<ContestEntry | null>(null)
  const [votingEntryId, setVotingEntryId] = useState<string | null>(null)

  const submissionsRef = useRef<HTMLElement | null>(null)
  const rulesRef = useRef<HTMLElement | null>(null)

  const loadContests = async (contestId?: string) => {
    try {
      setErrorMsg(null)
      const query = contestId ? `?contestId=${encodeURIComponent(contestId)}` : ""
      const res = await fetch(`/api/contests${query}`, { cache: "no-store" })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || "Failed to load contests")
      setContests(data.contests || [])
      setSelectedContestId(data.activeContestId || null)
      setEntries(data.entries || [])
      setSignedIn(Boolean(data.signedIn))
      setWalletBalance(typeof data.walletBalance === "number" ? data.walletBalance : null)
      setVotedIds(new Set(data.userVotedEntryIds || []))
      setEnteredContestIds(new Set(data.userEnteredContestIds || []))
    } catch (err: any) {
      setErrorMsg(err?.message || "Could not load Sunday Contests.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadContests()
  }, [])

  // Auto-advance spotlight carousel every 7s
  useEffect(() => {
    const id = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % SPOTLIGHT_SLIDES.length)
    }, 7000)
    return () => window.clearInterval(id)
  }, [])

  const featuredContest = useMemo(() => {
    return (
      contests.find((c) => c.status === "open" && c.is_featured) ||
      contests.find((c) => c.status === "open") ||
      contests[0] ||
      null
    )
  }, [contests])

  const selectedContest = useMemo(() => {
    return contests.find((c) => c.id === selectedContestId) || featuredContest
  }, [contests, selectedContestId, featuredContest])

  const countdown = useFridayNoonCountdown()
  const currentSlide = SPOTLIGHT_SLIDES[slideIdx]

  const openSubmitModal = (contest: SundayContest | null) => {
    if (!contest) return
    setSubmitContest(contest)
    setModalError(null)
    setModalSuccess(null)
    setSubmitOpen(true)
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setModalError(null)

    if (!file.type.startsWith("video/")) {
      setModalError("Please upload an MP4, MOV, or WebM vertical Reel video.")
      return
    }
    if (file.size > 25 * 1024 * 1024) {
      setModalError("Video exceeds 25MB limit. Compress your Reel or paste a public video URL.")
      return
    }

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append("file", file)
      const res = await fetch("/api/social/upload", {
        method: "POST",
        body: formData,
      })
      const data = await res.json()
      if (!res.ok || !data?.url) {
        throw new Error(data?.error || "Upload failed")
      }
      setReelUrl(data.url)
    } catch (err: any) {
      setModalError(err?.message || "Failed to upload video to storage.")
    } finally {
      setUploading(false)
    }
  }

  const handleReserveAndSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!submitContest) return
    setModalError(null)
    setModalSuccess(null)

    if (!signedIn) {
      window.location.href = `/login?redirect=${encodeURIComponent("/community/contests")}`
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch("/api/contests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit",
          contestId: submitContest.id,
          title: reelTitle,
          caption: reelCaption,
          mediaUrl: reelUrl,
          mediaSource: mediaMode,
          toolsUsed,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data?.error || "Could not submit your Reel.")
      }

      setModalSuccess(
        `Seat reserved! ${data.feePaid} credits deducted. Your Reel is now live in ${submitContest.code}.`
      )
      setReelTitle("")
      setReelCaption("")
      setReelUrl("")
      await loadContests(submitContest.id)
      window.setTimeout(() => {
        setSubmitOpen(false)
        submissionsRef.current?.scrollIntoView({ behavior: "smooth" })
      }, 1100)
    } catch (err: any) {
      setModalError(err?.message || "Submission failed. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  const handleVote = async (entryId: string) => {
    if (!signedIn) {
      window.location.href = `/login?redirect=${encodeURIComponent("/community/contests")}`
      return
    }
    setVotingEntryId(entryId)
    try {
      const res = await fetch("/api/contests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "vote", entryId }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || "Could not vote")

      setEntries((prev) =>
        prev.map((item) =>
          item.id === entryId ? { ...item, votes_count: data.votesCount } : item
        )
      )
      setVotedIds((prev) => {
        const next = new Set(prev)
        if (data.voted) next.add(entryId)
        else next.delete(entryId)
        return next
      })
    } catch (err) {
      console.error("Vote error:", err)
    } finally {
      setVotingEntryId(null)
    }
  }

  const handleSelectRow = async (contest: SundayContest) => {
    setSelectedContestId(contest.id)
    await loadContests(contest.id)
    submissionsRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  const alreadyEnteredFeatured = featuredContest
    ? enteredContestIds.has(featuredContest.id)
    : false

  return (
    <DashboardShell>
      <div className="min-h-screen bg-[#05070A] text-white relative overflow-x-clip">
        {/* Persistent Contest Sub-Header Bar (Overview · Live Entries · Rules) */}
        <div className="sticky top-16 z-30 border-b border-white/[0.08] bg-[#070a10]/90 backdrop-blur-xl">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 h-12 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-mono">
              <Trophy className="w-3.5 h-3.5 text-[#d9ff00]" />
              <span className="font-bold text-white hidden sm:inline">Sunday Reel Contest</span>
              <span className="text-neutral-500 hidden md:inline">·</span>
              <span className="text-emerald-400 font-bold hidden md:inline">
                {(featuredContest?.prize_pool_credits || 5000).toLocaleString()} Credits Pool
              </span>
            </div>

            <div className="flex items-center gap-1 sm:gap-2">
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="px-3 py-1 rounded-full text-xs font-bold text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
              >
                Overview
              </button>
              <button
                type="button"
                onClick={() => submissionsRef.current?.scrollIntoView({ behavior: "smooth" })}
                className="px-3 py-1 rounded-full text-xs font-bold text-neutral-300 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer inline-flex items-center gap-1.5"
              >
                <span>Submissions</span>
              </button>
              <button
                type="button"
                onClick={() => rulesRef.current?.scrollIntoView({ behavior: "smooth" })}
                className="px-3 py-1 rounded-full text-xs font-bold text-neutral-300 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
              >
                Rules
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                alreadyEnteredFeatured
                  ? submissionsRef.current?.scrollIntoView({ behavior: "smooth" })
                  : openSubmitModal(featuredContest)
              }
              className="px-3.5 py-1.5 rounded-full bg-[#d9ff00] hover:bg-[#c8eb00] text-black text-[11px] font-black uppercase tracking-wider transition-colors cursor-pointer shrink-0"
            >
              {alreadyEnteredFeatured ? "View Entry" : "Participate"}
            </button>
          </div>
        </div>

        {/* ============================================================
            1. CINEMATIC ANIMATED CONTEST SHOWCASE (6 SIGNATURE SECTIONS)
           ============================================================ */}
        <CinematicContestShowcase
          contestTitle={featuredContest?.title || "Sunday Creative Reel Showdown"}
          contestTheme={
            featuredContest?.theme ||
            "Drop your sharpest 15–60s vertical reel, AI commercial, or visual story"
          }
          prizePool={featuredContest?.prize_pool_credits || 5000}
          prize1st={featuredContest?.prize_1st_credits || 3000}
          prize2nd={featuredContest?.prize_2nd_credits || 1250}
          prize3rd={featuredContest?.prize_3rd_credits || 750}
          entryFee={featuredContest?.entry_fee_credits || 500}
          entriesCount={featuredContest?.entries_count ?? entries.length}
          alreadyEntered={alreadyEnteredFeatured}
          signedIn={signedIn}
          walletBalance={walletBalance}
          countdown={countdown}
          onParticipate={() =>
            alreadyEnteredFeatured
              ? submissionsRef.current?.scrollIntoView({ behavior: "smooth" })
              : openSubmitModal(featuredContest)
          }
          onViewRules={() => rulesRef.current?.scrollIntoView({ behavior: "smooth" })}
          onViewEntries={() => submissionsRef.current?.scrollIntoView({ behavior: "smooth" })}
        />

        {/* Invite 2 Creators → Free 500-Cr Contest Seat */}
        <section className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-10 pb-10">
          <CreatorReferralCard />
        </section>

        {/* ============================================================
            2. LIVE CONTESTS & SUBMISSIONS SHOWCASE GRID
           ============================================================ */}
        <section className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 pb-16 sm:pb-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2.5 mb-2">
                <LaurelIcon className="w-7 h-5 text-emerald-400" />
                <h2 className="text-xl sm:text-2xl font-black tracking-tight uppercase text-white">
                  SUNDAY CONTESTS
                </h2>
              </div>
              <p className="text-sm text-zinc-400 max-w-xl">
                Real creative showdowns for AI reels, brand ads, and short-form storytelling — reserve your seat, drop your best Reel, and win Celoris credits.
              </p>
            </div>
            <button
              type="button"
              onClick={() => rulesRef.current?.scrollIntoView({ behavior: "smooth" })}
              className="self-start sm:self-auto text-xs font-semibold text-zinc-400 hover:text-emerald-300 transition-colors underline underline-offset-4 cursor-pointer"
            >
              How scoring & credits work →
            </button>
          </div>

          {errorMsg && (
            <div className="mb-6 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* LEFT: Featured Active Sunday Contest Card (8 cols, ~540px tall) */}
            <div className="lg:col-span-8 relative min-h-[500px] sm:min-h-[540px] rounded-[28px] border border-white/[0.09] bg-[#0A0E14] overflow-hidden flex flex-col justify-between p-6 sm:p-10 group">
              {/* Subtle architectural background clock/countdown outline motif */}
              <div
                aria-hidden="true"
                className="pointer-events-none select-none absolute -right-8 top-1/2 -translate-y-1/2 font-mono font-black text-[150px] sm:text-[210px] leading-none tracking-tighter text-transparent opacity-[0.09]"
                style={{ WebkitTextStroke: "1.5px rgba(16,185,129,0.65)" }}
              >
                {countdown.days}:{countdown.hours}
              </div>

              {/* Ambient emerald/yellow glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "radial-gradient(circle at 18% 20%, rgba(16,185,129,0.18), transparent 46%), radial-gradient(circle at 85% 85%, rgba(250,204,21,0.12), transparent 44%)",
                }}
              />

              {/* Top Row: Live Status + Countdown */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-xs font-bold uppercase tracking-wider">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>{featuredContest?.code || "SRC#01"} · LIVE THIS SUNDAY</span>
                </div>

                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/55 border border-white/[0.1] backdrop-blur-md text-xs font-mono text-zinc-200">
                  <Clock className="w-3.5 h-3.5 text-[#FACC15]" />
                  <span>
                    {countdown.ended
                      ? "JUDGING IN PROGRESS"
                      : `${countdown.days}D : ${countdown.hours}H : ${countdown.mins}M : ${countdown.secs}S`}
                  </span>
                </div>
              </div>

              {/* Center Hero Typography & Prize */}
              <div className="relative z-10 my-8">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-400 mb-2">
                  CELORIS SUNDAY REEL SHOWDOWN
                </p>
                <h3 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-[1.05] max-w-2xl">
                  {featuredContest?.title || "Cinematic AI Brand Reel"}
                </h3>
                <p className="mt-3 text-sm sm:text-base text-zinc-400 max-w-xl leading-relaxed">
                  {featuredContest?.description ||
                    "Direct a scroll-stopping vertical Reel (15-60s). Top 3 creators win 5,000 non-withdrawable Celoris credits."}
                </p>

                {/* Prize Highlight Block */}
                <div className="mt-6 inline-flex flex-wrap items-center gap-3 sm:gap-5 px-5 py-3.5 rounded-2xl bg-black/50 border border-white/[0.08] backdrop-blur-md">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                      WEEKLY CREDIT POOL
                    </div>
                    <div className="text-2xl sm:text-3xl font-black tracking-tight text-[#FACC15] font-mono">
                      {"{"}
                      {(featuredContest?.prize_pool_credits || 5000).toLocaleString()} CREDITS
                      {"}"}
                    </div>
                  </div>
                  <div className="hidden sm:block h-9 w-px bg-white/[0.1]" />
                  <div className="flex items-center gap-3 text-xs">
                    <div className="px-2.5 py-1 rounded-lg bg-[#FACC15]/15 border border-[#FACC15]/30 text-[#FACC15] font-bold">
                      1ST · {(featuredContest?.prize_1st_credits || 3000).toLocaleString()}
                    </div>
                    <div className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-bold">
                      2ND · {(featuredContest?.prize_2nd_credits || 1250).toLocaleString()}
                    </div>
                    <div className="px-2.5 py-1 rounded-lg bg-white/[0.07] border border-white/[0.12] text-zinc-200 font-bold">
                      3RD · {(featuredContest?.prize_3rd_credits || 750).toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Row: Metadata Stats + CTAs */}
              <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-5 pt-4 border-t border-white/[0.08]">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                  <div>
                    <span className="text-zinc-500">ENTRY SEAT: </span>
                    <span className="text-white font-bold">
                      {featuredContest?.entry_fee_credits || 500} CREDITS
                    </span>
                  </div>
                  <div>
                    <span className="text-zinc-500">REEL LENGTH: </span>
                    <span className="text-white font-bold">
                      {featuredContest?.video_length_label || "15-60 S"}
                    </span>
                  </div>
                  <div>
                    <span className="text-zinc-500">ENTRIES: </span>
                    <span className="text-emerald-400 font-bold">
                      {featuredContest?.entries_count ?? 0} LIVE
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={loading || !featuredContest || alreadyEnteredFeatured}
                    onClick={() => openSubmitModal(featuredContest)}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#FACC15] hover:bg-[#fde047] disabled:bg-emerald-500/20 disabled:text-emerald-300 disabled:border disabled:border-emerald-500/35 text-black font-black text-sm tracking-tight transition-all shadow-[0_0_25px_rgba(250,204,21,0.3)] cursor-pointer disabled:cursor-default"
                  >
                    {alreadyEnteredFeatured ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        Seat Reserved
                      </>
                    ) : (
                      <>
                        <Flame className="w-4 h-4" />
                        Reserve Seat (500 Cr)
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => submissionsRef.current?.scrollIntoView({ behavior: "smooth" })}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-white text-black hover:bg-zinc-200 font-bold text-sm transition-colors cursor-pointer"
                  >
                    Watch Submissions
                  </button>
                </div>
              </div>
            </div>

            {/* RIGHT: Full-Bleed Spotlight & Rewards Carousel Card (4 cols, ~540px tall) */}
            <div className="lg:col-span-4 relative min-h-[500px] sm:min-h-[540px] rounded-[28px] border border-white/[0.09] bg-[#0A0E14] overflow-hidden flex flex-col justify-between p-6">
              {/* Full-bleed looping showcase video from Celoris R2 */}
              <video
                key={currentSlide.mediaUrl}
                src={currentSlide.mediaUrl}
                autoPlay
                loop
                muted
                playsInline
                className="absolute inset-0 w-full h-full object-cover opacity-80 transition-opacity duration-500"
              />
              {/* Bottom-up dark scrim */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#05070A] via-[#05070A]/65 to-black/30"
              />

              {/* Top-left frosted status pills */}
              <div className="relative z-10 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/55 border border-white/[0.12] backdrop-blur-md text-[11px] font-semibold text-white">
                  <Flag className="w-3 h-3 text-emerald-400" />
                  {currentSlide.badgePrimary}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/55 border border-white/[0.12] backdrop-blur-md text-[11px] font-semibold text-white">
                  <Trophy className="w-3 h-3 text-[#FACC15]" />
                  {currentSlide.badgeSecondary}
                </span>
              </div>

              {/* Bottom content + Carousel Controls */}
              <div className="relative z-10 flex flex-col gap-4">
                <div>
                  <div className="inline-flex items-center gap-2 text-[#FACC15] font-black text-xl sm:text-2xl tracking-tight mb-1.5">
                    <LaurelIcon className="w-7 h-5 text-emerald-400 shrink-0" />
                    <span>{currentSlide.prize}</span>
                  </div>
                  <h3 className="text-xl font-black text-white leading-snug">
                    {currentSlide.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-zinc-300 leading-relaxed">
                    {currentSlide.subtitle}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => openSubmitModal(featuredContest)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-black hover:bg-zinc-200 text-xs font-bold transition-colors cursor-pointer"
                  >
                    {currentSlide.ctaLabel}
                  </button>

                  {/* Circular prev/next + elongated active dot indicator */}
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 mr-1">
                      {SPOTLIGHT_SLIDES.map((_, i) => (
                        <button
                          key={i}
                          type="button"
                          aria-label={`Go to slide ${i + 1}`}
                          onClick={() => setSlideIdx(i)}
                          className={`h-1.5 rounded-full transition-all cursor-pointer ${
                            i === slideIdx
                              ? "w-5 bg-[#FACC15]"
                              : "w-1.5 bg-white/35 hover:bg-white/60"
                          }`}
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      aria-label="Previous highlight"
                      onClick={() =>
                        setSlideIdx(
                          (prev) => (prev - 1 + SPOTLIGHT_SLIDES.length) % SPOTLIGHT_SLIDES.length
                        )
                      }
                      className="w-8 h-8 rounded-full bg-black/60 hover:bg-black/90 border border-white/15 flex items-center justify-center text-white transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next highlight"
                      onClick={() => setSlideIdx((prev) => (prev + 1) % SPOTLIGHT_SLIDES.length)}
                      className="w-8 h-8 rounded-full bg-black/60 hover:bg-black/90 border border-white/15 flex items-center justify-center text-white transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            3. WEEKLY CHALLENGES TABLE (Higgsfield 5-column layout)
           ============================================================ */}
        <section className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 pb-20">
          <div className="mb-6">
            <div className="flex items-center gap-2.5 mb-2">
              <Sparkles className="w-5 h-5 text-[#FACC15]" />
              <h2 className="text-xl sm:text-2xl font-black tracking-tight uppercase text-white">
                WEEKLY CHALLENGES
              </h2>
            </div>
            <p className="text-sm text-zinc-400">
              One theme, every Sunday. Spend 500 credits for your seat — Top 3 creators share 5,000 Celoris credits.
            </p>
          </div>

          <div className="rounded-3xl border border-white/[0.08] bg-[#080B10] overflow-hidden">
            {/* Table Header */}
            <div className="hidden md:grid md:grid-cols-12 gap-4 px-6 py-3.5 border-b border-white/[0.08] text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              <div className="col-span-5">Challenge</div>
              <div className="col-span-2">Prize pool</div>
              <div className="col-span-1 text-center">Entries</div>
              <div className="col-span-2">Winners</div>
              <div className="col-span-2 text-right">Action</div>
            </div>

            {loading ? (
              <div className="py-16 flex items-center justify-center gap-2 text-sm text-zinc-400">
                <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                Loading Sunday challenges...
              </div>
            ) : (
              <div className="divide-y divide-white/[0.07]">
                {contests.map((contest) => {
                  const isOpen = contest.status === "open"
                  const isUpcoming = contest.status === "upcoming"
                  const isFinished = contest.status === "finished"
                  const isSelected = selectedContest?.id === contest.id
                  const userEntered = enteredContestIds.has(contest.id)

                  return (
                    <div
                      key={contest.id}
                      onClick={() => handleSelectRow(contest)}
                      className={`grid grid-cols-1 md:grid-cols-12 gap-4 items-center px-5 sm:px-6 py-5 transition-colors cursor-pointer ${
                        isSelected ? "bg-emerald-500/[0.05]" : "hover:bg-white/[0.025]"
                      }`}
                    >
                      {/* Col 1: Thumbnail + Title + Status */}
                      <div className="md:col-span-5 flex items-center gap-4 min-w-0">
                        <div className="relative w-28 sm:w-32 aspect-video rounded-xl overflow-hidden bg-zinc-900 border border-white/[0.08] shrink-0">
                          {contest.cover_media_url ? (
                            <video
                              src={contest.cover_media_url}
                              muted
                              loop
                              playsInline
                              autoPlay={isOpen}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-zinc-600">
                              <Film className="w-5 h-5" />
                            </div>
                          )}
                          {isOpen && (
                            <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-emerald-500 text-black text-[9px] font-black uppercase">
                              LIVE
                            </span>
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="text-[11px] font-mono font-bold text-emerald-400">
                              {contest.code}
                            </span>
                            <span className="text-[11px] text-zinc-500">·</span>
                            <span
                              className={`text-[11px] font-semibold ${
                                isOpen
                                  ? "text-emerald-300"
                                  : isUpcoming
                                  ? "text-[#FACC15]"
                                  : "text-zinc-500"
                              }`}
                            >
                              {isOpen
                                ? `Open until ${formatShortDate(contest.ends_at)}`
                                : isUpcoming
                                ? `Starts ${formatShortDate(contest.starts_at)}`
                                : `Finished ${formatShortDate(contest.ends_at)}`}
                            </span>
                          </div>
                          <h3 className="text-sm sm:text-base font-bold text-white truncate">
                            {contest.title}
                          </h3>
                          <p className="text-xs text-zinc-400 truncate mt-0.5">{contest.theme}</p>
                        </div>
                      </div>

                      {/* Col 2: Prize Pool */}
                      <div className="md:col-span-2 flex md:block items-center justify-between">
                        <span className="md:hidden text-xs text-zinc-500">Prize pool</span>
                        <div>
                          <div
                            className={`text-sm font-black font-mono ${
                              isOpen ? "text-white" : "text-zinc-400"
                            }`}
                          >
                            {contest.prize_pool_credits.toLocaleString()} CREDITS
                          </div>
                          <div className="text-[11px] text-zinc-500">
                            {contest.entry_fee_credits} Cr seat
                          </div>
                        </div>
                      </div>

                      {/* Col 3: Entries */}
                      <div className="hidden md:block md:col-span-1 text-center font-mono text-sm font-bold text-zinc-300">
                        {contest.entries_count}
                      </div>

                      {/* Col 4: Winners / 1ST 2ND 3RD Laurels */}
                      <div className="hidden md:flex md:col-span-2 items-center gap-2">
                        {isFinished && contest.winners.length > 0 ? (
                          contest.winners.slice(0, 3).map((w) => (
                            <div
                              key={w.id}
                              title={`${w.creator_name} — #${w.winner_rank}`}
                              className="w-12 aspect-video rounded-md overflow-hidden border border-[#FACC15]/40 bg-zinc-900"
                            >
                              <video
                                src={w.media_url}
                                muted
                                playsInline
                                className="w-full h-full object-cover"
                              />
                            </div>
                          ))
                        ) : (
                          <>
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#FACC15]/10 border border-[#FACC15]/25 text-[10px] font-black text-[#FACC15]">
                              1ST
                            </span>
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-[10px] font-black text-emerald-300">
                              2ND
                            </span>
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/[0.06] border border-white/[0.1] text-[10px] font-black text-zinc-300">
                              3RD
                            </span>
                          </>
                        )}
                      </div>

                      {/* Col 5: CTA Pill */}
                      <div
                        className="md:col-span-2 flex md:justify-end"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {isOpen ? (
                          <button
                            type="button"
                            onClick={() => openSubmitModal(contest)}
                            className={`w-full md:w-auto px-4 py-2 rounded-full text-xs font-black transition-all cursor-pointer ${
                              userEntered
                                ? "bg-emerald-500/15 border border-emerald-400/35 text-emerald-300"
                                : "bg-[#FACC15] hover:bg-[#fde047] text-black shadow-[0_0_18px_rgba(250,204,21,0.25)]"
                            }`}
                          >
                            {userEntered ? "Seat Reserved ✓" : "Join challenge"}
                          </button>
                        ) : isUpcoming ? (
                          <span className="w-full md:w-auto text-center px-4 py-2 rounded-full bg-white/[0.05] border border-white/[0.09] text-xs font-semibold text-zinc-400">
                            Next Sunday
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSelectRow(contest)}
                            className="w-full md:w-auto px-4 py-2 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.1] text-xs font-bold text-white transition-colors cursor-pointer"
                          >
                            See all winners
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </section>

        {/* ============================================================
            4. LIVE SUBMISSIONS & COMMUNITY VOTING ARENA
           ============================================================ */}
        <section
          ref={submissionsRef}
          className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 pb-20"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <Award className="w-5 h-5 text-emerald-400" />
                <h2 className="text-xl sm:text-2xl font-black tracking-tight uppercase text-white">
                  {selectedContest ? `${selectedContest.code} SUBMISSIONS` : "SUBMISSIONS"}
                </h2>
              </div>
              <p className="text-sm text-zinc-400">
                Watch creator Reels and cast your community vote. Final Top 3 = 50% Community Votes + 50% Celoris Jury.
              </p>
            </div>

            {selectedContest?.status === "open" && (
              <button
                type="button"
                onClick={() => openSubmitModal(selectedContest)}
                className="self-start sm:self-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                Submit Your Reel (500 Cr)
              </button>
            )}
          </div>

          {entries.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-white/[0.12] bg-[#080B10] px-6 py-14 text-center">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400 mx-auto mb-4">
                <Film className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white">
                The Stage Is Open for {selectedContest?.code || "This Sunday"}
              </h3>
              <p className="mt-2 text-sm text-zinc-400 max-w-md mx-auto">
                Be the first creator to claim a 500-credit seat and set the benchmark for this week&apos;s{" "}
                <span className="text-[#FACC15] font-semibold">5,000-credit</span> reward pool.
              </p>
              {selectedContest?.status === "open" && (
                <button
                  type="button"
                  onClick={() => openSubmitModal(selectedContest)}
                  className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FACC15] hover:bg-[#fde047] text-black font-black text-sm transition-colors cursor-pointer"
                >
                  <Flame className="w-4 h-4" />
                  Claim Seat #1 (500 Cr)
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {entries.map((entry, idx) => {
                const hasVoted = votedIds.has(entry.id)
                const isDirectVideo =
                  entry.media_source === "upload" ||
                  /\.(mp4|webm|mov)(\?.*)?$/i.test(entry.media_url) ||
                  entry.media_url.startsWith("https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/")

                return (
                  <div
                    key={entry.id}
                    className="group rounded-2xl border border-white/[0.08] bg-[#0A0E14] overflow-hidden flex flex-col hover:border-emerald-500/40 transition-all"
                  >
                    {/* 9:16 Vertical Reel Preview */}
                    <div
                      onClick={() => setPreviewEntry(entry)}
                      className="relative aspect-[9/14] bg-black overflow-hidden cursor-pointer"
                    >
                      {isDirectVideo ? (
                        <video
                          src={entry.media_url}
                          muted
                          loop
                          playsInline
                          onMouseEnter={(e) => e.currentTarget.play().catch(() => {})}
                          onMouseLeave={(e) => e.currentTarget.pause()}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-emerald-950/50 to-black">
                          <ExternalLink className="w-8 h-8 text-emerald-400 mb-3" />
                          <span className="text-xs font-semibold text-zinc-200">
                            External Reel Submission
                          </span>
                          <span className="text-[11px] text-zinc-400 mt-1">Click to watch</span>
                        </div>
                      )}

                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/25 pointer-events-none" />

                      {/* Rank / Top Badge */}
                      <div className="absolute top-3 left-3 flex items-center gap-1.5">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-black backdrop-blur-md ${
                            entry.winner_rank === 1 || idx === 0
                              ? "bg-[#FACC15] text-black"
                              : "bg-black/65 border border-white/15 text-white"
                          }`}
                        >
                          {entry.winner_rank ? `WINNER #${entry.winner_rank}` : `#${idx + 1}`}
                        </span>
                      </div>

                      {/* Play overlay */}
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                        <div className="w-12 h-12 rounded-full bg-black/70 border border-white/20 flex items-center justify-center text-white">
                          <Play className="w-5 h-5 fill-white ml-0.5" />
                        </div>
                      </div>

                      {/* Bottom creator info */}
                      <div className="absolute bottom-3 left-3 right-3">
                        <h3 className="text-sm font-bold text-white line-clamp-1">{entry.title}</h3>
                        <p className="text-[11px] text-zinc-300 truncate">
                          by {entry.creator_name}
                          {entry.creator_handle ? ` (@${entry.creator_handle})` : ""}
                        </p>
                      </div>
                    </div>

                    {/* Footer: Tools + Vote button */}
                    <div className="p-3.5 flex items-center justify-between gap-2 border-t border-white/[0.06]">
                      <span className="text-[11px] text-zinc-400 truncate">
                        {entry.tools_used || "Celoris Creator"}
                      </span>

                      <button
                        type="button"
                        disabled={votingEntryId === entry.id}
                        onClick={() => handleVote(entry.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                          hasVoted
                            ? "bg-emerald-500/20 border border-emerald-400/45 text-emerald-300"
                            : "bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-white"
                        }`}
                      >
                        <Heart
                          className={`w-3.5 h-3.5 ${hasVoted ? "fill-emerald-400 text-emerald-400" : ""}`}
                        />
                        <span>{entry.votes_count}</span>
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* ============================================================
            5. HOW IT WORKS & SKILL-BASED RULES STRIP
           ============================================================ */}
        <section
          ref={rulesRef}
          className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 pb-24"
        >
          <div className="rounded-3xl border border-white/[0.08] bg-[#080B10] p-6 sm:p-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-emerald-400 mb-1.5">
                  TRANSPARENT FORMAT
                </p>
                <h2 className="text-xl sm:text-2xl font-black text-white">
                  How Sunday Creative Contests Work
                </h2>
              </div>
              <p className="text-xs text-zinc-400 max-w-md">
                This is a skill-based creative showcase — never a lottery. Rewards are non-withdrawable Celoris credits usable exclusively across Celoris studios & tools.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="rounded-2xl bg-white/[0.025] border border-white/[0.07] p-5">
                <div className="text-xs font-mono font-bold text-[#FACC15] mb-2">01 · RESERVE SEAT</div>
                <h3 className="text-base font-bold text-white mb-1.5">500 Credits = 1 Weekly Seat</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Lock your creator seat for the active Sunday theme using 500 Celoris credits and upload your original 15–60s vertical Reel.
                </p>
              </div>

              <div className="rounded-2xl bg-white/[0.025] border border-white/[0.07] p-5">
                <div className="text-xs font-mono font-bold text-emerald-400 mb-2">02 · SKILL JUDGING</div>
                <h3 className="text-base font-bold text-white mb-1.5">50% Community + 50% Jury</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Share your Reel to rally community votes while the Celoris Creative Jury scores storytelling, editing craft, pacing, and originality.
                </p>
              </div>

              <div className="rounded-2xl bg-white/[0.025] border border-white/[0.07] p-5">
                <div className="text-xs font-mono font-bold text-[#FACC15] mb-2">03 · TOP 3 CREDITS</div>
                <h3 className="text-base font-bold text-white mb-1.5">5,000 In-App Credits Awarded</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Every Sunday night, Top 3 creators receive 3,000 / 1,250 / 750 Celoris credits directly in their wallet to power future creations on Celoris.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            SUBMIT REEL & RESERVE 500-CREDIT SEAT MODAL
           ============================================================ */}
        {submitOpen && submitContest && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className="w-full max-w-lg rounded-3xl border border-white/[0.12] bg-[#0A0E14] p-6 sm:p-7 shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <span className="text-[11px] font-mono font-bold text-emerald-400 uppercase">
                    {submitContest.code} · RESERVE CREATOR SEAT
                  </span>
                  <h3 className="text-xl font-black text-white mt-0.5">{submitContest.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSubmitOpen(false)}
                  className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-center text-zinc-300 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Wallet summary bar */}
              <div className="mb-5 rounded-2xl bg-black/50 border border-white/[0.08] p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] text-zinc-400">Seat Entry Fee</div>
                  <div className="text-base font-black text-[#FACC15] font-mono">
                    {submitContest.entry_fee_credits} CREDITS
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] text-zinc-400">Your Wallet</div>
                  {signedIn ? (
                    <div
                      className={`text-base font-black font-mono ${
                        (walletBalance ?? 0) >= submitContest.entry_fee_credits
                          ? "text-emerald-400"
                          : "text-red-400"
                      }`}
                    >
                      {Math.floor(walletBalance ?? 0).toLocaleString()} CREDITS
                    </div>
                  ) : (
                    <Link
                      href={`/login?redirect=${encodeURIComponent("/community/contests")}`}
                      className="text-xs font-bold text-emerald-400 underline"
                    >
                      Sign in to check balance
                    </Link>
                  )}
                </div>
              </div>

              {signedIn && (walletBalance ?? 0) < submitContest.entry_fee_credits && (
                <div className="mb-4 rounded-xl bg-[#FACC15]/10 border border-[#FACC15]/30 px-4 py-3 text-xs text-[#FACC15] flex items-center justify-between gap-3">
                  <span>You need at least {submitContest.entry_fee_credits} credits to reserve a seat.</span>
                  <Link
                    href="/pricing"
                    className="shrink-0 px-3 py-1.5 rounded-full bg-[#FACC15] text-black font-black"
                  >
                    Top Up
                  </Link>
                </div>
              )}

              <form onSubmit={handleReserveAndSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Reel Title *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    maxLength={100}
                    value={reelTitle}
                    onChange={(e) => setReelTitle(e.target.value)}
                    placeholder="e.g. Cyberpunk Espresso Commercial in 30s"
                    className="w-full rounded-xl bg-black/60 border border-white/[0.12] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-emerald-400"
                  />
                </div>

                {/* Upload vs Link Toggle */}
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Your Creative Reel *
                  </label>
                  <div className="grid grid-cols-2 gap-2 mb-2.5">
                    <button
                      type="button"
                      onClick={() => setMediaMode("upload")}
                      className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        mediaMode === "upload"
                          ? "bg-emerald-500/15 border-emerald-400/45 text-emerald-300"
                          : "bg-white/[0.03] border-white/[0.08] text-zinc-400"
                      }`}
                    >
                      <Upload className="w-3.5 h-3.5" />
                      Upload MP4 (R2)
                    </button>
                    <button
                      type="button"
                      onClick={() => setMediaMode("link")}
                      className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        mediaMode === "link"
                          ? "bg-emerald-500/15 border-emerald-400/45 text-emerald-300"
                          : "bg-white/[0.03] border-white/[0.08] text-zinc-400"
                      }`}
                    >
                      <Link2 className="w-3.5 h-3.5" />
                      Paste Reel URL
                    </button>
                  </div>

                  {mediaMode === "upload" ? (
                    <div className="rounded-xl border border-dashed border-white/[0.16] bg-black/40 p-4 text-center">
                      <input
                        type="file"
                        accept="video/mp4,video/quicktime,video/webm"
                        onChange={handleFileUpload}
                        className="block w-full text-xs text-zinc-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-emerald-500 file:text-black hover:file:bg-emerald-400 cursor-pointer"
                      />
                      {uploading && (
                        <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-emerald-300">
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          Uploading Reel to Celoris R2...
                        </div>
                      )}
                      {reelUrl && !uploading && (
                        <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-emerald-400 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Video ready for submission
                        </div>
                      )}
                    </div>
                  ) : (
                    <input
                      type="url"
                      required
                      value={reelUrl}
                      onChange={(e) => setReelUrl(e.target.value)}
                      placeholder="https://www.instagram.com/reel/... or direct .mp4 URL"
                      className="w-full rounded-xl bg-black/60 border border-white/[0.12] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-emerald-400"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Tools / Workflow Used
                  </label>
                  <input
                    type="text"
                    value={toolsUsed}
                    onChange={(e) => setToolsUsed(e.target.value)}
                    placeholder="e.g. Celoris Video Studio, CapCut, Motion Swap"
                    className="w-full rounded-xl bg-black/60 border border-white/[0.12] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Creative Note (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={reelCaption}
                    onChange={(e) => setReelCaption(e.target.value)}
                    placeholder="Share your concept, prompt idea, or editing breakdown..."
                    className="w-full rounded-xl bg-black/60 border border-white/[0.12] px-3.5 py-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-emerald-400 resize-none"
                  />
                </div>

                {modalError && (
                  <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-3.5 py-2.5 text-xs text-red-200">
                    {modalError}
                  </div>
                )}
                {modalSuccess && (
                  <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/35 px-3.5 py-2.5 text-xs text-emerald-200">
                    {modalSuccess}
                  </div>
                )}

                <p className="text-[11px] text-zinc-500 leading-relaxed">
                  Confirming deducts <strong className="text-zinc-300">{submitContest.entry_fee_credits} credits</strong> to reserve your seat. Top 3 creators win{" "}
                  <strong className="text-zinc-300">
                    {submitContest.prize_1st_credits.toLocaleString()} / {submitContest.prize_2nd_credits.toLocaleString()} / {submitContest.prize_3rd_credits.toLocaleString()}
                  </strong>{" "}
                  non-withdrawable in-app Celoris credits.
                </p>

                <button
                  type="submit"
                  disabled={submitting || uploading || !reelUrl}
                  className="w-full py-3 rounded-full bg-[#FACC15] hover:bg-[#fde047] disabled:opacity-50 text-black font-black text-sm transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Reserving Seat...
                    </>
                  ) : (
                    <>
                      <Flame className="w-4 h-4" />
                      Confirm & Reserve Seat ({submitContest.entry_fee_credits} Credits)
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ============================================================
            REEL LIGHTBOX PREVIEW MODAL
           ============================================================ */}
        {previewEntry && (
          <div
            onClick={() => setPreviewEntry(null)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl border border-white/[0.12] bg-[#0A0E14] overflow-hidden shadow-2xl"
            >
              <div className="relative aspect-[9/14] bg-black">
                {previewEntry.media_source === "upload" ||
                /\.(mp4|webm|mov)(\?.*)?$/i.test(previewEntry.media_url) ||
                previewEntry.media_url.startsWith("https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/") ? (
                  <video
                    src={previewEntry.media_url}
                    controls
                    autoPlay
                    playsInline
                    className="w-full h-full object-contain bg-black"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
                    <ExternalLink className="w-10 h-10 text-emerald-400 mb-3" />
                    <p className="text-sm text-zinc-300 mb-4">Open this creator&apos;s Reel link:</p>
                    <a
                      href={previewEntry.media_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-5 py-2.5 rounded-full bg-[#FACC15] text-black font-black text-xs"
                    >
                      Watch External Reel
                    </a>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setPreviewEntry(null)}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/70 border border-white/15 flex items-center justify-center text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h4 className="text-sm font-bold text-white truncate">{previewEntry.title}</h4>
                  <p className="text-xs text-zinc-400 truncate">by {previewEntry.creator_name}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleVote(previewEntry.id)}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold cursor-pointer ${
                    votedIds.has(previewEntry.id)
                      ? "bg-emerald-500 text-black"
                      : "bg-white/[0.08] hover:bg-white/[0.15] text-white"
                  }`}
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${votedIds.has(previewEntry.id) ? "fill-black" : ""}`}
                  />
                  <span>Vote ({previewEntry.votes_count})</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  )
}
