"use client";

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Copy, Check, ArrowUpRight, Sparkles } from 'lucide-react';

interface ShowcaseItem {
  id: string;
  num: string;
  label: string;
  title: string;
  model: string;
  ratio: string;
  image: string;
  promptLines: Array<{ num: string; key: string; value: string }>;
  fullPrompt: string;
}

const SHOWCASES: ShowcaseItem[] = [
  {
    id: 'leave-a-blank',
    num: '01',
    label: 'Tactile Poster',
    title: 'Leave a Blank — Physical Flat-Lay Poster',
    model: 'Nano Banana / Gemini',
    ratio: '4:5 Editorial',
    image: '/api/social/media/promptbox_img15.png',
    promptLines: [
      { num: '01', key: 'format', value: 'vertical 4:5 physical flat-lay poster' },
      { num: '02', key: 'subject', value: 'cream-paper calendar over pale lilac quilt' },
      { num: '03', key: 'detail', value: '1 square cut out + stray paper fiber' },
      { num: '04', key: 'lighting', value: 'diagonal morning light across cutout' },
      { num: '05', key: 'copy', value: '"LEAVE A BLANK" · "REST BELONGS IN YOUR DAY."' },
    ],
    fullPrompt:
      'Create one vertical 4:5 English-language poster about making room for rest. Build the artwork as a physical flat lay. Use a large cream-paper calendar laid over a pale lilac quilt, with one square cut out to reveal the fabric underneath...',
  },
  {
    id: 'midnight-muse',
    num: '02',
    label: 'Dark Editorial',
    title: 'Midnight Muse — Luxury Magazine Cover',
    model: 'Nano Banana / Gemini',
    ratio: '4:5 · 8K Studio',
    image: '/api/social/media/promptbox_img14.jpg',
    promptLines: [
      { num: '01', key: 'style', value: 'ultra-realistic luxury dark studio editorial' },
      { num: '02', key: 'wardrobe', value: 'off-shoulder black velvet couture gown' },
      { num: '03', key: 'lighting', value: 'warm directional key light + subtle rim' },
      { num: '04', key: 'optics', value: '85mm f/1.4 · natural pores · rich blacks' },
      { num: '05', key: 'type', value: 'serif "MIDNIGHT MUSE" in negative space' },
    ],
    fullPrompt:
      'Create an ultra-realistic, high-fashion editorial portrait photographed in a luxurious dark cinematic studio. Off-shoulder black velvet gown, warm directional key light, 85mm f/1.4 portrait lens, refined high-fashion serif typography...',
  },
  {
    id: 'bowers-wilkins',
    num: '03',
    label: 'Luxury Ad',
    title: 'Bowers & Wilkins — Minimalist Campaign',
    model: 'Nano Banana / Gemini',
    ratio: '3:4 · Commercial',
    image: '/api/social/media/promptbox_img12.png',
    promptLines: [
      { num: '01', key: 'concept', value: 'high-key all-white minimalist 3:4 ad' },
      { num: '02', key: 'product', value: 'white over-ear headphones · brushed silver' },
      { num: '03', key: 'backdrop', value: 'ivory studio + pale silver sound-wave rings' },
      { num: '04', key: 'lighting', value: 'soft diffused high-key · 85mm crisp focus' },
      { num: '05', key: 'headline', value: '"HEAR EVERY DETAIL." · Bowers & Wilkins' },
    ],
    fullPrompt:
      'Create a luxury vertical 3:4 advertising poster for Bowers & Wilkins wireless over-ear headphones, clean all-white minimalist concept, pale silver concentric sound-wave rings, 85mm high-key studio lighting...',
  },
];

export function HeroPromptReveal() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [splitPercent, setSplitPercent] = useState(48);
  const [isInteracting, setIsInteracting] = useState(false);
  const [copied, setCopied] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);

  const active = SHOWCASES[activeIndex];

  // Gentle GPU-friendly auto-sweep when idle (zero scroll listeners)
  useEffect(() => {
    if (isInteracting) return;
    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = (now - start) / 1000;
      // Smooth sine wave between 34% and 60%
      const next = 47 + Math.sin(elapsed * 0.75) * 13;
      setSplitPercent(next);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isInteracting, activeIndex]);

  const updateFromClientX = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPercent(Math.max(8, Math.min(92, pct)));
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    setIsInteracting(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  const handleCopyPrompt = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard?.writeText(active.fullPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="w-full flex flex-col gap-3.5 select-none">
      {/* Main Interactive Split-Screen Frame */}
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onMouseEnter={() => setIsInteracting(true)}
        onMouseLeave={() => {
          if (!isDraggingRef.current) setIsInteracting(false);
        }}
        className="relative w-full aspect-[4/3] sm:aspect-[16/11] rounded-2xl overflow-hidden bg-[#070A0F] border border-emerald-500/25 shadow-[0_24px_70px_rgba(0,0,0,0.75),0_0_40px_rgba(16,185,129,0.10)] cursor-ew-resize touch-none group"
      >
        {/* RIGHT / BASE LAYER: Finished 8K Output Artwork */}
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0.4, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.4 }}
            transition={{ duration: 0.35 }}
            className="absolute inset-0 bg-[#05070A]"
          >
            {/* Subtle blurred ambient backdrop so 4:5 / 3:4 posters fill cleanly with zero awkward crop */}
            <img
              src={active.image}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-35"
            />
            <img
              src={active.image}
              alt={active.title}
              className="relative z-10 w-full h-full object-contain p-2 sm:p-3 drop-shadow-[0_14px_34px_rgba(0,0,0,0.85)]"
            />
          </motion.div>
        </AnimatePresence>

        {/* Top-Right Badge: 8K OUTPUT */}
        <div className="absolute top-3 right-3 z-20 pointer-events-none flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/15 text-[10px] font-mono font-bold tracking-wider text-white uppercase">
          <Sparkles className="w-3 h-3 text-[#FACC15]" />
          <span>8K Output</span>
        </div>

        {/* LEFT / CLIPPED LAYER: Raw Prompt Studio Blueprint */}
        <div
          style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
          className="absolute inset-0 z-10 bg-[#070B10] flex flex-col justify-between p-4 sm:p-5 overflow-hidden"
        >
          {/* Architectural Grid Pattern */}
          <div
            className="absolute inset-0 opacity-25 pointer-events-none"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(16,185,129,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(16,185,129,0.14) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />

          {/* Top Row: RAW PROMPT Badge + Model Tag */}
          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[10px] font-mono font-bold tracking-wider text-emerald-300 uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Raw Prompt
            </span>
            <span className="text-[10px] font-mono text-neutral-400 hidden sm:inline">
              {active.model} · {active.ratio}
            </span>
          </div>

          {/* Code-Style Prompt Card */}
          <div className="relative z-10 my-auto rounded-xl bg-[#0B1119]/95 border border-white/10 shadow-2xl p-3.5 sm:p-4 font-mono text-[11px] sm:text-xs leading-relaxed">
            <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-white/10">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
                <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/70" />
                <span className="ml-1.5 text-[10px] text-neutral-400 truncate max-w-[150px] sm:max-w-none">
                  {active.id}.prompt
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyPrompt}
                onPointerDown={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/5 hover:bg-emerald-500/20 border border-white/10 hover:border-emerald-400/40 text-[10px] text-neutral-300 hover:text-emerald-300 transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className="space-y-1.5">
              {active.promptLines.map((line) => (
                <div key={line.num} className="flex items-start gap-2.5">
                  <span className="text-neutral-600 select-none shrink-0">{line.num}</span>
                  <div className="min-w-0">
                    <span className="text-emerald-400">{line.key}</span>
                    <span className="text-neutral-500">: </span>
                    <span className="text-neutral-200">{line.value}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Helper */}
          <div className="relative z-10 flex items-center justify-between text-[10px] font-mono text-neutral-400">
            <span>Drag slider to compare →</span>
            <Link
              href="/prompt-box"
              onPointerDown={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-semibold"
            >
              <span>Open Prompt Box</span>
              <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Glowing Vertical Emerald Scanner Line + Draggable Handle */}
        <div
          style={{ left: `${splitPercent}%` }}
          className="absolute top-0 bottom-0 z-30 -translate-x-1/2 pointer-events-none flex items-center justify-center"
        >
          {/* Vertical Laser Beam */}
          <div className="w-[2px] h-full bg-gradient-to-b from-emerald-300 via-emerald-400 to-emerald-300 shadow-[0_0_16px_rgba(16,185,129,0.95),0_0_32px_rgba(16,185,129,0.55)]" />

          {/* Circular Handle */}
          <div className="absolute w-9 h-9 rounded-full bg-[#0B1119]/95 border-2 border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.65)] flex items-center justify-center text-emerald-300 transition-transform group-hover:scale-110">
            <ChevronLeft className="w-3.5 h-3.5 -mr-0.5" />
            <ChevronRight className="w-3.5 h-3.5 -ml-0.5" />
          </div>
        </div>
      </div>

      {/* Bottom 3-Pill Showcase Switcher */}
      <div className="flex flex-wrap items-center justify-center lg:justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {SHOWCASES.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveIndex(idx);
                  setIsInteracting(false);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer border ${
                  isActive
                    ? 'bg-emerald-500/15 border-emerald-400/60 text-white shadow-[0_0_18px_rgba(16,185,129,0.22)]'
                    : 'bg-white/[0.04] border-white/[0.10] text-neutral-400 hover:text-white hover:bg-white/[0.08]'
                }`}
              >
                <span className={`font-mono text-[10px] font-bold ${isActive ? 'text-emerald-400' : 'text-neutral-500'}`}>
                  {item.num}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <Link
          href="/prompt-box"
          className="text-[11px] font-mono text-neutral-400 hover:text-emerald-400 inline-flex items-center gap-1 transition-colors"
        >
          <span>30+ Free Prompts</span>
          <ArrowUpRight className="w-3 h-3" />
        </Link>
      </div>
    </div>
  );
}
