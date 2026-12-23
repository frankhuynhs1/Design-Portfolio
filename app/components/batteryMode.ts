/**
 * Battery mode. On battery, laptops and browsers slow themselves down (Chrome's Energy Saver and Safari in Low
 * Power Mode draw half as many frames), so the page drops its constant work: the stars hold still, glass is a plain
 * tint and one video plays at a time. Plugged in, everything runs as normal.
 */

type Battery = EventTarget & { charging: boolean };

/** Frames this far apart (ms) mean the browser is holding the page to about 30 a second. */
const SLOW_FRAME = 28;
const FRAMES_TO_CHECK = 45;
/** Let the page finish loading before judging its speed, then look again now and then, ms. */
const FIRST_CHECK = 5000;
const CHECK_EVERY = 30000;

let onBattery = false;
let runningSlow = false;
let active = false;
let started = false;
const listeners = new Set<() => void>();

export const isBatteryMode = () => active;

function update() {
  const next = onBattery || runningSlow;
  if (next === active) return;
  active = next;
  document.documentElement.toggleAttribute("data-battery-mode", active);
  listeners.forEach((listener) => listener());
}

/** For browsers that don't share the battery's state (Safari, Firefox): notice when frames come at half speed. */
function checkSpeed() {
  if (runningSlow) return; // stays on for the visit, so the page doesn't flip back and forth
  const gaps: number[] = [];
  let last = 0;
  const frame = (now: number) => {
    if (document.hidden) { setTimeout(checkSpeed, CHECK_EVERY); return; }
    if (last) gaps.push(now - last);
    last = now;
    if (gaps.length < FRAMES_TO_CHECK) { requestAnimationFrame(frame); return; }
    // The middle value, so a few hiccups don't count
    if (gaps.sort((a, b) => a - b)[FRAMES_TO_CHECK >> 1] > SLOW_FRAME) {
      runningSlow = true;
      update();
    } else setTimeout(checkSpeed, CHECK_EVERY);
  };
  requestAnimationFrame(frame);
}

function start() {
  if (started) return;
  started = true;
  const getBattery = (navigator as Navigator & { getBattery?: () => Promise<Battery> }).getBattery;
  getBattery?.call(navigator).then((battery) => {
    const read = () => { onBattery = !battery.charging; update(); };
    battery.addEventListener("chargingchange", read);
    read();
  }).catch(() => {});
  setTimeout(checkSpeed, FIRST_CHECK);
}

/** Calls back whenever battery mode turns on or off. Returns a function that stops listening. */
export function onBatteryMode(listener: () => void) {
  listeners.add(listener);
  start();
  return () => { listeners.delete(listener); };
}

/* ---------- One video at a time ---------- */

type Reel = { el: Element; wants: () => boolean; sync: () => void };
const reels = new Set<Reel>();
let chosen: Reel | null = null;
let settle = 0;

/** Picks the reel nearest the middle of the screen, from those on screen and not held by a hovered neighbour. */
export function chooseReel() {
  if (!active) return;
  const distance = (reel: Reel) => {
    const r = reel.el.getBoundingClientRect();
    return Math.hypot(r.left + r.width / 2 - innerWidth / 2, r.top + r.height / 2 - innerHeight / 2);
  };
  const before = chosen;
  chosen = [...reels].filter((r) => r.wants()).map((r) => [distance(r), r] as const).sort((a, b) => a[0] - b[0])[0]?.[1] ?? null;
  if (before !== chosen) { before?.sync(); chosen?.sync(); }
}

const onScroll = () => {
  if (!active) return;
  clearTimeout(settle);
  settle = window.setTimeout(chooseReel, 150);
};

export function addReel(reel: Reel) {
  // Capture, so the highlights row scrolling sideways counts too
  if (!reels.size) window.addEventListener("scroll", onScroll, { passive: true, capture: true });
  reels.add(reel);
  const off = onBatteryMode(() => { chooseReel(); reel.sync(); });
  return () => {
    off();
    reels.delete(reel);
    if (chosen === reel) { chosen = null; chooseReel(); }
    if (!reels.size) window.removeEventListener("scroll", onScroll, { capture: true });
  };
}

/** Whether this reel may play right now. */
export const reelMayPlay = (reel: Reel) => !active || chosen === reel;
