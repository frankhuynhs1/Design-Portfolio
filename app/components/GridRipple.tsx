"use client";

import { useEffect, useRef, useState } from "react";

/** Must match the page's background grid so the ripple settles exactly onto it. */
const CELL = 28;
/** How long the ring takes to cross the page and fade, in seconds. */
const DURATION = 1.5;
/** How far the ring pushes the grid outward as it passes, px. */
const PUSH = 16;
/** Thickness of the ring when it starts and by the time it reaches the corners, px. */
const WIDTH = [26, 95];
/** Brightest the lines get on the ring, and their colour. */
const BRIGHTNESS = 0.6;
const COLOR = "255,255,255";
/** Strongest opacity of the soft white glow under the ring. */
const GLOW_OPACITY = 0.07;
/** The glow is painted at 1/8 size and smoothly scaled up, which keeps it cheap. */
const GLOW_SCALE = 8;

/** Line brightness is rounded to this many levels so each level can be drawn in one go. */
const LEVELS = 12;

/**
 * Page-load ripple: a single ring spreads out from the centre, bending the background grid as it
 * passes, like one drop landing in water. Plays once, then removes itself.
 * `originX`/`originY` (px on screen) set where it starts, e.g. where the intro logo implodes;
 * without them it starts from the middle of the screen.
 */
export default function GridRipple({ originX, originY }: { originX?: number; originY?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const glow = document.createElement("canvas");
    const glowCtx = glow.getContext("2d");
    let t = 0;
    let last = 0;
    let raf = 0;

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const ox = originX ?? w / 2;
      const oy = originY ?? h / 2;
      const p = t / DURATION;
      const reach = Math.hypot(Math.max(ox, w - ox), Math.max(oy, h - oy));
      // Bursts out quickly, then eases as it nears the corners, fading all the way
      const radius = reach * (1 - Math.pow(1 - p, 1.8));
      const width = WIDTH[0] + (WIDTH[1] - WIDTH[0]) * p;
      const fade = Math.min(1, t / 0.08) * Math.pow(1 - p, 1.2);

      // How strongly the ring is felt at any point, and which way is outward
      const wave = (x: number, y: number) => {
        const dx = x - ox;
        const dy = y - oy;
        const d = Math.hypot(dx, dy) || 1;
        const u = (d - radius) / width;
        return { strength: Math.abs(u) > 3 ? 0 : Math.exp(-u * u) * fade, rx: dx / d, ry: dy / d };
      };

      // Soft glow under the lines
      if (glowCtx) {
        const sw = Math.ceil(w / GLOW_SCALE);
        const sh = Math.ceil(h / GLOW_SCALE);
        if (glow.width !== sw || glow.height !== sh) {
          glow.width = sw;
          glow.height = sh;
        }
        const img = glowCtx.createImageData(sw, sh);
        for (let y = 0, i = 0; y < sh; y++) {
          for (let x = 0; x < sw; x++, i += 4) {
            const { strength } = wave((x + 0.5) * GLOW_SCALE, (y + 0.5) * GLOW_SCALE);
            img.data[i] = 255;
            img.data[i + 1] = 255;
            img.data[i + 2] = 255;
            img.data[i + 3] = 255 * GLOW_OPACITY * strength;
          }
        }
        glowCtx.putImageData(img, 0, 0);
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(glow, 0, 0, sw * GLOW_SCALE, sh * GLOW_SCALE);
      }

      // Work out every grid point once: two per cell, plus a margin so bent lines still reach the edges
      const step = CELL / 2;
      const cols = Math.ceil(w / step) + 5;
      const rows = Math.ceil(h / step) + 5;
      const px = new Float32Array(cols * rows);
      const py = new Float32Array(cols * rows);
      const lit = new Float32Array(cols * rows);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = (c - 2) * step + 0.5;
          const y = (r - 2) * step + 0.5;
          const { strength, rx, ry } = wave(x, y);
          const i = r * cols + c;
          px[i] = x + rx * PUSH * strength;
          py[i] = y + ry * PUSH * strength;
          lit[i] = strength;
        }
      }

      const paths = Array.from({ length: LEVELS + 1 }, () => new Path2D());
      const segment = (a: number, b: number) => {
        const level = Math.round(((lit[a] + lit[b]) / 2) * LEVELS);
        if (level <= 0) return;
        paths[Math.min(LEVELS, level)].moveTo(px[a], py[a]);
        paths[Math.min(LEVELS, level)].lineTo(px[b], py[b]);
      };
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          if (r % 2 === 0 && c + 1 < cols) segment(i, i + 1);
          if (c % 2 === 0 && r + 1 < rows) segment(i, i + cols);
        }
      }
      ctx.lineWidth = 1;
      for (let l = 1; l <= LEVELS; l++) {
        ctx.strokeStyle = `rgba(${COLOR},${(l / LEVELS) * BRIGHTNESS})`;
        ctx.stroke(paths[l]);
      }
    };

    const tick = (now: number) => {
      t += last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      if (t >= DURATION) {
        setDone(true);
        return;
      }
      draw();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(raf);
    };
  }, [originX, originY]);

  if (done) return null;
  return <canvas ref={ref} aria-hidden="true" className="grid-ripple pointer-events-none fixed inset-0 z-0 h-full w-full" />;
}
