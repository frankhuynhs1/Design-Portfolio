"use client";

import { useEffect, useRef, useState } from "react";
import { addReel, chooseReel, reelMayPlay } from "./batteryMode";

interface TransparentVideoProps {
  src: string;
  bgColor?: [number, number, number];
  transparent?: boolean;
  threshold?: number;
  className?: string;
  canvasBg?: string;
  style?: React.CSSProperties;
  /** Styles for the <video> element itself (e.g. a filter), leaving the backdrop colour untouched. */
  videoStyle?: React.CSSProperties;
}

/** The exact HEVC flavour the reels are saved in, so a browser can tell up front whether it can play them. */
const HEVC = "hvc1.1.6.L150.B0";
/** How long scrolling has to pause before a video starts, and the longest it will be put off, ms. */
const SETTLE = 140;
const MAX_WAIT = 700;

/**
 * A looping reel. Next to each `name.mp4` live a smaller `name.hevc.mp4` and a still `name.webp` that shows
 * until the video is ready.
 */
export default function TransparentVideo({
  src,
  bgColor = [50, 50, 50],
  className,
  canvasBg,
  style,
  videoStyle,
  playing,
}: TransparentVideoProps & { playing?: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const playingRef = useRef(playing);
  const [nearViewport, setNearViewport] = useState(false);
  // Starting a video player is heavy, so the still image holds its place until scrolling pauses
  const [ready, setReady] = useState(false);
  // Some devices say they can play the smaller file and then can't; those switch to the regular one
  const [smallFailed, setSmallFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const lazyObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNearViewport(true);
          lazyObserver.disconnect();
        }
      },
      { rootMargin: "800px" }
    );
    lazyObserver.observe(container);

    let timer = 0;
    let since = 0;
    const settle = () => {
      const now = performance.now();
      since ||= now;
      clearTimeout(timer);
      // Never longer than MAX_WAIT, so someone scrolling slowly and steadily still gets their video
      timer = window.setTimeout(() => { stop(); startObserver.disconnect(); setReady(true); }, Math.max(0, Math.min(SETTLE, since + MAX_WAIT - now)));
    };
    const stop = () => {
      clearTimeout(timer);
      since = 0;
      window.removeEventListener("scroll", settle);
    };
    const startObserver = new IntersectionObserver(([entry]) => {
      stop();
      if (!entry.isIntersecting) return;
      window.addEventListener("scroll", settle, { passive: true });
      settle();
    });
    startObserver.observe(container);
    return () => { lazyObserver.disconnect(); startObserver.disconnect(); stop(); };
  }, []);

  // Play only while on screen and not held by another card. Everything here reacts to a change; nothing runs per frame.
  const syncRef = useRef(() => {});
  useEffect(() => {
    const video = videoRef.current;
    const container = containerRef.current;
    if (!ready || !video || !container) return;

    let visible = false;
    const reel = { el: container, wants: () => visible && playingRef.current !== false, sync: () => sync() };
    const sync = () => {
      if (reel.wants() && reelMayPlay(reel)) {
        if (video.paused) video.play().catch(() => {});
      } else if (!video.paused) video.pause();
    };
    syncRef.current = () => { chooseReel(); sync(); };
    const removeReel = addReel(reel);

    const visObserver = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; chooseReel(); sync(); });
    visObserver.observe(container);
    // `autoPlay` can start it after we've decided it should wait
    video.addEventListener("playing", sync);
    // Phones saving battery refuse to play until the visitor touches the page, so ask again then
    document.addEventListener("touchend", sync, { passive: true });
    document.addEventListener("visibilitychange", sync);

    return () => {
      syncRef.current = () => {};
      removeReel();
      visObserver.disconnect();
      video.removeEventListener("playing", sync);
      document.removeEventListener("touchend", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [ready, smallFailed]);

  useEffect(() => {
    playingRef.current = playing;
    syncRef.current();
  }, [playing]);

  const poster = src.replace(/\.mp4$/, ".webp");
  const bg = canvasBg || `rgb(${bgColor[0]},${bgColor[1]},${bgColor[2]})`;

  return (
    <div
      ref={containerRef}
      className={className}
      style={{ ...style, background: nearViewport ? `${bg} url(${poster}) center / cover no-repeat` : bg }}
    >
      {ready && (
        <video
          key={smallFailed ? "regular" : "small"}
          ref={videoRef}
          onError={(e) => { if (e.currentTarget.error) setSmallFailed(true); }}
          poster={poster}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          className="rounded-xl"
          style={videoStyle}
        >
          {/* Same picture at about half the size, for browsers that can play it */}
          {!smallFailed && <source src={src.replace(/\.mp4$/, ".hevc.mp4")} type={`video/mp4; codecs="${HEVC}"`} />}
          <source src={src} type="video/mp4" />
        </video>
      )}
    </div>
  );
}
