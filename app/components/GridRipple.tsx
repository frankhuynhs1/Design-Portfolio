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
/** The ring fades out this many widths from its centre line; nothing beyond that is worked out or drawn. */
const REACH = 2.4;
/** Most pixels the canvas may use. Very large screens draw a touch softer, which motion hides, to stay smooth. */
const MAX_PIXELS = 3_000_000;
/** Once the visitor starts scrolling the ring bows out over this long, ms, leaving the whole frame to the scroll. */
const BOW_OUT = 160;

/** Line brightness is rounded to this many levels so each level can be drawn in one go. */
const LEVELS = 12;

/**
 * Page-load ripple: a single ring spreads out from the centre, bending the background grid as it
 * passes, like one drop landing in water. Plays once, then removes itself; scrolling cuts it short.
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

    const step = CELL / 2;
    let w = 0;
    let h = 0;
    let cols = 0;
    let rows = 0;
    let px = new Float32Array(0);
    let py = px;
    let lit = px;
    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.max(0.75, Math.sqrt(MAX_PIXELS / (w * h))));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / step) + 5;
      rows = Math.ceil(h / step) + 5;
      px = new Float32Array(cols * rows);
      py = new Float32Array(cols * rows);
      lit = new Float32Array(cols * rows);
    };
    resize();

    let started = 0;
    let t = 0;
    let raf = 0;
    let leaving = 0;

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
        return { strength: Math.abs(u) > REACH ? 0 : Math.exp(-u * u) * fade, rx: dx / d, ry: dy / d };
      };

      // Soft glow under the lines: one ring-shaped gradient
      const inner = Math.max(0, radius - width * REACH);
      const outer = radius + width * REACH;
      // Just a peak and two faded sides: at this strength more stops can't be seen, and they need a heavier graphics program
      const ring = ctx.createRadialGradient(ox, oy, 0, ox, oy, outer);
      ring.addColorStop(inner / outer, `rgba(${COLOR},0)`);
      ring.addColorStop(Math.min(1, radius / outer), `rgba(${COLOR},${GLOW_OPACITY * fade})`);
      ring.addColorStop(1, `rgba(${COLOR},0)`);
      ctx.fillStyle = ring;
      ctx.fillRect(ox - outer, oy - outer, outer * 2, outer * 2);

      // Work out every grid point once: two per cell, plus a margin so bent lines still reach the edges
      lit.fill(0);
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
      // Real time, so a slow device skips frames instead of dragging the ripple out
      started ||= now;
      t = (now - started) / 1000;
      if (t >= DURATION) {
        setDone(true);
        return;
      }
      draw();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const onScroll = () => {
      if (leaving) return;
      cancelAnimationFrame(raf);
      canvas.style.transition = `opacity ${BOW_OUT}ms linear`;
      canvas.style.opacity = "0";
      leaving = window.setTimeout(() => setDone(true), BOW_OUT);
    };
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      clearTimeout(leaving);
      cancelAnimationFrame(raf);
    };
  }, [originX, originY]);

  if (done) return null;
  return <canvas ref={ref} aria-hidden="true" className="grid-ripple pointer-events-none fixed inset-0 z-0 h-full w-full" />;
}
