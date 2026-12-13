"use client";

import React, { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

interface Flake {
  x: number;
  y: number;
  r: number;
  speedY: number;
  driftAmp: number;
  driftFreq: number;
  phase: number;
  opacity: number;
}

const EXCLUDED_PREFIXES = [
  "/video-studio",
  "/photolite",
  "/vio-studio",
  "/motion-swap",
  "/admin",
  "/exam",
  "/job-center",
  "/social",
  "/prompt-box",
  "/community/contests",
  "/interviews",
  "/blog",
];

export function SnowfallOverlay() {
  const pathname = usePathname();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const isExcluded = EXCLUDED_PREFIXES.some((prefix) =>
    pathname?.startsWith(prefix)
  );

  useEffect(() => {
    if (isExcluded || typeof window === "undefined") return;

    // Respect OS reduced-motion accessibility setting
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = 1; // Keep 1x pixel ratio for lightweight GPU usage

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });

    const count = width < 768 ? 28 : 48;
    const flakes: Flake[] = Array.from({ length: count }, () => {
      const depth = Math.random(); // 0 = far, 1 = near
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.0 + depth * 2.4,
        speedY: 0.35 + depth * 1.05,
        driftAmp: 0.25 + depth * 0.65,
        driftFreq: 0.008 + Math.random() * 0.012,
        phase: Math.random() * Math.PI * 2,
        opacity: 0.22 + depth * 0.52,
      };
    });

    let rafId = 0;
    let tick = 0;
    let lastFrameTime = 0;

    const render = (now: number) => {
      if (document.visibilityState === "hidden") {
        rafId = 0;
        return;
      }

      // Throttle to ~30fps to cut GPU/CPU overhead in half
      if (now - lastFrameTime < 33) {
        rafId = requestAnimationFrame(render);
        return;
      }
      lastFrameTime = now;

      tick += 1;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speedY * 1.4;
        f.x += Math.sin(tick * f.driftFreq + f.phase) * f.driftAmp;

        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
        if (f.x > width + 8) f.x = -8;
        if (f.x < -8) f.x = width + 8;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(235, 246, 255, ${f.opacity})`;
        ctx.fill();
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
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [isExcluded]);

  if (isExcluded) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[45]"
    />
  );
}
