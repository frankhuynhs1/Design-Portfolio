"use client";

import { useRef } from "react";
import { useEnterOnce } from "./useEnterOnce";

const W = 832, H = 520, CX = 416, CY = 262, R = 206;
const SWEEP_MS = 1700;
const r1 = (n: number) => Math.round(n * 10) / 10;

/** One dot per 1% of customers: 85 inside the circle, denser near the store, and 15 outside it. */
const inside = Array.from({ length: 85 }, (_, i) => {
  const a = i * 2.39996 + Math.sin(i * 7.3) * 0.22;
  const d = 34 + (R - 50) * Math.pow((i + 0.5) / 85, 0.62);
  return { x: r1(CX + Math.cos(a) * d), y: r1(CY + Math.sin(a) * d), d };
});
const outside = Array.from({ length: 15 }, (_, i) => {
  const a = (i / 15) * Math.PI * 2 + 0.2 + Math.sin(i * 5.1) * 0.12;
  const k = [0.25, 0.8, 0.5, 1, 0.1][i % 5];
  return { x: r1(CX + Math.cos(a) * (244 + 130 * k)), y: r1(CY + Math.sin(a) * (226 + 14 * k)), d: R + 30 };
});

export default function ReachMap() {
  const ref = useRef<HTMLElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);

  useEnterOnce(ref, (el) => {
    const ease = "cubic-bezier(0.22, 0.8, 0.3, 1)";
    el.querySelectorAll("[data-reach]").forEach((c) => c.animate([{ transform: "scale(0)", opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: "scale(1)", opacity: 1 }], { duration: SWEEP_MS, easing: ease, fill: "backwards" }));
    el.querySelectorAll<SVGElement>("[data-d]").forEach((dot) => {
      // Matches the sweep's ease-out, so each dot lights as the edge passes it
      const p = Math.min(1, Number(dot.dataset.d) / R);
      dot.animate([{ transform: "scale(0)", opacity: 0 }, { transform: "scale(1.7)", opacity: 1, offset: 0.4 }, { transform: "scale(1)", opacity: 1 }], { duration: 520, delay: SWEEP_MS * 0.62 * Math.pow(p, 1.5), easing: "ease-out", fill: "backwards" });
    });
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - start) / SWEEP_MS));
      if (countRef.current) countRef.current.textContent = `${Math.round(85 * (1 - Math.pow(1 - p, 3)))}%`;
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); if (countRef.current) countRef.current.textContent = "85%"; };
  });

  return (
    <figure ref={ref} className="overflow-hidden rounded-2xl bg-[#151517]">
      <div className="flex items-end justify-between gap-4 px-5 pt-5 sm:px-8 sm:pt-7">
        <p className="leading-none text-[#f5f5f5]">
          <span ref={countRef} className="text-5xl font-bold tracking-tight tabular-nums sm:text-6xl">85%</span>
          <span className="mt-2 block text-sm text-[#b3b3b3] sm:text-base">live within 10 miles of a store</span>
        </p>
        <ul className="flex shrink-0 flex-col gap-1.5 whitespace-nowrap text-xs text-[#b3b3b3] sm:text-sm">
          <li className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-green-400" />Within 10 miles</li>
          <li className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full border-[1.5px] border-zinc-400" />Farther away</li>
        </ul>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img" aria-label="100 dots around a Nordstrom store, one for each percent of customers. 85 sit inside a 10-mile circle and 15 sit outside it.">
        <defs>
          <radialGradient id="reach-fill"><stop offset="0" stopColor="#4ade80" stopOpacity="0.2" /><stop offset="1" stopColor="#4ade80" stopOpacity="0.04" /></radialGradient>
          <radialGradient id="reach-fade" cx="0.5" cy="0.5" r="0.62"><stop offset="0.45" stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
          <mask id="reach-mask"><rect width={W} height={H} fill="url(#reach-fade)" /></mask>
        </defs>
        {/* Just enough map to say "city": a shoreline and the main roads */}
        <g mask="url(#reach-mask)" fill="none" strokeLinecap="round">
          <path d="M0 0H176C206 70 150 128 188 196C222 258 160 318 196 386C218 430 186 480 204 520H0Z" fill="#1b2026" />
          <g stroke="#26262a" strokeWidth="2">
            <path d="M188 120H832M196 210H832M176 330H832M200 420H832" /><path d="M300 0V520M520 0V520M640 0V520M740 0V520" />
          </g>
          <g stroke="#313136" strokeWidth="6">
            <path d="M430 0C418 110 462 180 452 262C442 350 398 420 410 520" /><path d="M182 292C300 300 360 236 470 240C600 246 690 190 832 176" />
          </g>
        </g>
        <g style={{ transformBox: "fill-box", transformOrigin: "center" }} data-reach>
          <circle cx={CX} cy={CY} r={R} fill="url(#reach-fill)" stroke="#4ade80" strokeOpacity="0.75" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </g>
        <circle cx={CX} cy={CY} r={R / 2} fill="none" stroke="#fff" strokeOpacity="0.14" strokeDasharray="3 5" />
        {inside.map((p, i) => <circle key={i} data-d={r1(p.d)} cx={p.x} cy={p.y} r="4.5" fill="#4ade80" stroke="#151517" strokeWidth="1.5" style={{ transformBox: "fill-box", transformOrigin: "center" }} />)}
        {outside.map((p, i) => <circle key={i} data-d={p.d} cx={p.x} cy={p.y} r="4" fill="#151517" stroke="#a1a1aa" strokeWidth="1.5" style={{ transformBox: "fill-box", transformOrigin: "center" }} />)}
        {([[R / 2, "5 mi"], [R, "10 mi"]] as const).map(([r, label]) => (
          <g key={label} transform={`translate(${CX} ${CY - r})`}>
            <rect x="-28" y="-13" width="56" height="26" rx="13" fill="#151517" stroke="#3f3f46" />
            <text textAnchor="middle" y="5" fontSize="14" fontWeight="600" fill="#e4e4e7">{label}</text>
          </g>
        ))}
        <g transform={`translate(${CX} ${CY})`}>
          <circle r="25" fill="#fff" /><circle r="21" fill="#0a0a0a" />
          <path d="M-7 9V-9L7 9V-9" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinejoin="bevel" />
        </g>
      </svg>
      <figcaption className="px-5 pb-5 text-xs text-[#8b8b90] sm:px-8 sm:pb-6 sm:text-sm">Each dot is 1% of customers. Dot positions are illustrative.</figcaption>
    </figure>
  );
}
