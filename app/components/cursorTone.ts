/** Watches what is under the mouse and reports when it turns light or dark, so the cursor can stay visible on both. */

/** Brightness (0–255) where the cursor turns dark, and where it turns back. The gap stops it flickering in between. */
const LIGHT = 150;
const DARK = 125;
/** Shortest gap between looks while things move, and how often to look again while a video plays under a still mouse, ms. */
const GAP = 100;
const VIDEO_GAP = 300;
/** Width of the patch that gets averaged, about the size of the cursor, px. */
const PATCH = 24;

type RGBA = [number, number, number, number];

let canvas: CanvasRenderingContext2D | null = null;
const pen = () => (canvas ??= Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true })!);

/** Paints one pixel and reads it back, which understands every colour format. */
function readPixel(paint: (c: CanvasRenderingContext2D) => void): RGBA {
  const c = pen();
  c.clearRect(0, 0, 1, 1);
  paint(c);
  const [r, g, b, a] = c.getImageData(0, 0, 1, 1).data;
  return [r, g, b, a / 255];
}

const colours = new Map<string, RGBA>();
function colour(css: string): RGBA {
  let found = colours.get(css);
  if (!found) {
    found = readPixel((c) => { c.fillStyle = css; c.fillRect(0, 0, 1, 1); });
    colours.set(css, found);
  }
  return found;
}

/** Images on the page can report half their real size (sharper copies for sharper screens); a plain copy reports the truth. */
const stills = new Map<string, HTMLImageElement>();
function still(src: string) {
  let img = stills.get(src);
  if (!img) {
    img = new Image();
    img.src = src;
    stills.set(src, img);
  }
  return img;
}

/** The average colour of a picture around a point on screen. The shrinking happens off the page's own thread, so it never holds up a frame. */
async function picture(source: HTMLImageElement | HTMLVideoElement, box: DOMRect, fit: string, position: string, x: number, y: number): Promise<RGBA | null> {
  const video = source instanceof HTMLVideoElement;
  if (!video && !source.complete) await source.decode().catch(() => {});
  const w = video ? source.videoWidth : source.naturalWidth;
  const h = video ? source.videoHeight : source.naturalHeight;
  if (!w || !h || !box.width || !box.height || (video ? source.readyState < 2 : !source.complete)) return null;
  let sx = box.width / w;
  let sy = box.height / h;
  if (fit === "cover") sx = sy = Math.max(sx, sy);
  else if (fit !== "fill") sx = sy = Math.min(sx, sy);
  const [px, py] = position.split(" ").map((p) => (p.endsWith("%") ? parseFloat(p) / 100 : 0.5));
  const left = (x - box.left - (box.width - w * sx) * px - PATCH / 2) / sx;
  const top = (y - box.top - (box.height - h * sy) * (py ?? 0.5) - PATCH / 2) / sy;
  try {
    const size = [Math.max(1, Math.round(PATCH / sx)), Math.max(1, Math.round(PATCH / sy))] as const;
    const bitmap = await createImageBitmap(source, Math.round(left), Math.round(top), ...size, { resizeWidth: 1, resizeHeight: 1, resizeQuality: "medium" });
    const found = readPixel((c) => c.drawImage(bitmap, 0, 0));
    bitmap.close();
    return found;
  } catch {
    return null;
  }
}

/** What one element paints at a point, from front to back. */
async function layers(el: Element, x: number, y: number): Promise<RGBA[]> {
  const style = getComputedStyle(el);
  const out: RGBA[] = [];
  const opacity = +style.opacity;
  const add = (c: RGBA | null) => { if (c) out.push([c[0], c[1], c[2], c[3] * opacity]); };
  if (el instanceof HTMLVideoElement || el instanceof HTMLImageElement) {
    const source = el instanceof HTMLImageElement ? still(el.currentSrc || el.src) : el.readyState < 2 && el.poster ? still(el.poster) : el;
    if (!style.filter.includes("invert")) add(await picture(source, el.getBoundingClientRect(), style.objectFit, style.objectPosition, x, y));
  } else if (el instanceof SVGRectElement || el instanceof SVGCircleElement) {
    if (style.fill !== "none" && !style.fill.startsWith("url")) {
      const [r, g, b, a] = colour(style.fill);
      add([r, g, b, a * +style.fillOpacity]);
    }
    return out;
  }
  const url = style.backgroundSize === "cover" && /^url\("(.+?)"\)$/.exec(style.backgroundImage);
  if (url) add(await picture(still(url[1]), el.getBoundingClientRect(), "cover", "50% 50%", x, y));
  add(colour(style.backgroundColor));
  return out;
}

async function brightness(stack: Element[], x: number, y: number) {
  let total = 0;
  let clear = 1;
  for (const el of stack) {
    for (const [r, g, b, a] of await layers(el, x, y)) {
      total += clear * a * (0.299 * r + 0.587 * g + 0.114 * b);
      clear *= 1 - a;
    }
    if (clear < 0.05) break;
  }
  return total;
}

export function watchCursorTone(onChange: (light: boolean) => void) {
  let x = -1;
  let y = -1;
  let light = false;
  let last = 0;
  let timer = 0;

  let turn = 0;

  const look = async () => {
    timer = 0;
    const mine = ++turn;
    last = performance.now();
    if (x < 0 || document.hidden) return;
    const stack = document.elementsFromPoint(x, y);
    const value = await brightness(stack, x, y);
    if (mine !== turn || x < 0) return; // a newer look has started, or the mouse has left
    const next = light ? value > DARK : value > LIGHT;
    if (next !== light) onChange((light = next));
    // Nothing repeats unless a video is changing underneath
    if (stack.some((el) => el instanceof HTMLVideoElement && !el.paused) && !timer) timer = window.setTimeout(look, VIDEO_GAP);
  };
  const soon = () => {
    clearTimeout(timer);
    timer = window.setTimeout(look, Math.max(0, last + GAP - performance.now()));
  };
  const onMove = (e: MouseEvent) => { x = e.clientX; y = e.clientY; soon(); };
  const onScroll = () => { if (x >= 0) soon(); };
  const onLeave = () => { x = -1; clearTimeout(timer); timer = 0; };

  document.addEventListener("mousemove", onMove, { passive: true });
  document.addEventListener("scroll", onScroll, { passive: true, capture: true });
  document.addEventListener("mouseleave", onLeave);
  document.addEventListener("visibilitychange", onScroll);
  return () => {
    turn++;
    clearTimeout(timer);
    document.removeEventListener("mousemove", onMove);
    document.removeEventListener("scroll", onScroll, { capture: true });
    document.removeEventListener("mouseleave", onLeave);
    document.removeEventListener("visibilitychange", onScroll);
  };
}
