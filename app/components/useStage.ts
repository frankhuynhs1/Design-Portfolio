"use client";

import { useEffect, useRef, type RefObject } from "react";

export interface StageState {
  /** Seconds since the stage first came into view. */
  time: number;
  /** 0 when the stage enters at the bottom of the screen, 1 once its centre passes the middle. */
  enter: number;
  /** 0 to 1 over the stage's whole trip up the screen. */
  travel: number;
  /** Cursor position over the stage, -1 to 1, eased. */
  mx: number;
  my: number;
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Runs a frame loop while the element is on screen, and exposes the scroll and cursor position
 * as CSS variables (--enter, --travel, --mx, --my) so layers can move with plain CSS.
 * With reduced motion it draws one settled frame and stops.
 */
export function useStage(ref: RefObject<HTMLElement | null>, onFrame?: (s: StageState) => void) {
  const frameRef = useRef(onFrame);
  useEffect(() => { frameRef.current = onFrame; });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const s: StageState = { time: 0, enter: 1, travel: 0.5, mx: 0, my: 0 };
    let written = "";
    const write = () => {
      // Setting these restyles everything inside the stage, so skip it when nothing moved
      const now = [s.enter, s.travel, s.mx, s.my].map((v) => v.toFixed(4)).join();
      if (now === written) return;
      written = now;
      el.style.setProperty("--enter", s.enter.toFixed(4));
      el.style.setProperty("--travel", s.travel.toFixed(4));
      el.style.setProperty("--mx", s.mx.toFixed(4));
      el.style.setProperty("--my", s.my.toFixed(4));
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const still = () => { write(); frameRef.current?.(s); };
      still();
      const resize = new ResizeObserver(still);
      resize.observe(el);
      return () => resize.disconnect();
    }

    let raf = 0, last = 0, first = true, tx = 0, ty = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.max(0, Math.min((now - last) / 1000, 0.1)); // a frame can be stamped just before it was requested
      last = now;
      const r = el.getBoundingClientRect(), vh = window.innerHeight;
      const enter = clamp((vh - r.top) / (vh * 0.5 + r.height * 0.5));
      const travel = clamp((vh - r.top) / (vh + r.height));
      // Ease towards the target, so a mouse wheel's steps don't show
      const k = first ? 1 : 1 - Math.exp(-dt * 9), m = 1 - Math.exp(-dt * 4);
      first = false;
      s.time += dt;
      s.enter += (enter - s.enter) * k;
      s.travel += (travel - s.travel) * k;
      s.mx += (tx - s.mx) * m;
      s.my += (ty - s.my) * m;
      write();
      frameRef.current?.(s);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    };
    const leave = () => { tx = 0; ty = 0; };
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry.isIntersecting) { last = performance.now(); raf = requestAnimationFrame(tick); }
    }, { rootMargin: "80px" });
    seen.observe(el);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      seen.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [ref]);
}
