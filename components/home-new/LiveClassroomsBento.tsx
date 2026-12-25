"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, ShieldCheck, Video, Users, MousePointer2 } from 'lucide-react';
import { LazyLoopVideo, SHOWCASE_MEDIA } from './ShowcaseMedia';

interface ClassroomSession {
  id: string;
  tab: string;
  topic: string;
  mentor: string;
  format: string;
  boardTitle: string;
  boardItems: string[];
  badge: string;
  cursorPath: { x: number[]; y: number[] };
}

const SESSIONS: ClassroomSession[] = [
  {
    id: 'reels',
    tab: 'Reels Editing',
    topic: 'Short-Form Pacing & Color Grade',
    mentor: 'Live Studio Critique',
    format: '1-on-1 · Screen Share',
    boardTitle: 'Timeline Breakdown',
    boardItems: ['00:02 Hook cut on beat', '−16 dB ambient bed duck', '9:16 safe-zone framing'],
    badge: 'Unlocks Reels Editor Gigs',
    cursorPath: { x: [18, 128, 72, 18], y: [22, 44, 70, 22] },
  },
  {
    id: 'python',
    tab: 'Python & AI',
    topic: 'Applied Python & Automation',
    mentor: 'Interactive Code Room',
    format: 'Small Cohort · Whiteboard',
    boardTitle: 'Live Architecture',
    boardItems: ['API workflow & webhooks', 'Data cleaning pipeline', 'Portfolio project review'],
    badge: 'Certified Skill Track',
    cursorPath: { x: [120, 32, 95, 120], y: [26, 62, 34, 26] },
  },
  {
    id: 'excel',
    tab: 'Excel Mastery',
    topic: 'Advanced Excel & Dashboards',
    mentor: 'Direct Mentor Desk',
    format: '1-on-1 · Live Sheet',
    boardTitle: 'Formula Walkthrough',
    boardItems: ['XLOOKUP + Pivot automation', 'Executive KPI modeling', 'Real client case study'],
    badge: 'Job-Ready Assessment',
    cursorPath: { x: [36, 134, 60, 36], y: [64, 24, 48, 64] },
  },
];

export function LiveClassroomsBento() {
  const [activeIdx, setActiveIdx] = useState(0);
  const session = SESSIONS[activeIdx];

  return (
    <div className="flex flex-col justify-between h-full">
      <div>
        {/* Minimal Editorial Eyebrow */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/[0.08]">
          <span className="text-[10px] tracking-[0.22em] uppercase font-semibold text-neutral-400">
            Live Classrooms
          </span>
          <span className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.14em] uppercase font-semibold text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            0% Commission
          </span>
        </div>

        {/* Crisp Editorial Headline */}
        <h3 className="text-2xl sm:text-[28px] font-semibold text-white tracking-tight leading-[1.15] mb-2">
          Live mentorship,{' '}
          <span
            style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
            className="italic font-normal text-[#F3EFE6]"
          >
            built for real work.
          </span>
        </h3>
        <p className="text-neutral-400 text-xs sm:text-[13px] leading-relaxed mb-4">
          1-on-1 rooms and small cohorts with live screen-share, interactive whiteboard, and verified certifications that unlock Job Center roles.
        </p>

        {/* Interactive Room Switcher Tabs */}
        <div className="flex items-center gap-1.5 mb-3">
          {SESSIONS.map((s, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all cursor-pointer border ${
                  active
                    ? 'bg-[#F3EFE6] text-[#0B0D10] border-[#F3EFE6] font-semibold'
                    : 'bg-white/[0.03] text-neutral-400 border-white/[0.08] hover:text-white hover:bg-white/[0.07]'
                }`}
              >
                {s.tab}
              </button>
            );
          })}
        </div>

        {/* Interactive Live Classroom Stage (Video + Floating Live Whiteboard Card) */}
        <div className="relative rounded-xl overflow-hidden border border-white/[0.12] bg-[#07090C] aspect-[16/10] mb-4">
          {/* Background Live Mentor Video */}
          <LazyLoopVideo
            src={`${SHOWCASE_MEDIA}classroom-live-loop.mp4`}
            poster={`${SHOWCASE_MEDIA}classroom-live-loop.jpg`}
            className="absolute inset-0 w-full h-full object-cover opacity-55"
            style={{ objectPosition: '60% 30%' }}
          />
          <div className="absolute inset-0 bg-gradient-to-tr from-[#07090C]/95 via-[#07090C]/60 to-transparent pointer-events-none" />

          {/* Top-Left Live Room Metadata */}
          <div className="absolute top-3 left-3 z-10 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-black/70 backdrop-blur-md border border-white/15 text-[10px] font-medium text-white">
              <Video className="w-3 h-3 text-emerald-400" />
              {session.mentor}
            </span>
          </div>

          {/* Floating Interactive Whiteboard Overlay */}
          <div className="absolute inset-x-3 bottom-3 z-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={session.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className="relative rounded-lg bg-[#0B0F14]/90 backdrop-blur-xl border border-white/15 p-3 shadow-2xl overflow-hidden"
              >
                {/* Animated Mentor Pointer gliding over the live board */}
                <motion.div
                  animate={{ x: session.cursorPath.x, y: session.cursorPath.y }}
                  transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute top-0 left-0 z-20 pointer-events-none flex items-center gap-1"
                >
                  <MousePointer2 className="w-3.5 h-3.5 text-emerald-400 fill-emerald-400/30" />
                  <span className="px-1.5 py-0.5 rounded bg-emerald-500 text-[#05070A] text-[8px] font-bold uppercase tracking-wider">
                    Mentor
                  </span>
                </motion.div>

                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[10px] uppercase tracking-[0.16em] text-neutral-400 font-semibold">
                    {session.boardTitle}
                  </span>
                  <span className="text-[10px] text-[#FACC15] font-medium">
                    {session.badge}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                  {session.boardItems.map((item, i) => (
                    <div
                      key={item}
                      className="px-2 py-1.5 rounded bg-white/[0.04] border border-white/[0.07] text-[10.5px] text-neutral-200 leading-tight"
                    >
                      <span className="text-emerald-400 font-mono mr-1">0{i + 1}</span>
                      {item}
                    </div>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Clean 2-Column Proof Strip */}
        <div className="grid grid-cols-2 gap-3 py-3 border-t border-white/[0.08] text-[11px]">
          <div className="flex items-center gap-2 text-neutral-300">
            <Users className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Direct 1-on-1 &amp; Small Batches</span>
          </div>
          <div className="flex items-center gap-2 text-neutral-300">
            <ShieldCheck className="w-3.5 h-3.5 text-[#FACC15] shrink-0" />
            <span>Verified Certificates</span>
          </div>
        </div>
      </div>

      {/* High-Contrast Editorial CTA */}
      <div className="pt-3 border-t border-white/[0.08]">
        <Link
          href="/classrooms"
          className="w-full inline-flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#F3EFE6] hover:bg-emerald-400 text-[#0B0D10] font-semibold text-xs sm:text-sm transition-colors cursor-pointer group"
        >
          <span>Enter Live Classrooms</span>
          <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>
    </div>
  );
}
