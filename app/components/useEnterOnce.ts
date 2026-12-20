"use client";

import { useEffect, type RefObject } from "react";

/** Calls play() once, the first time the element scrolls into view. Never runs with reduced motion, so draw the finished state by default. */
export function useEnterOnce(ref: RefObject<HTMLElement | null>, play: (el: HTMLElement) => void | (() => void)) {
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stop: void | (() => void);
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      seen.disconnect();
      stop = play(el);
    }, { rootMargin: "0px 0px -15% 0px" });
    seen.observe(el);
    return () => { seen.disconnect(); if (stop) stop(); };
    // play only touches the element it is given, so the first one is always right
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref]);
}
