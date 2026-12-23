"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

/**
 * The first time a computer meets a visual effect (glass, glows, masks, video…) its graphics chip has to
 * prepare a small program for it, which freezes the page for a fraction of a second. Left alone, that lands
 * on whatever the visitor is doing: the first scroll, hover or click. This draws a tiny, practically
 * invisible sample of every effect the site uses all at once, as the page opens and before anything moves, so
 * they are prepared together. Browsers remember them, so later visits skip the wait.
 */

const DONE_KEY = "graphicsReady";
/** Case studies use a few effects of their own, prepared when the first one opens. */
const CASES_KEY = "graphicsReadyCases";
/** Never hold things up longer than this, ms. */
const LONGEST = 2400;

let markReady: () => void = () => {};
const ready = new Promise<void>((resolve) => { markReady = resolve; });
/** Settles once the effects are prepared, so an animation can wait for a clear run. */
export const whenGraphicsReady = () => Promise.race([ready, new Promise<void>((r) => setTimeout(r, LONGEST))]);

/** The brushes the sky, comets and ripple paint with. Only what they use: a canvas prepares its programs almost one by one. */
function sampleCanvas(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const stamp = document.createElement("canvas");
  stamp.width = stamp.height = 32;
  const s = stamp.getContext("2d", { willReadFrequently: true });
  if (s) { s.fillStyle = "#fff"; s.fillRect(0, 0, 32, 32); }

  const shade = (g: CanvasGradient, stops: number) => {
    for (let i = 0; i < stops; i++) g.addColorStop(i / (stops - 1), `rgba(200,220,255,${1 - i / stops})`);
    return g;
  };
  const plain = "rgba(200,220,255,0.6)";
  const line = shade(ctx.createLinearGradient(0, 0, 40, 40), 2);
  const glow = shade(ctx.createRadialGradient(20, 20, 0, 20, 20, 20), 3);
  let n = 0;
  const at = (paint: () => void) => { ctx.save(); ctx.translate((n % 10) * 42, Math.floor(n / 10) * 42); paint(); ctx.restore(); n++; };
  const dot = (brush: string | CanvasGradient, alpha = 1) => at(() => {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = brush;
    ctx.beginPath();
    ctx.arc(20, 20, 16, 0, Math.PI * 2);
    ctx.fill();
  });
  const stroke = (brush: string | CanvasGradient) => at(() => {
    ctx.strokeStyle = brush;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(2, 4);
    ctx.lineTo(20, 30);
    ctx.lineTo(38, 8);
    ctx.stroke();
  });
  dot(plain);
  dot(glow);
  dot(glow, 0.5);
  stroke(plain);
  stroke(line);
  at(() => { ctx.fillStyle = line; ctx.fillRect(0, 0, 40, 40); });
  ctx.globalCompositeOperation = "lighter";
  dot(plain);
  dot(glow);
  stroke(line);
  stroke(glow);
  at(() => ctx.drawImage(stamp, 0, 0, 40, 40));
}

/** A soft fill on a canvas with no lines, which is drawn a different way. */
function sampleFills(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const g = ctx.createRadialGradient(40, 40, 0, 40, 40, 40);
  g.addColorStop(0.2, "rgba(200,220,255,0)");
  g.addColorStop(0.6, "rgba(200,220,255,1)");
  g.addColorStop(1, "rgba(200,220,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 80, 80);
}

export default function WarmUp() {
  const fillsRef = useRef<HTMLCanvasElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inCases = usePathname().startsWith("/projects");
  const [show, setShow] = useState({ base: false, cases: false });
  const on = show.base || show.cases;

  useEffect(() => {
    const base = !sessionStorage.getItem(DONE_KEY);
    const cases = inCases && !sessionStorage.getItem(CASES_KEY);
    if (!base) markReady();
    if (!base && !cases) return;
    const raf = requestAnimationFrame(() => setShow({ base, cases }));
    return () => cancelAnimationFrame(raf);
  }, [inCases]);

  useEffect(() => {
    if (!on) return;
    if (canvasRef.current) sampleCanvas(canvasRef.current);
    if (fillsRef.current) sampleFills(fillsRef.current);
    // While programs are being prepared frames stop coming, so a run of quick frames means it's finished
    const start = performance.now();
    let last = start, quick = 0, raf = 0;
    const watch = (now: number) => {
      // The blank clips should have drawn a picture too, but a phone saving battery never plays them
      const videosDrawn = now - start > 500 || [...document.querySelectorAll<HTMLVideoElement>("video[data-warm-up]")].every((v) => v.currentTime > 0 || v.error);
      quick = videosDrawn && now - last < 30 ? quick + 1 : 0;
      last = now;
      if ((quick >= 6 && now - start > 150) || now - start > LONGEST) {
        if (show.base) sessionStorage.setItem(DONE_KEY, "1");
        if (show.cases) sessionStorage.setItem(CASES_KEY, "1");
        setShow({ base: false, cases: false });
        markReady();
        return;
      }
      raf = requestAnimationFrame(watch);
    };
    raf = requestAnimationFrame(watch);
    return () => cancelAnimationFrame(raf);
  }, [on, show]);

  if (!on) return null;

  const nudge = { transform: "translate(0.4px, 0.3px) scale(1.013)", willChange: "transform" };
  const logo = "/logo.svg";
  return (
    <>
    {show.cases && (
      <div aria-hidden="true" className="pointer-events-none fixed bottom-0 left-0 z-[300]" style={{ opacity: 0.01 }}>
      {/* Pieces of the case studies: metal phone edges, shadowed cut-outs, masks, emoji */}
      <div className="flex gap-1">
        <span className="block h-8 w-6 rounded-lg bg-gradient-to-b from-zinc-200 via-zinc-500 to-zinc-300 p-0.5" />
        <span className="block h-8 w-6 bg-gradient-to-b from-zinc-200 to-zinc-300" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/highlights/memorial-reel-card.webp" alt="" className="h-8 w-6 object-cover" style={{ filter: "drop-shadow(0 26px 36px rgba(60,20,10,0.42))" }} />
        <span className="h-8 w-6 text-sm">🐶</span>
        <span className="block h-7 w-7 rounded-full border border-white/20 bg-white/5" style={{ backdropFilter: "blur(6px)" }} />
        <span className="liquid-glass block h-10 w-16 rounded-full text-sm text-white" style={{ transform: "scale(1.05)" }}>Aa</span>
        <svg width="20" height="20"><mask id="warm-mask"><rect width="20" height="20" fill="#888" /></mask><rect width="20" height="20" fill="#fff" mask="url(#warm-mask)" /></svg>
        <span className="block h-6 w-6 bg-white/20" style={{ transform: "rotate(4deg)", willChange: "transform" }} />
      </div>
      </div>
    )}
    {show.base && <>
    {/* The tilted glass photo card on the About page, and the glow behind it. Full size: big shadows are drawn differently from small ones */}
    <div aria-hidden="true" className="pointer-events-none fixed left-8 top-8 z-[300] h-[600px] w-[430px] max-w-[70vw]" style={{ opacity: 0.01 }}>
      <div className="absolute -inset-6 rounded-[3rem] bg-[linear-gradient(170deg,#8fb4e8_10%,#c9b8f0_45%,#a9b45f_90%)] opacity-20 blur-3xl" />
      <div className="liquid-glass relative h-full w-full rotate-3 rounded-3xl"><div className="h-6 w-10 overflow-hidden rounded-xl bg-white/20" /></div>
    </div>
    <div aria-hidden="true" className="warm-up pointer-events-none fixed bottom-0 left-0 z-[300] h-40 w-80 overflow-hidden" style={{ opacity: 0.01, contain: "strict" }}>
      <canvas ref={canvasRef} width={512} height={300} className="absolute inset-0 h-full w-full" />
      <canvas ref={fillsRef} width={512} height={300} className="absolute inset-0 h-full w-full" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={logo} alt="" width={20} height={20} className="absolute right-0 top-0" style={{ opacity: 0.5, transform: "rotate(3deg) scale(1.1)" }} />
      {/* A faded group in a rounded clip that isn't moving */}
      <div className="absolute right-6 top-0 h-10 w-10 overflow-hidden rounded-2xl">
        <div className="absolute -inset-1" style={{ opacity: 0.6, willChange: "opacity" }}>
          <div className="absolute inset-0 bg-white/20 backdrop-blur-sm" /><div className="absolute inset-1" style={{ ...nudge, background: `url(${logo})` }} />
        </div>
        <div className="absolute inset-0" style={{ filter: "contrast(1.1)", willChange: "transform" }}><div className="h-5 w-5 bg-white/30" style={nudge} /></div>
      </div>
      {[1, 0.5].map((opacity) => (
        <div key={opacity} className="absolute inset-0" style={{ opacity }}>
          {[undefined, nudge].map((style, i) => (
            <div key={i} className="absolute flex gap-1" style={{ top: i * 44, left: 4, ...style }}>
              {/* Glass, with text and line icons */}
              <span className="liquid-glass flex h-10 w-16 items-center rounded-full text-sm text-white" style={{ opacity }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m3 9 9-7 9 7v11z" /></svg>Aa
              </span>
              {/* A card: rounded clip around a moving picture, a glow and text */}
              <span className="relative block h-10 w-14 overflow-hidden rounded-xl border border-white/10 bg-white/5 text-xs text-white">
                <span className="absolute inset-0" style={{ ...nudge, opacity, background: `url(${logo}) center / cover` }} />
                <span className="absolute inset-0" style={{ background: "linear-gradient(#0a0a0a, transparent)" }} />
                <span className="absolute inset-0" style={nudge}>Aa</span>
                <span className="absolute right-0 top-0">Aa</span>
                <svg className="absolute" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2">
                  <defs><linearGradient id={`warm-${i}-${opacity}`}><stop stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity="0.15" /></linearGradient></defs>
                  <path d="M3 9 12 2l9 7v11" />
                  <path stroke={`url(#warm-${i}-${opacity})`} d="M4 20C8 12 14 8 22 4" />
                </svg>
                {/* A faded group inside the clip */}
                <span className="absolute bottom-0 left-0 h-5 w-8" style={{ opacity: 0.6, willChange: "opacity" }}>
                  <span className="absolute inset-0 bg-white/20" /><span className="absolute inset-1" style={{ ...nudge, background: `url(${logo})` }} />
                </span>
              </span>
              {/* Blurred backdrops, tints, glows and masks */}
              <span className="block h-10 w-8 rounded-full bg-black/70 backdrop-blur-sm" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={logo} alt="" width={20} height={20} style={{ filter: "brightness(0) invert(1) grayscale(1)", opacity }} />
              <span className="block h-8 w-8" style={{ background: `url(${logo})`, filter: "brightness(1.5) drop-shadow(0 0 6px #fff)" }} />
              <span className="block h-8 w-6 bg-white/10 blur-xl" style={{ borderRadius: "40% 60%", boxShadow: "0 8px 24px #000, inset 0 0 8px #000" }} />
              <span className="block h-8 w-8" style={{ ...nudge, opacity: 0.7, background: `url(${logo})` }} />
              <span className="grid-spotlight block h-8 w-8" style={{ opacity }} />
              <span className="block h-8 w-8 rounded-full" style={{ background: "radial-gradient(circle, #fff, rgba(255,255,255,0.45) 18%, transparent 65%)" }} />
            </div>
          ))}
        </div>
      ))}
    </div>
    {/* Video, clipped by a rounded card and on the move. Not faded like the rest: it is a blank clip in the page's own dark colour */}
      {[undefined, nudge, { transform: "scale(0.96)" }].map((style, i) => (
        <div key={i} aria-hidden="true" className="pointer-events-none fixed bottom-0 z-[300] h-16 w-11 overflow-hidden rounded-xl" style={{ left: i * 48, ...style }}>
          <video data-warm-up autoPlay muted loop playsInline className="h-full w-full rounded-xl object-cover">
            <source src="/highlights/warm-up.hevc.mp4" type={'video/mp4; codecs="hvc1.1.6.L93.B0"'} />
            <source src="/highlights/warm-up.mp4" type="video/mp4" />
          </video>
        </div>
      ))}
    </>}
    </>
  );
}
