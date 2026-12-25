"use client";

import React, { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

interface FrostPixelBarOverlayProps {
  className?: string;
  /** Softly dims the scene when the user is actively typing so text stays 100% crisp */
  dimmed?: boolean;
  /** Number of tiny pixel-art winter characters walking/skating along the bottom edge */
  characterCount?: number;
  /** Height density preset */
  density?: 'compact' | 'normal';
}

// 8x10 crisp pixel-art sprite matrices (0 = empty, palette index 1..5)
// Frame A & Frame B alternate legs/scarf for smooth retro walk/skate motion
const WALKER_FRAME_A = [
  '00111100',
  '01111110',
  '00222200',
  '00232300',
  '04444400',
  '00444440',
  '00555500',
  '00555500',
  '00500500',
  '05000050',
];

const WALKER_FRAME_B = [
  '00111100',
  '01111110',
  '00222200',
  '00232300',
  '44444400',
  '00444400',
  '00555500',
  '00555500',
  '00055000',
  '00500500',
];

const SKATER_FRAME_A = [
  '00011100',
  '00111110',
  '00022200',
  '00023200',
  '04444000',
  '00044400',
  '00555500',
  '00055000',
  '00500500',
  '06600660',
];

const SKATER_FRAME_B = [
  '00011100',
  '00111110',
  '00022200',
  '00023200',
  '44444000',
  '00044400',
  '00555500',
  '00055000',
  '00055000',
  '00666600',
];

const PINE_TREE = [
  '0001000',
  '0012100',
  '0011100',
  '0121120',
  '0111110',
  '1211121',
  '1111111',
  '0003000',
  '0003000',
];

const PALETTES: Array<Record<string, string>> = [
  // Emerald beanie + coral scarf + dark navy coat
  { '1': '#34D399', '2': '#FDE6D2', '3': '#0F172A', '4': '#F87171', '5': '#E2E8F0', '6': '#7DD3FC' },
  // Warm gold beanie + cyan scarf + frost coat
  { '1': '#FACC15', '2': '#FDE6D2', '3': '#0F172A', '4': '#38BDF8', '5': '#CBD5E1', '6': '#BAE6FD' },
  // Ice blue beanie + warm amber scarf + slate coat
  { '1': '#7DD3FC', '2': '#F5D0B5', '3': '#0F172A', '4': '#FBBF24', '5': '#F1F5F9', '6': '#E0F2FE' },
  // Crimson beanie + emerald scarf + ivory coat
  { '1': '#FB7185', '2': '#FDE6D2', '3': '#0F172A', '4': '#10B981', '5': '#E2E8F0', '6': '#93C5FD' },
];

const TREE_PALETTE: Record<string, string> = {
  '1': '#1E3A4C',
  '2': '#E0F2FE', // snow dusting
  '3': '#64748B',
};

function drawSprite(
  ctx: CanvasRenderingContext2D,
  matrix: string[],
  palette: Record<string, string>,
  x: number,
  y: number,
  px: number,
  flipX = false
) {
  const cols = matrix[0].length;
  for (let r = 0; r < matrix.length; r++) {
    const row = matrix[r];
    for (let c = 0; c < cols; c++) {
      const ch = row[c];
      if (ch === '0') continue;
      const color = palette[ch];
      if (!color) continue;
      const drawCol = flipX ? cols - 1 - c : c;
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x + drawCol * px), Math.round(y + r * px), px, px);
    }
  }
}

export function FrostPixelBarOverlay({
  className,
  dimmed = false,
  characterCount = 4,
  density = 'normal',
}: FrostPixelBarOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let rafId = 0;

    interface Flake {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      alpha: number;
    }

    interface Actor {
      x: number;
      vx: number;
      kind: 'walker' | 'skater';
      paletteIdx: number;
      phase: number;
      sparkleTimer: number;
    }

    interface IceSpark {
      x: number;
      y: number;
      life: number;
    }

    let flakes: Flake[] = [];
    let actors: Actor[] = [];
    let sparks: IceSpark[] = [];
    let treeXs: number[] = [];

    const setupScene = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      width = Math.max(120, Math.floor(rect.width));
      height = Math.max(36, Math.floor(rect.height));

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;

      const flakeCount = Math.min(48, Math.max(16, Math.floor(width / (density === 'compact' ? 18 : 14))));
      flakes = Array.from({ length: flakeCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: -0.18 + Math.random() * 0.45,
        vy: 0.22 + Math.random() * 0.48,
        size: Math.random() > 0.65 ? 2 : 1.5,
        alpha: 0.35 + Math.random() * 0.55,
      }));

      const count = Math.max(1, Math.min(characterCount, Math.floor(width / 110) || 1));
      actors = Array.from({ length: count }, (_, i) => {
        const dir = i % 2 === 0 ? 1 : -1;
        const isSkater = i % 2 === 1;
        return {
          x: ((i + 0.5) / count) * width,
          vx: dir * (isSkater ? 0.48 + Math.random() * 0.22 : 0.24 + Math.random() * 0.14),
          kind: isSkater ? 'skater' : 'walker',
          paletteIdx: i % PALETTES.length,
          phase: Math.random() * Math.PI * 2,
          sparkleTimer: 0,
        };
      });

      // Place 2-3 tiny frosted pixel pine trees near the edges so center text stays clear
      treeXs = width > 360 ? [22, width - 38, Math.floor(width * 0.28)] : [16, width - 30];
      sparks = [];
    };

    setupScene();
    const ro = new ResizeObserver(setupScene);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    let lastTime = performance.now();

    const render = (now: number) => {
      if (document.hidden) {
        rafId = requestAnimationFrame(render);
        return;
      }
      const dt = Math.min(40, now - lastTime) / 16.67;
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      // 1. Frosted Arctic Blue-Ice Inner Glow (top & bottom rim frost like AI Studio)
      const topFrost = ctx.createLinearGradient(0, 0, 0, Math.min(20, height * 0.42));
      topFrost.addColorStop(0, 'rgba(186, 230, 253, 0.22)');
      topFrost.addColorStop(1, 'rgba(125, 211, 252, 0)');
      ctx.fillStyle = topFrost;
      ctx.fillRect(0, 0, width, Math.min(20, height * 0.42));

      const bottomIce = ctx.createLinearGradient(0, height - 18, 0, height);
      bottomIce.addColorStop(0, 'rgba(56, 189, 248, 0)');
      bottomIce.addColorStop(0.55, 'rgba(125, 211, 252, 0.14)');
      bottomIce.addColorStop(1, 'rgba(224, 242, 254, 0.34)');
      ctx.fillStyle = bottomIce;
      ctx.fillRect(0, height - 18, width, 18);

      // 2. Crisp Pixel Snow Ground Strip along the very bottom
      ctx.fillStyle = 'rgba(224, 242, 254, 0.42)';
      ctx.fillRect(0, height - 3, width, 3);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      for (let gx = 4; gx < width; gx += 18) {
        ctx.fillRect(gx, height - 4, 6, 1);
      }

      // 3. Subtle Pixel Pine Trees in the background
      const px = density === 'compact' ? 1.5 : 2;
      for (const tx of treeXs) {
        drawSprite(ctx, PINE_TREE, TREE_PALETTE, tx, height - 3 - PINE_TREE.length * px, px, false);
      }

      // 4. Tiny Animated Pixel-Art Characters walking/skating on the icy ledge
      const tSec = now / 1000;
      for (const a of actors) {
        if (!reduceMotion) {
          a.x += a.vx * dt;
          if (a.x > width + 18) a.x = -18;
          if (a.x < -18) a.x = width + 18;
          if (a.kind === 'skater') {
            a.sparkleTimer += dt;
            if (a.sparkleTimer > 7) {
              a.sparkleTimer = 0;
              sparks.push({ x: a.x + (a.vx > 0 ? 2 : 12), y: height - 4, life: 1 });
            }
          }
        }
        const frameToggle = Math.floor(tSec * (a.kind === 'skater' ? 4 : 5) + a.phase) % 2 === 0;
        const sprite =
          a.kind === 'skater'
            ? frameToggle
              ? SKATER_FRAME_A
              : SKATER_FRAME_B
            : frameToggle
              ? WALKER_FRAME_A
              : WALKER_FRAME_B;
        const bob = frameToggle ? 0 : -1;
        const spriteH = sprite.length * px;
        drawSprite(
          ctx,
          sprite,
          PALETTES[a.paletteIdx],
          a.x,
          height - 3 - spriteH + bob,
          px,
          a.vx < 0
        );
      }

      // 5. Skater Ice-Sparkle Trail
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life -= 0.045 * dt;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(186, 230, 253, ${s.life * 0.85})`;
        ctx.fillRect(Math.round(s.x), Math.round(s.y - (1 - s.life) * 5), 2, 2);
      }

      // 6. Crisp Falling Pixel Snowflakes
      for (const f of flakes) {
        if (!reduceMotion) {
          f.x += (f.vx + Math.sin(tSec * 0.9 + f.y * 0.05) * 0.12) * dt;
          f.y += f.vy * dt;
          if (f.y > height) {
            f.y = -2;
            f.x = Math.random() * width;
          }
          if (f.x < 0) f.x = width;
          if (f.x > width) f.x = 0;
        }
        ctx.fillStyle = `rgba(240, 249, 255, ${f.alpha})`;
        ctx.fillRect(Math.round(f.x), Math.round(f.y), f.size, f.size);
      }

      if (!reduceMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [characterCount, density]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn(
        'absolute inset-0 w-full h-full pointer-events-none select-none transition-opacity duration-300',
        dimmed ? 'opacity-20' : 'opacity-90',
        className
      )}
    />
  );
}
