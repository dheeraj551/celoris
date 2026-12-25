"use client";

import React, { useRef, useState, useEffect } from 'react';
import { motion, useMotionValue, useTransform, animate } from 'framer-motion';
import { ChevronRight, Lock, ExternalLink } from 'lucide-react';

interface LiveMonitorLockScreenProps {
  onUnlock: () => void;
}

const KNOB_SIZE = 38;
const TRACK_PADDING = 4;

export function LiveMonitorLockScreen({ onUnlock }: LiveMonitorLockScreenProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [maxDrag, setMaxDrag] = useState(170);
  const [unlocked, setUnlocked] = useState(false);

  const x = useMotionValue(0);
  const textOpacity = useTransform(x, [0, maxDrag * 0.55], [1, 0]);
  const fillWidth = useTransform(x, (v) => Math.max(KNOB_SIZE, v + KNOB_SIZE));

  useEffect(() => {
    const measure = () => {
      if (!trackRef.current) return;
      const w = trackRef.current.clientWidth;
      setMaxDrag(Math.max(80, w - KNOB_SIZE - TRACK_PADDING * 2));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  const triggerUnlock = () => {
    if (unlocked) return;
    setUnlocked(true);
    animate(x, maxDrag, {
      type: 'spring',
      stiffness: 420,
      damping: 32,
      onComplete: () => {
        onUnlock();
      },
    });
  };

  const handleDragEnd = () => {
    if (x.get() >= maxDrag * 0.58) {
      triggerUnlock();
    } else {
      animate(x, 0, { type: 'spring', stiffness: 500, damping: 32 });
    }
  };

  return (
    <motion.div
      key="live-monitor-lockscreen"
      initial={{ y: 0, opacity: 1 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: '-100%', opacity: 0.25 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="absolute inset-0 z-20 flex flex-col bg-[#05070A] overflow-hidden select-none"
    >
      {/* Full-bleed Live 9:16 Celoris Monitor */}
      <iframe
        src="/live-monitor"
        title="Celoris Live Monitor"
        scrolling="no"
        className="absolute inset-0 w-full h-full border-0 pointer-events-none select-none bg-[#05070A]"
      />

      {/* Top Subtle Open-Full-Screen Pill */}
      <div className="relative z-10 flex items-center justify-end px-3 pt-2 pointer-events-none">
        <a
          href="/live-monitor"
          target="_blank"
          rel="noopener noreferrer"
          title="Open Live Monitor in new tab"
          className="pointer-events-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/55 hover:bg-black/80 backdrop-blur-md border border-white/15 text-[9px] font-bold text-white/80 hover:text-emerald-300 transition-colors"
        >
          <span>Full Screen</span>
          <ExternalLink className="w-2.5 h-2.5" />
        </a>
      </div>

      {/* Bottom Vignette + Interactive Swipe-to-Unlock Slider */}
      <div className="relative z-10 mt-auto px-3 pb-3 pt-10 bg-gradient-to-t from-[#05070A] via-[#05070A]/85 to-transparent">
        <div
          ref={trackRef}
          onClick={(e) => {
            // Allow 1-click unlock if user clicks the right side of the track
            if (!trackRef.current) return;
            const rect = trackRef.current.getBoundingClientRect();
            if (e.clientX - rect.left > KNOB_SIZE + 16) {
              triggerUnlock();
            }
          }}
          className="relative h-[46px] rounded-full bg-white/10 backdrop-blur-xl border border-white/20 shadow-[0_8px_28px_rgba(0,0,0,0.65)] p-1 flex items-center cursor-pointer overflow-hidden"
        >
          {/* Emerald progress trail behind knob */}
          <motion.div
            style={{ width: fillWidth }}
            className="absolute left-1 top-1 bottom-1 rounded-full bg-gradient-to-r from-emerald-500/35 to-emerald-400/20 pointer-events-none"
          />

          {/* Shimmering "Swipe to unlock" prompt */}
          <motion.div
            style={{ opacity: textOpacity }}
            className="absolute inset-0 flex items-center justify-center pl-8 pr-3 pointer-events-none"
          >
            <span className="relative text-[11.5px] font-bold tracking-wide text-white/85 flex items-center gap-1 overflow-hidden">
              <span className="bg-gradient-to-r from-white/50 via-white to-white/50 bg-[length:200%_100%] bg-clip-text text-transparent animate-[celorisShimmer_2.4s_linear_infinite]">
                Swipe to unlock Support
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            </span>
          </motion.div>

          {/* Draggable Slider Thumb */}
          <motion.div
            drag="x"
            dragConstraints={{ left: 0, right: maxDrag }}
            dragElastic={0.04}
            dragMomentum={false}
            style={{ x, width: KNOB_SIZE, height: KNOB_SIZE }}
            onDragEnd={handleDragEnd}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={(e) => {
              e.stopPropagation();
              triggerUnlock();
            }}
            className="relative z-10 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-[#05070A] shadow-[0_0_16px_rgba(16,185,129,0.55)] flex items-center justify-center cursor-grab active:cursor-grabbing shrink-0"
            title="Drag right or click to unlock Celoris Support"
          >
            {unlocked ? (
              <ChevronRight className="w-4.5 h-4.5 stroke-[2.75]" />
            ) : (
              <Lock className="w-4 h-4 stroke-[2.5]" />
            )}
          </motion.div>
        </div>

        <style jsx>{`
          @keyframes celorisShimmer {
            0% {
              background-position: 200% 0;
            }
            100% {
              background-position: -200% 0;
            }
          }
        `}</style>
      </div>
    </motion.div>
  );
}
