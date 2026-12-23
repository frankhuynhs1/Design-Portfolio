"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import BrandIcon, { type BrandIconName } from "./components/BrandIcon";
import Navbar from "./components/Navbar";
import ProjectCard from "./components/ProjectCard";
import HighlightsCarousel from "./components/HighlightsCarousel";
import CustomCursor from "./components/CustomCursor";
import GridSpotlight from "./components/GridSpotlight";
import GridRipple from "./components/GridRipple";
import Starfield from "./components/Starfield";
import { whenGraphicsReady } from "./components/WarmUp";

interface Droplet {
  id: number;
  x: number;
  y: number;
  size: number;
  angle: number;
  distance: number;
  delay: number;
  duration: number;
}

const popMessages = [
  "Pop!",
  "Bloop!",
  "Splish!",
  "Woah!",
  "Nice one!",
  "Gotcha!",
  "Splash!",
  "Ooh!",
  "Hehe",
  "Again!",
  "Wheee!",
  "Boing!",
  "Pew pew!",
  "Satisfying~",
  "So fun!",
];

function BubblePopParticles({ x, y, onDone }: { x: number; y: number; onDone: () => void }) {
  const [droplets] = useState<Droplet[]>(() => {
    const particles: Droplet[] = [];
    for (let i = 0; i < 14; i++) {
      const angle = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.5;
      particles.push({
        id: i,
        x: 0,
        y: 0,
        size: 3 + Math.random() * 6,
        angle,
        distance: 40 + Math.random() * 60,
        delay: Math.random() * 80,
        duration: 400 + Math.random() * 300,
      });
    }
    return particles;
  });

  const [message] = useState(() => popMessages[Math.floor(Math.random() * popMessages.length)]);

  useEffect(() => {
    const timer = setTimeout(onDone, 1200);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <div className="pointer-events-none fixed z-[200]" style={{ left: x, top: y }}>
      {droplets.map((d) => (
        <div
          key={d.id}
          className="absolute rounded-full"
          style={{
            width: d.size,
            height: d.size,
            background: `radial-gradient(circle at 30% 30%, rgba(200,230,255,0.8), rgba(140,200,255,0.3))`,
            boxShadow: "0 0 4px rgba(180,220,255,0.4)",
            animation: `droplet-fly ${d.duration}ms ease-out ${d.delay}ms forwards`,
            "--dx": `${Math.cos(d.angle) * d.distance}px`,
            "--dy": `${Math.sin(d.angle) * d.distance}px`,
          } as React.CSSProperties}
        />
      ))}
      <div
        className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          width: 60,
          height: 60,
          background: "radial-gradient(circle, rgba(200,230,255,0.25) 0%, transparent 70%)",
          animation: "pop-ring 500ms ease-out forwards",
        }}
      />
      <p
        className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-sm font-medium text-white/80"
        style={{ animation: "pop-message 1000ms ease-out forwards" }}
      >
        {message}
      </p>
    </div>
  );
}

const toolkitItems = [
  { label: "Claude CoWork + ChatGPT", detail: "Discovery" },
  { label: "Cursor", detail: "Designing in code" },
  { label: "Dscout + Usertest", detail: "User Research" },
  { label: "Figma", detail: "Micro + divergent explorations" },
];

const CYCLE_MS = 3000;
const FADE_MS = 200;

function ToolkitCycler() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setFading(true);
      setTimeout(() => {
        setActiveIdx((prev) => (prev + 1) % toolkitItems.length);
        setFading(false);
      }, FADE_MS);
    }, CYCLE_MS);

    return () => clearTimeout(timeout);
  }, [activeIdx]);

  const tool = toolkitItems[activeIdx];

  return (
    <div className="mt-3 flex items-baseline gap-2 text-xs">
      <span className="text-[#b3b3b3]">Design stack</span>
      <span className="text-[#b3b3b3]">/</span>
      <span className="relative inline-flex items-baseline">
        <span
          className={`inline-flex items-baseline gap-1.5 transition-opacity ${fading ? "opacity-0" : "opacity-100"}`}
          style={{ transitionDuration: `${FADE_MS}ms` }}
        >
          <span className="font-medium text-[#b3b3b3]">{tool.label}</span>
          <span className="text-[#b3b3b3]">→</span>
          <span className="text-[#b3b3b3]">{tool.detail}</span>
        </span>
      </span>
    </div>
  );
}

type Stamp = { value: string; label?: string; heart?: boolean };

function HeartIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className="text-red-500" aria-hidden="true">
      <path d="M12 21s-8.5-5.3-10.2-10.6C.6 6.5 3.2 3 6.7 3 9 3 10.9 4.2 12 6c1.1-1.8 3-3 5.3-3 3.5 0 6.1 3.5 4.9 7.4C20.5 15.7 12 21 12 21z" />
    </svg>
  );
}

/** Result for a highlight card's corner: the case study chip's gray, with green only on the number. */
function ResultStamp({ stamp, className = "" }: { stamp: Stamp; className?: string }) {
  return (
    <div data-stamp className={`flex min-h-[49px] min-w-[126px] flex-col justify-center rounded-xl bg-white/10 px-3 py-2 text-center ${className}`}>
      <div className={`flex items-center justify-center gap-1.5 text-base font-semibold leading-none ${stamp.heart ? "text-white" : "text-emerald-300"}`}>
        {stamp.value}
        {stamp.heart && <HeartIcon size={14} />}
      </div>
      {stamp.label && <div className="mt-1 whitespace-pre text-[11px] leading-[1.2] text-zinc-300">{stamp.label}</div>}
    </div>
  );
}

/** The same result on phones, as the gray chip the case study cards use. */
function ResultChip({ stamp }: { stamp: Stamp }) {
  return (
    <div className="flex pb-4 pl-5 pr-2 sm:hidden">
      <span data-chip className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs text-zinc-200">
        {[stamp.value, stamp.label?.replace("\n", " ")].filter(Boolean).join(" ")}
        {stamp.heart && <HeartIcon size={12} />}
      </span>
    </div>
  );
}

const recentProjects: { title: string; tags: string[]; imageSrc?: string; videoSrc?: string; videoScale?: number; stamp?: Stamp }[] = [
  { title: "Prescription Checkout", tags: ["Chewy • 2026"], videoSrc: "/highlights/prescription-reel-card.mp4", stamp: { value: "+$17.3M", label: "Annualized revenue" } },
  { title: "Pet Memorialization", tags: ["Chewy • 2026"], videoSrc: "/highlights/memorial-reel-card.mp4", stamp: { value: "Priceless", heart: true } },
  { title: "Metro/City Landing Pages", tags: ["Chewy • 2026"], videoSrc: "/highlights/metro-pages-reel-card.mp4", stamp: { value: "+542 bps", label: "Better booking\nstart rate" } },
  { title: "Drop-off Appointments", tags: ["Chewy • 2026"], videoSrc: "/highlights/dropoff-reel-card.mp4", stamp: { value: "+2,000", label: "Appointment slots\nper month" } },
  { title: "Pet Portal Records", tags: ["Chewy • 2025"], videoSrc: "/highlights/records-reel-card.mp4", stamp: { value: "+8%", label: "Download rate of\nmedical records" } },
  { title: "See Similar", tags: ["Walmart • 2024"], videoSrc: "/highlights/see-similar-reel-card.mp4", stamp: { value: "+1.1%", label: "Conversion" } },
];

const featuredProjects = [
  {
    title: "GenAI Comparison",
    href: "/projects/walmart-genai-comparison",
    tags: ["Walmart • 2024"],
    metrics: [
      "+2.6% add to cart / visitor",
      "+1.1% first time buyer conversion",
      "-1.8% session cart removal",
      "+12.8% re-engagement",
    ],
    videoSrc: "/highlights/comparison-reel.mp4",
  },
  {
    title: "Stores & Services",
    href: "/projects/nordstrom-stores-services",
    tags: ["Nordstrom • 2023"],
    metrics: [
      "+2.3% conversion",
      "+84k new alteration customers",
      "+$9.4M EBIT profitability",
    ],
    videoSrc: "/highlights/stores-services-reel.mp4",
  },
];

const brands: { name: string; icons: BrandIconName[]; logo: string; logoHover?: string; width: number; height: number; hoverBg: string }[] = [
  { name: "Chewy", icons: ["dog", "cat"], logo: "/brands/chewy.png", width: 85, height: 24, hoverBg: "#1C49C2" },
  { name: "Walmart", icons: ["bag", "apple"], logo: "/brands/walmart.png", width: 100, height: 22, hoverBg: "#0053E2" },
  { name: "Nordstrom", icons: ["heel", "dress"], logo: "/brands/nordstrom.png", width: 110, height: 20, hoverBg: "#000000" },
  { name: "Nordstrom Rack", icons: ["shirt", "jeans"], logo: "/brands/nordstrom-rack.png", logoHover: "/brands/nordstrom-rack-hover.png", width: 100, height: 22, hoverBg: "#BAEAFB" },
  { name: "Best Buy", icons: ["tv", "headphones"], logo: "/brands/bestbuy.png", logoHover: "/brands/bestbuy-hover.png", width: 70, height: 30, hoverBg: "#0046be" },
];

/** Keeps its own hover state, so the mouse passing over a card mid-scroll doesn't redraw the whole page. */
function Highlights() {
  const [hoveredHighlight, setHoveredHighlight] = useState<number | null>(null);
  return (
    <HighlightsCarousel>
      {recentProjects.map((project, i) => (
        <div
          key={i}
          className="relative shrink-0 transition-transform duration-300 ease-out group-hover/carousel:scale-[0.96] hover:!scale-105"
          onMouseEnter={() => setHoveredHighlight(i)}
          onMouseLeave={() => setHoveredHighlight(null)}
        >
          <ProjectCard
            title={project.title}
            tags={project.tags}
            imageSrc={project.imageSrc}
            videoSrc={project.videoSrc}
            videoScale={project.videoScale}
            variant="highlight"
            playing={hoveredHighlight === null ? undefined : hoveredHighlight === i}
            footer={project.stamp && <ResultChip stamp={project.stamp} />}
          />
          {/* Result, faded into the card's top right corner on hover (mouse only). Phone-width cards
              have no room beside the title, so they show a chip under the video instead. */}
          {project.stamp && (
            <div className="pointer-events-none absolute right-5 top-2 z-10 hidden h-[74px] items-center sm:flex">
              <ResultStamp
                stamp={project.stamp}
                className={`opacity-0 transition-opacity duration-300 ease-out ${
                  hoveredHighlight === i ? "delay-100 [@media(hover:hover)]:opacity-100" : ""
                }`}
              />
            </div>
          )}
          {/* Scrim over the other cards while one is hovered. The short delay on fade-out stops a flash
              when the mouse crosses the gap between cards; touch screens never show it. */}
          <div
            aria-hidden="true"
            data-scrim
            className={`pointer-events-none absolute inset-0 rounded-2xl bg-black/25 transition-opacity duration-300 ease-out ${
              hoveredHighlight !== null && hoveredHighlight !== i
                ? "opacity-0 [@media(hover:hover)]:opacity-100"
                : "opacity-0 delay-100"
            }`}
          />
        </div>
      ))}
    </HighlightsCarousel>
  );
}

export default function Home() {
  const [phase, setPhase] = useState(-1);
  const [loadCount, setLoadCount] = useState(0);
  const [imploding, setImploding] = useState(false);
  const logoRef = useRef<HTMLDivElement>(null);
  // Centre of the intro logo: the ripple bursts from here. Unset when the intro is skipped.
  const [rippleOrigin, setRippleOrigin] = useState<{ x: number; y: number }>();
  const [copied, setCopied] = useState(false);

  function copyEmail() {
    navigator.clipboard.writeText("frankhuynhs@gmail.com");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }
  const [popEffects, setPopEffects] = useState<{ id: number; x: number; y: number }[]>([]);

  const playPopSound = useCallback(() => {
    try {
      const ctx = new AudioContext();
      const t = ctx.currentTime;

      const startFreq = 400 + Math.random() * 500;
      const endFreq = 80 + Math.random() * 120;
      const duration = 0.12 + Math.random() * 0.12;
      const volume = 0.2 + Math.random() * 0.15;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = "sine";
      osc.frequency.setValueAtTime(startFreq, t);
      osc.frequency.exponentialRampToValueAtTime(endFreq, t + duration);
      gain.gain.setValueAtTime(volume, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + duration + 0.05);
      osc.start(t);
      osc.stop(t + duration + 0.05);

      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(startFreq * (1.4 + Math.random() * 0.4), t);
      osc2.frequency.exponentialRampToValueAtTime(endFreq * 0.8, t + duration * 0.8);
      gain2.gain.setValueAtTime(volume * 0.3, t);
      gain2.gain.exponentialRampToValueAtTime(0.001, t + duration * 0.7);
      osc2.start(t);
      osc2.stop(t + duration);

      const noiseDur = 0.04 + Math.random() * 0.06;
      const noise = ctx.createBufferSource();
      const buf = ctx.createBuffer(1, ctx.sampleRate * noiseDur, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.12;
      noise.buffer = buf;
      const noiseGain = ctx.createGain();
      noise.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noiseGain.gain.setValueAtTime(0.15 + Math.random() * 0.1, t);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, t + noiseDur);
      noise.start(t);

      setTimeout(() => ctx.close(), 400);
    } catch {}
  }, []);

  const spawnPop = useCallback((e: React.MouseEvent) => {
    const id = Date.now();
    setPopEffects((prev) => [...prev, { id, x: e.clientX, y: e.clientY }]);
    playPopSound();
  }, [playPopSound]);

  const removePop = useCallback((id: number) => {
    setPopEffects((prev) => prev.filter((p) => p.id !== id));
  }, []);

  useEffect(() => {
    // Once per visit: refreshing or coming back from another page goes straight to the content
    // On a slow connection the page can be readable well before this runs; don't cover it back up
    const firstPaint = performance.getEntriesByName("first-contentful-paint")[0];
    const alreadyReading = firstPaint && performance.now() - firstPaint.startTime > 500;
    if (alreadyReading) sessionStorage.setItem("introPlayed", "1");
    if (alreadyReading || sessionStorage.getItem("introPlayed")) {
      setPhase(3);
      return;
    }
    setPhase(0);
    let tImplode = 0, tFallback = 0, gone = false;
    // Hold on the still logo until the graphics are prepared, so the animation runs without a hitch
    const asked = performance.now();
    whenGraphicsReady().then(() => {
      if (gone) return;
      const start = performance.now();
      // Someone who has already waited on the still logo gets a quicker count
      const waited = start - asked > 600;
      const countDuration = waited ? 200 : 350;
      const tick = () => {
        const elapsed = performance.now() - start;
        const progress = Math.min(elapsed / countDuration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setLoadCount(Math.round(eased * 100));
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      // Count and spin, tremble and glow (0.3s), implode (0.4s; both in .logo-implode), then ripple from that point, then the hero
      tImplode = window.setTimeout(() => {
        const r = logoRef.current?.getBoundingClientRect();
        if (r) setRippleOrigin({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
        setImploding(true);
      }, waited ? 250 : 600);
      // The logo moves things on itself when it has collapsed; this is for reduced motion, where it only fades
      tFallback = window.setTimeout(() => setPhase((p) => Math.max(p, 1)), 1700);
    });
    return () => { gone = true; clearTimeout(tImplode); clearTimeout(tFallback); };
  }, []);

  // The logo is gone: the ripple is running, so bring the hero in behind it and clear the intro away
  const introOver = phase >= 1;
  useEffect(() => {
    if (!introOver) return;
    sessionStorage.setItem("introPlayed", "1");
    const hero = setTimeout(() => setPhase((p) => Math.max(p, 2)), 150);
    const clear = setTimeout(() => setPhase(3), 650);
    return () => { clearTimeout(hero); clearTimeout(clear); };
  }, [introOver]);

  return (
    <div className="relative min-h-screen bg-[#0a0a0a] font-sans text-zinc-100">
      <CustomCursor />
      {popEffects.map((p) => (
        <BubblePopParticles key={p.id} x={p.x} y={p.y} onDone={() => removePop(p.id)} />
      ))}
      {/* Intro splash */}
      {phase >= 0 && phase < 3 && (
        <div
          className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0a0a0a] transition-opacity duration-300 ${
            phase >= 1 ? "opacity-0 pointer-events-none" : "opacity-100"
          }`}
        >
          <div ref={logoRef} className="relative" style={{ width: 72, height: 80 }}>
            <div
              className={imploding ? "logo-implode" : ""}
              onAnimationEnd={(e) => { if (e.animationName === "logo-implode") setPhase((p) => Math.max(p, 1)); }}
            >
              <Image
                src="/logo.svg"
                alt="FH"
                width={72}
                height={80}
                className={`opacity-80 transition-transform duration-300 ease-in-out ${
                  loadCount >= 100 ? "rotate-[360deg]" : "rotate-0"
                }`}
                priority
              />
              {imploding && <span className="logo-glow" />}
            </div>
            {/* Streaks of light pulled into the logo as it collapses, then a flash where it vanishes */}
            {imploding && (
              <>
                {Array.from({ length: 18 }, (_, i) => (
                  <span
                    key={i}
                    className="implode-streak"
                    style={{ "--angle": `${i * 20 + (i % 3) * 7}deg`, "--from": `${90 + ((i * 37) % 70)}px`, animationDelay: `${0.3 + (i % 5) * 0.025}s` } as React.CSSProperties}
                  />
                ))}
                <span className="implode-flash" />
              </>
            )}
          </div>
          <span
            className={`mt-4 tabular-nums text-sm font-medium tracking-widest text-zinc-500 transition-opacity duration-200 ${
              imploding ? "opacity-0" : "opacity-100"
            }`}
          >
            {loadCount}
          </span>
        </div>
      )}

      <div
        className="pointer-events-none fixed inset-0 z-0 opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(161,161,170,0.5) 1px, transparent 1px),
            linear-gradient(90deg, rgba(161,161,170,0.5) 1px, transparent 1px)
          `,
          backgroundSize: "28px 28px",
        }}
      />
      {phase >= 1 && <GridRipple originX={rippleOrigin?.x} originY={rippleOrigin?.y} />}
      <Starfield visible={phase === -1 || phase >= 2} />
      <GridSpotlight />
      <div className={`transition-all duration-700 ${phase === -1 || phase >= 1 ? "opacity-100" : "opacity-0"}`}>
        <Navbar />
      </div>

      <main className="relative z-10 mx-auto max-w-6xl px-5 pt-40 sm:px-6 sm:pt-48 lg:px-8">
        {/* Hero Section */}
        <section className={`relative pt-12 pb-16 sm:pt-16 sm:pb-20 md:pt-20 md:pb-24 transition-all duration-700 ${phase === -1 || phase >= 2 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
          <div className="relative max-w-xl lg:max-w-2xl">
            <p className="text-base sm:text-lg text-[#b3b3b3]">
              Product Designer
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
              {"Franklin Huynh".split("").map((char, i) => (
                <span
                  key={i}
                  className={phase >= 2 ? "skeleton-letter" : "text-transparent"}
                  style={{
                    animationDelay: phase >= 2 ? `${i * 0.03}s` : undefined,
                    animationDuration: phase >= 2 ? "1.1s" : undefined,
                    minWidth: char === " " ? "0.3em" : undefined,
                  }}
                >
                  {char === " " ? "\u00A0" : char}
                </span>
              ))}
            </h1>
            {/* Design stack — hidden for now */}
            {/* <ToolkitCycler /> */}
            <p className="mt-4 max-w-xl lg:max-w-2xl text-base sm:text-lg leading-7 text-[#f5f5f5]">
              8 years shaping consumer experiences across e-commerce/retail with a focus on driving product growth (acquisition, retention, engagement).
            </p>
            <button
              onClick={() => {
                const el = document.getElementById("highlights");
                if (el) {
                  const y = el.getBoundingClientRect().top + window.scrollY + 40;
                  const start = window.scrollY;
                  const distance = y - start;
                  const duration = 1200;
                  let startTime: number | null = null;
                  function step(timestamp: number) {
                    if (!startTime) startTime = timestamp;
                    const elapsed = timestamp - startTime;
                    const progress = Math.min(elapsed / duration, 1);
                    const ease = progress < 0.5
                      ? 4 * progress * progress * progress
                      : 1 - Math.pow(-2 * progress + 2, 3) / 2;
                    window.scrollTo(0, start + distance * ease);
                    if (progress < 1) requestAnimationFrame(step);
                  }
                  requestAnimationFrame(step);
                }
              }}
              className="liquid-glass relative mt-6 inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium text-white transition-all duration-300 hover:scale-105"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 5v14" />
                <path d="m19 12-7 7-7-7" />
              </svg>
              View work
            </button>
          </div>
        </section>

        {/* Where I've Worked */}
        <section className={`py-16 sm:py-24 transition-all duration-700 ${phase === -1 || phase >= 3 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
          <div className="flex flex-col items-start gap-2 text-left text-base sm:items-center sm:text-center sm:text-lg text-[#f5f5f5]">
            <p>I&apos;ve solved complex problems for industry leading companies</p>
            <p className="font-bold">📍 Design at Chewy 🐶🐱</p>
          </div>
          <div className="mt-8">
            <div className="flex flex-wrap items-center justify-start gap-3 sm:justify-center sm:gap-4">
            {brands.map((brand, i) => (
              <div
                key={i}
                className="group/brand relative flex h-[72px] w-[calc(33.333%-8px)] items-center justify-center rounded-2xl border border-zinc-700/40 bg-zinc-800/30 px-3 transition-all duration-300 hover:scale-105 hover:-rotate-2 sm:h-[96px] sm:w-auto sm:flex-1 sm:px-6"
              >
                {/* Hover icons */}
                <div aria-hidden="true" className="pointer-events-none absolute -bottom-4 left-1/2 z-20 flex -translate-x-1/2 gap-1 opacity-0 transition-all duration-300 group-hover/brand:-bottom-6.5 group-hover/brand:opacity-100">
                  {brand.icons.map((icon, n) => (
                    <BrandIcon
                      key={icon}
                      name={icon}
                      className={`h-[42px] w-[42px] max-w-none scale-50 drop-shadow-[0_5px_7px_rgba(0,0,0,0.5)] transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/brand:scale-100 ${n === 0 ? "group-hover/brand:-rotate-6" : "delay-75 group-hover/brand:rotate-6"}`}
                    />
                  ))}
                </div>
                <div
                  className="absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover/brand:opacity-100"
                  style={{ background: brand.hoverBg }}
                />
                {brand.logo ? (
                  "logoHover" in brand && brand.logoHover ? (
                    <>
                      <Image
                        src={brand.logo}
                        alt={brand.name}
                        width={brand.width}
                        height={brand.height}
                        className="relative z-10 scale-[0.85] opacity-50 brightness-0 invert grayscale transition-all duration-300 group-hover/brand:opacity-0 sm:scale-100"
                      />
                      <Image
                        src={brand.logoHover}
                        alt={brand.name}
                        width={brand.width}
                        height={brand.height}
                        className="absolute z-10 scale-[0.85] opacity-0 transition-all duration-300 group-hover/brand:opacity-100 sm:scale-100"
                      />
                    </>
                  ) : (
                    <Image
                      src={brand.logo}
                      alt={brand.name}
                      width={brand.width}
                      height={brand.height}
                      className="relative z-10 scale-[0.85] opacity-50 grayscale transition-all duration-300 group-hover/brand:opacity-100 group-hover/brand:grayscale-0 group-hover/brand:brightness-125 group-hover/brand:saturate-150 sm:scale-100"
                    />
                  )
                ) : (
                  <span className="relative z-10 text-base sm:text-lg font-bold text-zinc-500 transition-colors duration-300 group-hover/brand:text-white">{brand.name}</span>
                )}
              </div>
            ))}
            </div>
          </div>
        </section>

        {/* Recent Highlights */}
        <section id="highlights" className="pt-16 sm:pt-24 scroll-mt-8">
          <h2 className="text-3xl font-bold tracking-tight text-[#f5f5f5] sm:text-4xl md:text-5xl">
            Recent highlights
          </h2>
        </section>
      </main>
      <Highlights />
      <main className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">

        {/* Featured Case Studies */}
        <section className="pt-16 pb-14 sm:pt-24 sm:pb-18">
          <h2 className="text-3xl font-bold tracking-tight text-[#f5f5f5] sm:text-4xl md:text-5xl">
            Featured case studies
          </h2>
          <div className="group/featured mt-10 flex flex-col gap-8">
            {featuredProjects.map((project, i) => (
              <div
                key={i}
                className="transition-transform duration-300 ease-out group-hover/featured:scale-[0.98] hover:!scale-[1.02]"
              >
                <ProjectCard
                  title={project.title}
                  href={"href" in project ? project.href : undefined}
                  tags={project.tags}
                  metrics={project.metrics}
                  videoSrc={(project as any).videoSrc}
                  imageSrc={(project as any).imageSrc}
                  variant="featured"
                />
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="relative z-10 -mt-2 py-6 sm:-mt-2 sm:py-8">
        <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8 text-center">
          <p className="text-base sm:text-lg text-[#b3b3b3]">Like what you see?</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#f5f5f5] sm:text-4xl md:text-5xl">
            Drop me a line!
          </h2>
          <div className="mt-8 flex items-center justify-center gap-4">
            <Link
              href="/about"
              className="liquid-glass inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium text-zinc-300 transition-all duration-300 hover:scale-105 hover:text-white"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4" /><path d="M20 21a8 8 0 0 0-16 0" /></svg>
              About
            </Link>
            <button
              onClick={copyEmail}
              className="liquid-glass inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium text-zinc-300 transition-all duration-300 hover:scale-105 hover:text-white"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
              {copied ? "Copied!" : "Copy email"}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
