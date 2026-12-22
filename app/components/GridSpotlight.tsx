"use client";

import { useEffect, useRef } from "react";

/** How far the glow reaches from the cursor, in px. */
const RADIUS = 140;
/** Must match the page's background grid so the lit lines sit exactly on it. */
const CELL = 28;
/** How quickly the glow catches up with the cursor (higher = snappier). */
const FOLLOW = 10;
/** How long after the cursor stops before the glow fades away, in ms. */
const IDLE_MS = 700;

/**
 * Lights up the background grid around the cursor while it moves, like the page-load shimmer,
 * then fades out when the cursor rests. Mouse/trackpad only.
 */
export default function GridSpotlight() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(pointer: coarse)").matches) return;

    const target = { x: -9999, y: -9999 };
    const pos = { x: -9999, y: -9999 };
    let last = performance.now();
    let idle = 0;
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const k = 1 - Math.exp(-FOLLOW * dt);
      pos.x += (target.x - pos.x) * k;
      pos.y += (target.y - pos.y) * k;
      // Only this small square moves and redraws, not the whole screen. The pattern shifts back by the same
      // amount, so the lines stay put on the page's grid
      const left = Math.round(pos.x) - RADIUS;
      const top = Math.round(pos.y) - RADIUS;
      el.style.transform = `translate3d(${left}px, ${top}px, 0)`;
      el.style.backgroundPosition = `${-(left % CELL)}px ${-(top % CELL)}px`;
      // Keep animating until the glow has caught up with the cursor
      raf = Math.abs(target.x - pos.x) + Math.abs(target.y - pos.y) > 0.5 ? requestAnimationFrame(tick) : 0;
    };

    const onMove = (e: MouseEvent) => {
      // First move: start the glow right under the cursor instead of sliding in from off-screen
      if (pos.x < -9000) {
        pos.x = e.clientX;
        pos.y = e.clientY;
      }
      target.x = e.clientX;
      target.y = e.clientY;
      el.classList.add("is-active");
      clearTimeout(idle);
      idle = window.setTimeout(() => el.classList.remove("is-active"), IDLE_MS);
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    const onLeave = () => el.classList.remove("is-active");

    window.addEventListener("mousemove", onMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("mousemove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      clearTimeout(idle);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="grid-spotlight pointer-events-none fixed left-0 top-0 z-0"
      style={{ width: RADIUS * 2, height: RADIUS * 2 }}
    />
  );
}
