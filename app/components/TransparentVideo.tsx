"use client";

import { useEffect, useRef, useState } from "react";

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
      { rootMargin: "200px" }
    );
    lazyObserver.observe(container);
    return () => lazyObserver.disconnect();
  }, []);

  // Play only while on screen and not held by another card. Everything here reacts to a change; nothing runs per frame.
  const syncRef = useRef(() => {});
  useEffect(() => {
    const video = videoRef.current;
    const container = containerRef.current;
    if (!nearViewport || !video || !container) return;

    let visible = false;
    const sync = () => {
      if (visible && playingRef.current !== false) {
        if (video.paused) video.play().catch(() => {});
      } else if (!video.paused) video.pause();
    };
    syncRef.current = sync;

    const visObserver = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    visObserver.observe(container);
    // `autoPlay` can start it after we've decided it should wait
    video.addEventListener("playing", sync);
    // Phones saving battery refuse to play until the visitor touches the page, so ask again then
    document.addEventListener("touchend", sync, { passive: true });
    document.addEventListener("visibilitychange", sync);

    return () => {
      syncRef.current = () => {};
      visObserver.disconnect();
      video.removeEventListener("playing", sync);
      document.removeEventListener("touchend", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [nearViewport, smallFailed]);

  useEffect(() => {
    playingRef.current = playing;
    syncRef.current();
  }, [playing]);

  const bg = canvasBg || `rgb(${bgColor[0]},${bgColor[1]},${bgColor[2]})`;

  return (
    <div
      ref={containerRef}
      className={className}
      style={{ ...style, background: bg }}
    >
      {nearViewport && (
        <video
          key={smallFailed ? "regular" : "small"}
          ref={videoRef}
          onError={(e) => { if (e.currentTarget.error) setSmallFailed(true); }}
          poster={src.replace(/\.mp4$/, ".webp")}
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
