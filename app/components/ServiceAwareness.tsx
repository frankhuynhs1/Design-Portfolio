"use client";

import { useRef } from "react";
import Image from "next/image";
import { useEnterOnce } from "./useEnterOnce";

const GOAL = 30;
const MAX = 50;
const services = [
  ["Gift cards", 44, "gift-cards"],
  ["Buy online, pick up in store", 35, "bopus"],
  ["Gift wrap", 34, "gift-wrap"],
  ["In-store returns", 28, "returns"],
  ["Alterations", 28, "alterations"],
  ["Gift boxes", 26, "gift-boxes"],
  ["Personal stylists", 24, "personal-stylists"],
  ["Beauty stylists", 18, "beauty-stylists"],
  ["Designer specialists", 16, "designer"],
  ["Wedding stylists", 14, "wedding"],
  ["Shoe shine", 12, "shoe-shine"],
  ["Curbside pickup", 9, "curbside"],
] as const;
const met = services.filter(([, v]) => v >= GOAL).length;
const COLS = "grid grid-cols-[28px_6.75rem_minmax(0,1fr)_2.25rem] items-center gap-x-3 sm:grid-cols-[36px_13rem_minmax(0,1fr)_3rem] sm:gap-x-4";

export default function ServiceAwareness() {
  const ref = useRef<HTMLElement>(null);
  useEnterOnce(ref, (el) => {
    el.querySelectorAll("[data-bar]").forEach((bar, i) =>
      bar.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: 900, delay: 150 + i * 60, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "backwards" })
    );
  });

  return (
    <figure ref={ref} className="rounded-2xl bg-[#151517] p-5 sm:p-8">
      <figcaption>
        <p className="text-lg font-bold text-[#f5f5f5] sm:text-xl">Only {met} of {services.length} services reach our {GOAL}% goal</p>
        <p className="mt-1 text-sm text-[#b3b3b3]">Share of consumers aware of each in-store service</p>
      </figcaption>
      <div className="relative mt-5 pt-8">
        <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${COLS}`}>
          <div className="relative col-start-3 h-full">
            <div className="absolute inset-y-0 border-l border-dashed border-zinc-300/70" style={{ left: `${(GOAL / MAX) * 100}%` }}>
              <span className="absolute left-0 top-0 -translate-x-1/2 whitespace-nowrap rounded-full bg-zinc-200 px-2.5 py-0.5 text-xs font-bold text-zinc-900">{GOAL}% goal</span>
            </div>
          </div>
        </div>
        <ol>
          {services.map(([name, value, img]) => (
            <li key={img} className={`group rounded-lg py-1.5 ${COLS}`}>
              <Image src={`/projects/nordstrom-stores/service-${img}.webp`} alt="" width={96} height={96} className="aspect-square w-full rounded-md object-cover" />
              <span className="text-xs leading-4 text-[#d4d4d8] transition-colors group-hover:text-white sm:text-sm">{name}</span>
              <span className="block">
                <span data-bar className={`block h-3.5 rounded-r transition-[filter] group-hover:brightness-125 ${value >= GOAL ? "bg-green-500" : "bg-zinc-500"}`} style={{ width: `${(value / MAX) * 100}%` }} />
              </span>
              <span className={`text-right text-sm tabular-nums sm:text-base ${value >= GOAL ? "font-bold text-[#f5f5f5]" : "text-[#b3b3b3]"}`}>{value}%</span>
            </li>
          ))}
        </ol>
      </div>
    </figure>
  );
}
