"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useStage } from "./useStage";

/** A shopper in front of an overwhelming wall of TVs. The wall and the shopper drift apart as you scroll. */
export default function TvWall() {
  const ref = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [smallFailed, setSmallFailed] = useState(false);
  useStage(ref);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const close = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); close.disconnect(); } }, { rootMargin: "400px" });
    const seen = new IntersectionObserver(([e]) => {
      const v = videoRef.current;
      if (!v) return;
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    });
    close.observe(el);
    seen.observe(el);
    return () => { close.disconnect(); seen.disconnect(); };
  }, []);

  return (
    <div ref={ref} role="img" aria-label="A shopper facing a towering wall of TVs, each with its own specs and price" className="relative aspect-[3/2] overflow-clip rounded-2xl bg-black">
      <div className="absolute inset-0" style={{ transform: "translate3d(calc(var(--mx, 0) * -8px), calc((var(--travel, 0.5) - 0.5) * 7%), 0) scale(1.09)" }}>
        <Image src="/projects/walmart-genai/tv-wall.webp" alt="" fill sizes="(min-width: 896px) 832px, 100vw" className="object-cover" />
        {near && <video key={smallFailed ? "regular" : "small"} ref={videoRef} onError={(e) => { if (e.currentTarget.error) setSmallFailed(true); }} autoPlay loop muted playsInline preload="auto" className="absolute inset-0 h-full w-full object-cover">
          {/* Same picture at about half the size, for browsers that can play it */}
          {!smallFailed && <source src="/projects/walmart-genai/tv-wall.hevc.mp4" type={'video/mp4; codecs="hvc1.1.6.L123.B0"'} />}
          <source src="/projects/walmart-genai/tv-wall.mp4" type="video/mp4" />
        </video>}
      </div>
      <div className="absolute left-1/2 top-[27%] w-[26%] -translate-x-1/2">
        <Image
          src="/projects/walmart-genai/tv-wall-shopper.webp"
          alt=""
          width={545}
          height={1100}
          className="block w-full origin-bottom"
          style={{ transform: "translate3d(calc(var(--mx, 0) * 10px), calc((0.5 - var(--travel, 0.5)) * 10%), 0) scale(1.06)" }}
        />
      </div>
    </div>
  );
}
