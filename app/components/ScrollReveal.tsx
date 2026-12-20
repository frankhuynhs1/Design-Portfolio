"use client";

import { useEffect, useRef } from "react";

const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

/**
 * Lets a page's modules rise into place as they scroll into view. Put it around the sections.
 * Children of an element marked data-stagger arrive one after another; data-no-reveal opts out.
 * Nothing is hidden without JavaScript, with reduced motion, or if it is already on screen at load.
 */
export default function ScrollReveal({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const blocks: HTMLElement[] = [];
    const collect = (el: Element) => {
      if (!(el instanceof HTMLElement) || el.hasAttribute("data-no-reveal")) return;
      if (el.hasAttribute("data-stagger") || el.querySelector("[data-stagger], [data-no-reveal]")) Array.from(el.children).forEach(collect);
      else blocks.push(el);
    };
    root.querySelectorAll("section").forEach((s) => Array.from(s.children).forEach(collect));

    const waiting = new Set(blocks.filter((b) => b.getBoundingClientRect().top > window.innerHeight * 0.95));
    waiting.forEach((b) => { b.style.opacity = "0"; });

    const show = (b: HTMLElement, delay: number, animate: boolean) => {
      if (!waiting.delete(b)) return;
      observer.unobserve(b);
      b.style.opacity = "";
      if (!animate) return;
      const picture = !b.textContent?.trim();
      b.animate(
        [{ opacity: 0, transform: picture ? "translateY(56px) scale(0.95)" : "translateY(28px)" }, { opacity: 1, transform: "none" }],
        { duration: picture ? 1100 : 850, delay, easing: EASE, fill: "backwards" }
      );
    };
    const observer = new IntersectionObserver(
      (entries) => {
        let n = 0;
        for (const e of entries) {
          const b = e.target as HTMLElement;
          if (e.isIntersecting) show(b, Math.min(n++, 5) * 90, true);
        }
        // Anything jumped past (End key, a link, a fast flick) should simply be there on the way back up
        for (const b of Array.from(waiting)) if (b.getBoundingClientRect().bottom < 0) show(b, 0, false);
      },
      { rootMargin: "0px 0px -10% 0px" }
    );
    waiting.forEach((b) => observer.observe(b));
    const showAll = () => Array.from(waiting).forEach((b) => show(b, 0, false));
    window.addEventListener("beforeprint", showAll);
    return () => { observer.disconnect(); window.removeEventListener("beforeprint", showAll); showAll(); };
  }, []);

  return <div ref={ref} className="contents">{children}</div>;
}
