"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";

/**
 * The Stores tab on two phones. The second one scrolls through its store page on a loop: the frames are one
 * picture with the second screen cut out, and the full page slides up and down behind it. Only a transform
 * moves, and only while it is on screen. With reduced motion it rests at the top.
 */
export default function StoresTabPhones() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const seen = new IntersectionObserver(([e]) => { el.dataset.playing = String(e.isIntersecting); }, { threshold: 0.35 });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      role="img"
      aria-label="The Stores tab on two phones: finding a store, and scrolling through the page for your store"
      className="stores-tab relative aspect-[2442/1925] w-full"
    >
      {/* The second phone's screen, below its title bar */}
      <div className="absolute left-[55.2007%] top-[24.3117%] h-[69.0909%] w-[28.7469%] overflow-hidden rounded-b-[12%_6%] bg-white">
        <Image
          src="/projects/nordstrom-stores/stores-tab-page.webp"
          alt=""
          width={702}
          height={2899}
          sizes="(min-width: 896px) 240px, 29vw"
          quality={90}
          className="stores-tab-page block h-auto w-full"
        />
      </div>
      <Image
        src="/projects/nordstrom-stores/stores-tab-frames.png"
        alt=""
        width={2442}
        height={1925}
        sizes="(min-width: 896px) 832px, 100vw"
        quality={90}
        className="relative block h-auto w-full"
      />
    </div>
  );
}
