"use client";

import { useRef } from "react";
import Image from "next/image";
import LiveBackdrop from "./LiveBackdrop";
import { useStage } from "./useStage";

/** Walmart: the desktop comparison tilts up out of the light and settles flat as you scroll to it. */
export function WalmartHero() {
  const ref = useRef<HTMLDivElement>(null);
  useStage(ref);
  return (
    <div ref={ref} className="relative aspect-[4/3] overflow-clip rounded-2xl sm:aspect-[2/1]" style={{ perspective: "1800px" }}>
      <LiveBackdrop world="silk" />
      <div
        className="absolute left-[7%] top-[13%] w-[165%] origin-bottom sm:bottom-0 sm:left-[8%] sm:top-auto sm:w-[84%]"
        style={{
          transform:
            "translate3d(calc(var(--mx, 0) * -8px), calc((1 - var(--enter, 1)) * 16%), 0) rotateX(calc((1 - var(--enter, 1)) * 24deg)) scale(calc(0.9 + 0.1 * var(--enter, 1)))",
          filter: "drop-shadow(0 30px 50px rgba(0,8,40,0.55))",
        }}
      >
        <Image src="/projects/walmart-genai/walmart-window.webp" alt="Walmart Generative AI Comparison tool – comparing 4 TVs side by side" width={2600} height={1260} className="block w-full" sizes="(min-width: 640px) 84vw, 165vw" priority />
      </div>
    </div>
  );
}

/** Nordstrom: the three screens ride up at different speeds, with the booking screen in front. */
export function NordstromHero() {
  const ref = useRef<HTMLDivElement>(null);
  useStage(ref);
  const shadow = { filter: "drop-shadow(0 26px 36px rgba(60,20,10,0.42))" };
  return (
    <div ref={ref} className="relative aspect-[4/5] overflow-clip rounded-2xl sm:aspect-[5976/2802]">
      <LiveBackdrop world="arcade" />
      <div className="absolute left-[-9%] top-[36.5%] w-[45%] sm:left-[14.2%] sm:top-[26.4%] sm:w-[19.2%]" style={{ ...shadow, transform: "translate3d(calc(var(--mx, 0) * 10px), calc((1 - var(--enter, 1)) * 34%), 0)" }}>
        <Image src="/projects/nordstrom-stores/nordstrom-left.webp" alt="Find a store on the map" width={760} height={1363} className="block w-full" sizes="(min-width: 640px) 17vw, 40vw" priority />
      </div>
      <div className="absolute right-[-9%] top-[36.5%] w-[45%] sm:right-auto sm:left-[68.7%] sm:top-[26.4%] sm:w-[19.2%]" style={{ ...shadow, transform: "translate3d(calc(var(--mx, 0) * 10px), calc((1 - var(--enter, 1)) * 52%), 0)" }}>
        <Image src="/projects/nordstrom-stores/nordstrom-right.webp" alt="Store information for Nordstrom Downtown Seattle" width={760} height={1363} className="block w-full" sizes="(min-width: 640px) 17vw, 40vw" priority />
      </div>
      <div className="absolute left-[25%] top-[7%] w-[50%] sm:left-[41.5%] sm:top-[6.1%] sm:w-[19.2%]" style={{ ...shadow, transform: "translate3d(calc(var(--mx, 0) * -8px), calc((1 - var(--enter, 1)) * 14%), 0)" }}>
        <Image src="/projects/nordstrom-stores/nordstrom-center.webp" alt="Book an alterations appointment at your store" width={860} height={1841} className="block w-full" sizes="(min-width: 640px) 17vw, 44vw" priority />
      </div>
    </div>
  );
}
