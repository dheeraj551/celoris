"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { usePathname } from "next/navigation";
import { Volume2, VolumeX, X } from "lucide-react";

interface SparkleParticle {
  x: number;
  y: number;
  size: number;
  speedY: number;
  driftAmp: number;
  driftFreq: number;
  phase: number;
  opacity: number;
  twinkleSpeed: number;
  color: string;
  isStar: boolean;
}

interface FireworkRocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  trail: { x: number; y: number }[];
}

interface FireworkSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  size: number;
  color: string;
  twinkle: boolean;
}

const EXCLUDED_PREFIXES = [
  "/video-studio",
  "/photolite",
  "/vio-studio",
  "/motion-swap",
  "/admin",
  "/exam",
  "/live-monitor",
  "/interviews",
];

// Celoris 2027 Celebration Palette: Champagne Gold, Electric Lime, Emerald Mint, Warm Amber, Pearl Ivory
const CELEBRATION_COLORS = [
  "#FDE68A", // champagne gold
  "#FACC15", // bright gold
  "#d9ff00", // celoris lime
  "#34D399", // emerald mint
  "#10B981", // celoris emerald
  "#FFF7ED", // pearl ivory
  "#FBBF24", // warm amber
];

// Midnight 2027 IST: 2027-01-01 00:00:00+05:30
const NEW_YEAR_2027_MS = new Date("2027-01-01T00:00:00+05:30").getTime();

function formatCountdown(msRemaining: number) {
  const totalSec = Math.max(0, Math.floor(msRemaining / 1000));
  const hours = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return {
    h: String(hours).padStart(2, "0"),
    m: String(mins).padStart(2, "0"),
    s: String(secs).padStart(2, "0"),
  };
}

export function NewYear2027Overlay() {
  const pathname = usePathname();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const launchSaluteRef = useRef<((count?: number) => void) | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const burstStopTimerRef = useRef<number | null>(null);
  const midnightFiredRef = useRef(false);

  const [mounted, setMounted] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [fxEnabled, setFxEnabled] = useState(true);
  const [sfxPlaying, setSfxPlaying] = useState(false);
  const [msLeft, setMsLeft] = useState<number>(() =>
    Math.max(0, NEW_YEAR_2027_MS - Date.now())
  );

  const isExcluded = EXCLUDED_PREFIXES.some((prefix) =>
    pathname?.startsWith(prefix)
  );

  useEffect(() => {
    setMounted(true);
    try {
      if (sessionStorage.getItem("celoris_2027_banner_hidden") === "1") {
        setBannerDismissed(true);
      }
      const refCode = new URLSearchParams(window.location.search).get("ref");
      if (refCode && refCode.length > 8) {
        localStorage.setItem("celoris_pending_ref", refCode);
      }
    } catch {}
  }, []);

  // Reusable HTML5 Audio helper for the 2027 fireworks SFX
  const getAudio = useCallback(() => {
    if (typeof window === "undefined") return null;
    if (!audioRef.current) {
      const audio = new Audio("https://pub-a19583d5027d482797bb1e91aa4a6c32.r2.dev/sfx/fireworks-2027.mp3");
      audio.preload = "auto";
      audio.volume = 0.5;
      audio.addEventListener("ended", () => {
        if (!audio.loop) setSfxPlaying(false);
      });
      audioRef.current = audio;
    }
    return audioRef.current;
  }, []);

  const playFireworkBurstSfx = useCallback(
    (durationMs = 6500) => {
      const audio = getAudio();
      if (!audio) return;
      if (burstStopTimerRef.current) {
        window.clearTimeout(burstStopTimerRef.current);
        burstStopTimerRef.current = null;
      }
      // If continuous ambient loop is already playing, let it keep playing smoothly
      if (!audio.paused && audio.loop) return;
      audio.loop = false;
      audio.volume = 0.55;
      try {
        audio.currentTime = 0;
      } catch {}
      audio
        .play()
        .then(() => {
          setSfxPlaying(true);
          burstStopTimerRef.current = window.setTimeout(() => {
            if (audioRef.current && !audioRef.current.loop) {
              audioRef.current.pause();
              setSfxPlaying(false);
            }
          }, durationMs);
        })
        .catch(() => {
          // Autoplay blocked prior to user gesture — silently ignore
        });
    },
    [getAudio]
  );

  const toggleAmbientSfx = useCallback(() => {
    const audio = getAudio();
    if (!audio) return;
    if (burstStopTimerRef.current) {
      window.clearTimeout(burstStopTimerRef.current);
      burstStopTimerRef.current = null;
    }
    if (sfxPlaying && !audio.paused) {
      audio.pause();
      audio.loop = false;
      setSfxPlaying(false);
    } else {
      audio.loop = true;
      audio.volume = 0.42;
      audio
        .play()
        .then(() => setSfxPlaying(true))
        .catch(() => setSfxPlaying(false));
    }
  }, [getAudio, sfxPlaying]);

  // Clean up audio if user navigates to an excluded workspace (e.g. /video-studio or /exam)
  useEffect(() => {
    if (isExcluded && audioRef.current) {
      audioRef.current.pause();
      audioRef.current.loop = false;
      setSfxPlaying(false);
    }
  }, [isExcluded]);

  useEffect(() => {
    return () => {
      if (burstStopTimerRef.current) window.clearTimeout(burstStopTimerRef.current);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // Live 1-second ticker for the 2027 IST countdown & automatic midnight grand finale
  useEffect(() => {
    if (isExcluded) return;
    const update = () => {
      const remaining = Math.max(0, NEW_YEAR_2027_MS - Date.now());
      setMsLeft(remaining);
      if (remaining === 0 && !midnightFiredRef.current) {
        midnightFiredRef.current = true;
        launchSaluteRef.current?.(6);
        playFireworkBurstSfx(14000);
      }
    };
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [isExcluded, playFireworkBurstSfx]);

  // Canvas animation loop: drifting champagne/emerald sparkles + aerial fireworks
  useEffect(() => {
    if (isExcluded || !fxEnabled || typeof window === "undefined") return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });

    const sparkleCount = width < 768 ? 24 : 46;
    const sparkles: SparkleParticle[] = Array.from({ length: sparkleCount }, () => {
      const depth = Math.random();
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        size: 1.2 + depth * 2.4,
        speedY: 0.18 + depth * 0.45,
        driftAmp: 0.2 + depth * 0.45,
        driftFreq: 0.008 + Math.random() * 0.012,
        phase: Math.random() * Math.PI * 2,
        opacity: 0.25 + depth * 0.55,
        twinkleSpeed: 0.03 + Math.random() * 0.05,
        color: CELEBRATION_COLORS[Math.floor(Math.random() * CELEBRATION_COLORS.length)],
        isStar: Math.random() < 0.35,
      };
    });

    const rockets: FireworkRocket[] = [];
    const sparks: FireworkSpark[] = [];

    const spawnRocket = (customX?: number) => {
      const margin = Math.max(60, width * 0.12);
      const startX =
        customX ?? margin + Math.random() * Math.max(100, width - margin * 2);
      const targetY = height * (0.14 + Math.random() * 0.24);
      const color =
        CELEBRATION_COLORS[Math.floor(Math.random() * CELEBRATION_COLORS.length)];
      rockets.push({
        x: startX,
        y: height + 10,
        vx: (Math.random() - 0.5) * 1.4,
        vy: -(8.5 + Math.random() * 3.2),
        targetY,
        color,
        trail: [],
      });
    };

    const explodeRocket = (rocket: FireworkRocket) => {
      const particleCount = width < 768 ? 26 : 42;
      const secondaryColor =
        CELEBRATION_COLORS[Math.floor(Math.random() * CELEBRATION_COLORS.length)];
      for (let i = 0; i < particleCount; i++) {
        const angle = (Math.PI * 2 * i) / particleCount + (Math.random() - 0.5) * 0.18;
        const speed = 1.6 + Math.random() * 3.8;
        sparks.push({
          x: rocket.x,
          y: rocket.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.015 + Math.random() * 0.014,
          size: 1.4 + Math.random() * 1.8,
          color: i % 3 === 0 ? secondaryColor : rocket.color,
          twinkle: Math.random() < 0.45,
        });
      }
    };

    launchSaluteRef.current = (count = 3) => {
      for (let i = 0; i < count; i++) {
        window.setTimeout(() => {
          const frac = (i + 1) / (count + 1);
          spawnRocket(width * (0.15 + frac * 0.7));
        }, i * 240);
      }
    };

    // Launch a subtle welcoming firework 1.2s after first load
    const welcomeTimer = window.setTimeout(() => {
      spawnRocket(width * 0.25);
      window.setTimeout(() => spawnRocket(width * 0.75), 350);
    }, 1200);

    let rafId = 0;
    let tick = 0;
    let lastFrameTime = 0;
    let nextAutoFirework = 160;

    const drawFourPointStar = (
      x: number,
      y: number,
      r: number,
      color: string,
      alpha: number
    ) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x, y - r * 1.9);
      ctx.quadraticCurveTo(x, y, x + r * 1.9, y);
      ctx.quadraticCurveTo(x, y, x, y + r * 1.9);
      ctx.quadraticCurveTo(x, y, x - r * 1.9, y);
      ctx.quadraticCurveTo(x, y, x, y - r * 1.9);
      ctx.fill();
      ctx.restore();
    };

    const render = (now: number) => {
      if (document.visibilityState === "hidden") {
        rafId = 0;
        return;
      }

      // ~30fps cap for silky motion with minimal GPU usage
      if (now - lastFrameTime < 30) {
        rafId = requestAnimationFrame(render);
        return;
      }
      lastFrameTime = now;
      tick += 1;

      ctx.clearRect(0, 0, width, height);

      // Periodic ambient aerial firework
      if (tick >= nextAutoFirework && rockets.length < 3 && sparks.length < 180) {
        spawnRocket();
        nextAutoFirework = tick + 150 + Math.floor(Math.random() * 110);
      }

      // 1. Floating champagne & emerald glints
      for (let i = 0; i < sparkles.length; i++) {
        const p = sparkles[i];
        p.y -= p.speedY;
        p.x += Math.sin(tick * p.driftFreq + p.phase) * p.driftAmp;

        if (p.y < -12) {
          p.y = height + 12;
          p.x = Math.random() * width;
        }
        if (p.x > width + 12) p.x = -12;
        if (p.x < -12) p.x = width + 12;

        const twinkleAlpha =
          p.opacity * (0.55 + 0.45 * Math.sin(tick * p.twinkleSpeed + p.phase));

        if (p.isStar) {
          drawFourPointStar(p.x, p.y, p.size, p.color, twinkleAlpha);
        } else {
          ctx.save();
          ctx.globalAlpha = twinkleAlpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // 2. Rising firework rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 7) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy *= 0.985;

        for (let t = 0; t < r.trail.length; t++) {
          const pt = r.trail[t];
          const ratio = (t + 1) / r.trail.length;
          ctx.save();
          ctx.globalAlpha = ratio * 0.65;
          ctx.fillStyle = r.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 1.5 * ratio, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        if (r.y <= r.targetY || r.vy > -1.2) {
          explodeRocket(r);
          rockets.splice(i, 1);
        }
      }

      // 3. Firework burst sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.965;
        s.vy = s.vy * 0.965 + 0.055; // gentle gravity
        s.alpha -= s.decay;

        if (s.alpha <= 0.02) {
          sparks.splice(i, 1);
          continue;
        }

        const flicker = s.twinkle ? 0.65 + Math.random() * 0.35 : 1;
        ctx.save();
        ctx.globalAlpha = Math.max(0, s.alpha * flicker);
        ctx.fillStyle = s.color;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    const handleVisibility = () => {
      if (document.visibilityState === "visible" && !rafId) {
        lastFrameTime = 0;
        rafId = requestAnimationFrame(render);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    rafId = requestAnimationFrame(render);

    return () => {
      window.clearTimeout(welcomeTimer);
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", handleVisibility);
      launchSaluteRef.current = null;
    };
  }, [isExcluded, fxEnabled]);

  const handleLaunchFirework = useCallback(() => {
    if (!fxEnabled) setFxEnabled(true);
    launchSaluteRef.current?.(3);
    playFireworkBurstSfx(6500);
  }, [fxEnabled, playFireworkBurstSfx]);

  const handleDismissBanner = useCallback(() => {
    setBannerDismissed(true);
    try {
      sessionStorage.setItem("celoris_2027_banner_hidden", "1");
    } catch {}
  }, []);

  if (isExcluded) return null;

  const is2027 = msLeft <= 0;
  const { h, m, s } = formatCountdown(msLeft);

  // 14 subtle fairy-light bulbs draped along the very top edge
  const bulbs = Array.from({ length: 14 }, (_, idx) => {
    const pct = ((idx + 0.5) / 14) * 100;
    const drop = Math.sin(((idx + 0.5) / 14) * Math.PI) * 7;
    const color =
      idx % 3 === 0 ? "#FACC15" : idx % 3 === 1 ? "#34D399" : "#FFF7ED";
    const delay = (idx * 0.28) % 2.4;
    return { idx, pct, drop, color, delay };
  });

  return (
    <>
      {/* 1. Ambient Canvas: Floating Champagne/Emerald Glints & Aerial Fireworks */}
      {fxEnabled && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-[44]"
        />
      )}

      {/* 2. Subtle Top-Edge Twinkling Champagne & Emerald Garland */}
      {fxEnabled && (
        <div
          aria-hidden="true"
          className="fixed top-0 inset-x-0 h-5 pointer-events-none z-[46] overflow-hidden"
        >
          <svg
            viewBox="0 0 1440 28"
            preserveAspectRatio="none"
            className="w-full h-full opacity-55"
          >
            <path
              d="M0,2 Q360,16 720,4 T1440,2"
              fill="none"
              stroke="rgba(253, 230, 138, 0.28)"
              strokeWidth="1"
            />
          </svg>
          {bulbs.map((b) => (
            <span
              key={b.idx}
              style={{
                left: `${b.pct}%`,
                top: `${2 + b.drop}px`,
                backgroundColor: b.color,
                boxShadow: `0 0 10px 2px ${b.color}`,
                animationDelay: `${b.delay}s`,
              }}
              className="absolute w-1.5 h-1.5 rounded-full animate-pulse opacity-80"
            />
          ))}
        </div>
      )}

      {/* 3. Sleek Floating 2027 Celebration Pill (Centered below header, non-blocking) */}
      {mounted && !bannerDismissed && (
        <div className="fixed top-[72px] left-1/2 -translate-x-1/2 z-[46] max-w-[94vw]">
          <div className="flex items-center gap-2 sm:gap-3 px-3.5 py-1.5 rounded-full bg-[#070a10]/88 backdrop-blur-xl border border-[#FACC15]/35 shadow-[0_10px_35px_rgba(0,0,0,0.65),0_0_24px_rgba(250,204,21,0.14)] text-white">
            <span className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-extrabold tracking-wide whitespace-nowrap">
              {is2027 ? (
                <>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FDE68A] via-[#d9ff00] to-emerald-300">
                    HAPPY NEW YEAR 2027
                  </span>
                  <span className="hidden sm:inline text-neutral-300 font-medium">
                    · Create Bigger With Celoris
                  </span>
                </>
              ) : (
                <>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FDE68A] via-[#FACC15] to-emerald-300">
                    WELCOME 2027
                  </span>
                  <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-white/[0.08] border border-white/15 text-[#FDE68A] tabular-nums">
                    {h}h : {m}m : {s}s
                  </span>
                </>
              )}
            </span>

            <button
              type="button"
              onClick={handleLaunchFirework}
              className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#FACC15] to-[#d9ff00] hover:brightness-110 text-black text-[10.5px] font-black transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
              title="Launch 2027 Fireworks with Sound"
            >
              🎆 Celebrate
            </button>

            <button
              type="button"
              onClick={toggleAmbientSfx}
              aria-label={sfxPlaying ? "Mute fireworks sound" : "Play fireworks sound"}
              title={sfxPlaying ? "Mute fireworks SFX" : "Play fireworks SFX"}
              className={`p-1 rounded-full transition-colors cursor-pointer ${
                sfxPlaying
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/40"
                  : "text-neutral-300 hover:text-white hover:bg-white/10"
              }`}
            >
              {sfxPlaying ? (
                <Volume2 className="w-3.5 h-3.5" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={handleDismissBanner}
              aria-label="Dismiss 2027 banner"
              className="p-0.5 rounded-full text-neutral-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
