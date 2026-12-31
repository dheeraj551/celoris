"use client";

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeftRight, Copy, Check, ArrowUpRight } from 'lucide-react';

interface EditorialPlate {
  id: string;
  issue: string;
  label: string;
  title: string;
  subtitle: string;
  format: string;
  image: string;
  swatches: Array<{ hex: string; name: string }>;
  notes: Array<{ label: string; text: string }>;
  fullPrompt: string;
}

const PLATES: EditorialPlate[] = [
  {
    id: 'skyline-street-editorial',
    issue: '01',
    label: 'Skyline Editorial',
    title: 'Skyline Perspective',
    subtitle: 'Extreme low-angle street-fashion editorial in a glass skyscraper plaza.',
    format: '2:3 STREET EDITORIAL',
    image: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_img16.jpg',
    swatches: [
      { hex: '#38BDF8', name: 'Sky Glass' },
      { hex: '#D6C7B2', name: 'Warm Sand' },
      { hex: '#18181B', name: 'Carbon Frame' },
    ],
    notes: [
      { label: 'Camera', text: 'Extreme low-angle wide lens looking up through glass skyscrapers and open sky.' },
      { label: 'Foreground', text: 'Oversized forced-perspective sunglasses held toward lens reflecting the skyline.' },
      { label: 'Styling', text: 'Naturally curly hair, relaxed sand cargo trousers, streetwear sneakers, crisp daylight.' },
    ],
    fullPrompt:
      'Ultra-realistic street-fashion editorial photograph captured from an extreme low-angle perspective in a futuristic urban plaza surrounded by modern glass skyscrapers. A stylish young woman with naturally curly hair crouches confidently near the camera, creating a bold and dynamic composition.',
  },
  {
    id: 'midnight-muse',
    issue: '02',
    label: 'Midnight Muse',
    title: 'Midnight Muse',
    subtitle: 'Dark-studio luxury fashion portrait framed for magazine print.',
    format: '4:5 MAGAZINE COVER',
    image: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_img14.jpg',
    swatches: [
      { hex: '#141312', name: 'Studio Velvet' },
      { hex: '#C89E72', name: 'Warm Key' },
      { hex: '#E4DEC9', name: 'Ivory Type' },
    ],
    notes: [
      { label: 'Optics', text: '85mm f/1.4 portrait framing with natural skin texture, fine hair strands, and rich blacks.' },
      { label: 'Lighting', text: 'Single warm directional key light with subtle rim separation against matte shadow.' },
      { label: 'Layout', text: 'Subject positioned left; clean negative space reserved for refined serif titling.' },
    ],
    fullPrompt:
      'Create an ultra-realistic, high-fashion editorial portrait photographed in a luxurious dark cinematic studio. Off-shoulder black velvet gown, warm directional key light, 85mm f/1.4 portrait lens, refined high-fashion serif typography.',
  },
  {
    id: 'bowers-wilkins',
    issue: '03',
    label: 'Bowers & Wilkins',
    title: 'Hear Every Detail',
    subtitle: 'High-key monochrome studio campaign for reference audio.',
    format: '3:4 COMMERCIAL PRINT',
    image: 'https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/social/promptbox_img12.png',
    swatches: [
      { hex: '#F7F6F2', name: 'Pure Ivory' },
      { hex: '#C9CCD1', name: 'Brushed Silver' },
      { hex: '#2B2C2E', name: 'Charcoal' },
    ],
    notes: [
      { label: 'Framing', text: 'Intimate three-quarter close-up; eyes gently closed, fingertips resting on earcup.' },
      { label: 'Lighting', text: 'Diffused high-key white-on-white separation keeping leather and metal razor-sharp.' },
      { label: 'Typography', text: 'Wide-spaced thin charcoal sans-serif headline paired with quiet bottom wordmark.' },
    ],
    fullPrompt:
      'Create a luxury vertical 3:4 advertising poster for Bowers & Wilkins wireless over-ear headphones, clean all-white minimalist concept, pale silver concentric sound-wave rings, diffused high-key 85mm studio lighting.',
  },
];

export function HeroPromptReveal() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [splitPercent, setSplitPercent] = useState(38);
  const [isInteracting, setIsInteracting] = useState(false);
  const [copied, setCopied] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const plate = PLATES[activeIndex];

  // Slow, calm editorial drift when untouched
  useEffect(() => {
    if (isInteracting) return;
    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const t = (now - start) / 1000;
      // Gentle sweep that keeps most of the artwork visible (22% to 46%)
      setSplitPercent(34 + Math.sin(t * 0.55) * 12);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isInteracting, activeIndex]);

  const updateSplit = useCallback((clientX: number) => {
    if (!frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPercent(Math.max(4, Math.min(96, pct)));
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    setIsInteracting(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    updateSplit(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateSplit(e.clientX);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard?.writeText(plate.fullPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="w-full max-w-[440px] mx-auto lg:ml-auto lg:mr-0 flex flex-col gap-3.5 select-none">
      {/* Full-Bleed 4:5 Editorial Gallery Frame */}
      <div
        ref={frameRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onMouseEnter={() => setIsInteracting(true)}
        onMouseLeave={() => {
          if (!draggingRef.current) setIsInteracting(false);
        }}
        className="relative w-full aspect-[4/5] rounded-2xl overflow-hidden bg-[#0E0F11] border border-white/15 shadow-[0_28px_80px_rgba(0,0,0,0.75)] cursor-ew-resize touch-none group"
      >
        {/* BASE LAYER: 100% Full-Bleed Unobstructed Finished Artwork */}
        <AnimatePresence mode="wait">
          <motion.img
            key={plate.id}
            src={plate.image}
            alt={plate.title}
            initial={{ opacity: 0.35, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.35 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="absolute inset-0 w-full h-full object-cover"
          />
        </AnimatePresence>

        {/* Subtle bottom gradient for quiet plate title on the artwork side */}
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/65 via-black/20 to-transparent pointer-events-none" />
        <div className="absolute bottom-3.5 right-4 z-10 pointer-events-none text-right">
          <p className="text-[10px] tracking-[0.2em] uppercase text-white/75 font-medium">
            {plate.format}
          </p>
        </div>

        {/* CLIPPED LEFT LAYER: Tactile Warm-Paper Art Direction Brief */}
        <div
          style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
          className="absolute inset-0 z-10 bg-[#F3EFE6] text-[#171717] flex flex-col justify-between p-6 sm:p-7"
        >
          {/* Top Editorial Folio */}
          <div className="flex items-center justify-between border-b border-[#171717]/15 pb-3">
            <span className="text-[10px] tracking-[0.22em] uppercase font-semibold text-[#171717]/60">
              Art Direction · {plate.issue}
            </span>
            <span className="text-[10px] tracking-[0.16em] uppercase font-medium text-[#171717]/50">
              Celoris Studio
            </span>
          </div>

          {/* Editorial Title & Art Direction Notes */}
          <div className="my-auto py-4 space-y-5">
            <div>
              <h3
                style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
                className="text-3xl sm:text-[34px] leading-[1.08] tracking-tight font-normal text-[#121212]"
              >
                {plate.title}
              </h3>
              <p className="mt-2 text-xs sm:text-[13px] leading-relaxed text-[#171717]/65 max-w-[280px]">
                {plate.subtitle}
              </p>
            </div>

            {/* Structured Studio Notes (No code syntax, no terminal dots) */}
            <div className="space-y-3 border-t border-[#171717]/12 pt-4">
              {plate.notes.map((n) => (
                <div key={n.label} className="grid grid-cols-12 gap-2 text-[11.5px] leading-snug">
                  <span className="col-span-4 uppercase tracking-[0.12em] text-[9.5px] font-semibold text-[#171717]/50 pt-0.5">
                    {n.label}
                  </span>
                  <span className="col-span-8 text-[#171717]/85 font-normal">
                    {n.text}
                  </span>
                </div>
              ))}
            </div>

            {/* Color Swatches sampled from the artwork */}
            <div className="flex items-center gap-4 pt-1">
              {plate.swatches.map((s) => (
                <div key={s.name} className="flex items-center gap-1.5">
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                    style={{ backgroundColor: s.hex }}
                  />
                  <span className="text-[10px] text-[#171717]/60 font-medium">{s.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Clean Actions */}
          <div className="flex items-center justify-between border-t border-[#171717]/15 pt-3">
            <button
              type="button"
              onClick={handleCopy}
              onPointerDown={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-[#171717] hover:text-emerald-800 transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Direction Copied' : 'Copy Direction'}</span>
            </button>

            <Link
              href="/prompt-box"
              onPointerDown={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#171717]/70 hover:text-[#171717] transition-colors"
            >
              <span>Full Brief</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Clean 1px Hairline Divider + Minimal Matte Handle */}
        <div
          style={{ left: `${splitPercent}%` }}
          className="absolute top-0 bottom-0 z-20 -translate-x-1/2 pointer-events-none flex items-center justify-center"
        >
          <div className="w-px h-full bg-white/85 shadow-[0_0_8px_rgba(0,0,0,0.45)]" />
          <div className="absolute w-8 h-8 rounded-full bg-[#121316]/90 backdrop-blur-md border border-white/40 shadow-[0_4px_18px_rgba(0,0,0,0.5)] flex items-center justify-center text-white transition-transform group-hover:scale-110">
            <ArrowLeftRight className="w-3.5 h-3.5 stroke-[1.75]" />
          </div>
        </div>
      </div>

      {/* Contact-Sheet Thumbnail Selector */}
      <div className="flex items-center justify-between gap-3 pt-0.5">
        <div className="flex items-center gap-2.5">
          {PLATES.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveIndex(idx);
                  setIsInteracting(false);
                }}
                className={`group flex items-center gap-2 pr-2.5 py-1 pl-1 rounded-lg transition-all cursor-pointer border ${
                  isActive
                    ? 'bg-white/[0.08] border-white/25 text-white'
                    : 'bg-transparent border-transparent text-neutral-400 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                <img
                  src={item.image}
                  alt={item.label}
                  className={`w-7 h-9 rounded object-cover transition-opacity ${
                    isActive ? 'opacity-100 ring-1 ring-white/40' : 'opacity-55 group-hover:opacity-90'
                  }`}
                />
                <div className="text-left hidden sm:block">
                  <span className="block text-[9px] tracking-[0.16em] uppercase text-neutral-500 font-semibold">
                    {item.issue}
                  </span>
                  <span className="block text-[11px] font-medium leading-tight">
                    {item.label}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <Link
          href="/prompt-box"
          className="text-[11px] font-medium text-neutral-400 hover:text-white inline-flex items-center gap-1 transition-colors shrink-0"
        >
          <span>Archive</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
