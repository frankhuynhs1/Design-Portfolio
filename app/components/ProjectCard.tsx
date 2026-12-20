"use client";

import { useState, useEffect, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import TransparentVideo from "./TransparentVideo";

/**
 * A metric whose number counts up each time it becomes visible. The finished number always holds its
 * space (invisibly), so the pills never change width or wrap differently while it counts.
 */
function AnimatedTag({ text, visible }: { text: string; visible: boolean }) {
  const [, prefix, number, rest] = text.match(/^([↑↓]\s*\$?)([\d.]+)((?:%|k|M).*)$/) ?? [];
  const [count, setCount] = useState<string | null>(null);

  useEffect(() => {
    if (!number || !visible || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const target = parseFloat(number);
    const decimals = number.split(".")[1]?.length ?? 0;
    const duration = 1200;
    let start = 0;
    let raf = 0;
    const tick = (now: number) => {
      start ||= now;
      const progress = Math.min((now - start) / duration, 1);
      // Once finished, drop the moving number and show the real text underneath
      setCount(progress < 1 ? (target * (1 - Math.pow(1 - progress, 3))).toFixed(decimals) : null);
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    // Leaving mid-count stops it, so a quick re-hover never has two counts running at once
    return () => cancelAnimationFrame(raf);
  }, [number, visible]);

  if (!number) return <>{text}</>;

  return (
    <>
      {prefix}
      <span className="relative inline-block">
        <span className={count === null ? "" : "opacity-0"}>{number}</span>
        {count !== null && (
          <span data-count aria-hidden="true" className="absolute right-0 top-0">
            {count}
          </span>
        )}
      </span>
      {rest}
    </>
  );
}

export type ProjectCardVariant = "highlight" | "featured";

export interface ProjectCardProps {
  title: string;
  href?: string;
  imageSrc?: string;
  videoSrc?: string;
  videoScale?: number;
  /** Extra contrast for a video whose backdrop is dark gray rather than black, so it blends into the card. */
  videoContrast?: number;
  videoFit?: "cover" | "contain";
  imageAlt?: string;
  tags?: string[];
  metrics?: string[];
  variant?: ProjectCardVariant;
  playing?: boolean;
  /** Extra content under the video. */
  footer?: ReactNode;
}

export default function ProjectCard({
  title,
  href,
  imageSrc,
  videoSrc,
  videoScale,
  videoContrast,
  videoFit = "cover",
  imageAlt = title,
  tags = [],
  metrics = [],
  variant = "featured",
  playing,
  footer,
}: ProjectCardProps) {
  const isHighlight = variant === "highlight";
  const [hovered, setHovered] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const card = (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`group/card flex shrink-0 flex-col overflow-hidden rounded-2xl transition-all duration-300 ${
        isHighlight
          ? "w-[75vw] sm:w-[440px] border border-zinc-700/40 bg-zinc-800/30 hover:border-zinc-600/60"
          : "w-full border border-zinc-700/40 bg-zinc-800/30 hover:border-zinc-600/60"
      }`}
    >
      <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-3 transition-all duration-300">
        <div className="flex flex-col gap-1.5">
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <span key={tag} className="text-xs font-medium text-zinc-400">{tag}</span>
              ))}
            </div>
          )}
          <h3 className={`font-medium text-[#f5f5f5] ${isHighlight ? "text-lg" : "text-xl"}`}>
            {title}
          </h3>
        </div>
        {!isHighlight && (
          <div className="shrink-0 relative flex h-10 w-[4.5rem] items-center rounded-full transition-all duration-300 liquid-glass group-hover/card:border-white/40 group-hover/card:shadow-[0_0_12px_rgba(255,255,255,0.25)]">
            <div className="absolute left-2 z-10 transition-all duration-300 group-hover/card:left-[calc(100%-30px)]">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-zinc-300 transition-colors duration-300"
              >
                <line x1="7" y1="17" x2="17" y2="7" />
                <polyline points="7 7 17 7 17 17" />
              </svg>
            </div>
          </div>
        )}
      </div>
      <div className="px-5 pb-3 transition-all duration-300">
        <div className={`relative w-full overflow-hidden rounded-xl ${videoSrc ? "" : "bg-zinc-800/50"} ${isHighlight ? "aspect-[2/3]" : videoSrc ? "aspect-[3/4] sm:aspect-[16/10]" : "aspect-[2/1]"}`}>
          {videoSrc ? (
            <TransparentVideo
              src={videoSrc}
              bgColor={[19, 19, 20]}
              threshold={30}
              className={`absolute inset-0 h-full w-full ${
                videoFit === "contain"
                  ? "[&_video]:h-full [&_video]:w-full [&_video]:object-contain"
                  : "[&_video]:h-full [&_video]:w-full [&_video]:object-cover"
              }`}
              canvasBg={videoFit === "contain" ? "rgb(19,19,20)" : undefined}
              style={videoScale ? { transform: `scale(${videoScale})` } : undefined}
              playing={playing}
              videoStyle={videoContrast ? { filter: `contrast(${videoContrast})` } : undefined}
            />
          ) : imageSrc ? (
            <Image
              src={imageSrc}
              alt={imageAlt}
              fill
              className="object-cover"
              sizes={isHighlight ? "280px" : "(max-width: 768px) 100vw, 1200px"}
              quality={90}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <div className="h-10 w-10 rounded-lg bg-zinc-700/40" />
            </div>
          )}
        </div>
      </div>
      {footer}
      {!isHighlight && metrics.length > 0 && (
        <div className={`flex flex-1 flex-col gap-3 px-5 transition-all duration-300 max-h-40 opacity-100 pb-4 sm:max-h-0 sm:overflow-hidden sm:opacity-0 sm:pb-0 sm:group-hover/card:max-h-40 sm:group-hover/card:opacity-100 sm:group-hover/card:pb-4`}>
          <div className="flex flex-wrap justify-start gap-2 sm:justify-center">
            {metrics.map((metric) => (
              <span
                key={metric}
                className="rounded-full bg-white/10 px-3 py-1 text-xs sm:px-4 sm:py-1.5 sm:text-sm text-zinc-200"
              >
                <AnimatedTag text={metric} visible={isMobile || hovered} />
              </span>
            ))}
          </div>
        </div>
      )}
    </article>
  );

  if (href) {
    return <Link href={href} className="block">{card}</Link>;
  }

  return card;
}
