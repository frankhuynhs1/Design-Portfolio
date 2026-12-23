"use client";

import { useEffect, useRef } from "react";
import { COMET_EVENT } from "./comet";
import { isBatteryMode, onBatteryMode } from "./batteryMode";

/** One star per this many square px of screen (lower = more stars). */
const DENSITY = 5500;
const MAX_STARS = 420;
/** Drift direction and speed range in px/s: far (small) stars move slowest, for a sense of depth. */
const DRIFT_ANGLE = (200 * Math.PI) / 180; // toward the left, slightly upward
const DRIFT_MIN = 1.5;
const DRIFT_MAX = 9;
/** Average seconds between the small ambient shooting stars. */
const SHOOTING_EVERY = 9;

/** Comets (fired from the navbar button, or flung by dragging on the sky) */
const COMET_SPEED = [700, 950]; // px/s
const COMET_TAIL = 0.85; // tail length, in seconds of travel
const COMET_SPREAD = 92; // how far the tail fans out to each side at its far end, px
const COMET_STREAMERS = 34; // fine wisps inside the tail
const COMET_LIGHT = 300; // radius of the light it casts on the page, px
/** How hard comets curve, in radians of turn per second (either direction, picked at random). */
const COMET_CURVE = [0.6, 0.95];
/** The most a comet ever turns in total; the bend eases off toward this, then it flies straight. */
const MAX_ARC = (70 * Math.PI) / 180;
/** Safety net: retire any comet still flying after this many seconds. */
const COMET_MAX_AGE = 7;
/** A new button comet's heading differs from the last one's by at least this much. */
const MIN_TURN = (30 * Math.PI) / 180;
/** Slingshot: how far you drag before it counts as aiming, the pull for full power, and flung comet speeds. */
const SLING_START = 12;
const SLING_FULL = 240;
/** Pulls weaker than this share of full power don't launch: the core implodes and crumbles to dust. */
const SLING_MIN = 0.17;
/** How long the implosion takes before it pops into dust, in seconds. */
const IMPLODE_TIME = 0.38;
const SLING_SPEED = [550, 1400];
/** Flung comets curve gently so they still go where you aimed. */
const SLING_CURVE = [0.25, 0.55];
/** Things you can't start a slingshot from: links, buttons, cards, media, and body text so it can still be selected. */
const NO_SLING = "a, button, input, textarea, select, label, video, img, p, li, article, [data-no-sling]";
/** Comet glow is blended on a canvas this many times smaller, then drawn to the page as one image. */
const GLOW_SCALE = 6;
/** The drifting stars redraw about 30 times a second: they move so slowly that more only costs battery. */
const CALM_FRAME_MS = 30;
/** The stars hold still until this long after the last scroll, leaving the browser free to scroll smoothly. */
const SCROLL_REST_MS = 120;

type Star = {
  x: number;
  y: number;
  r: number;
  depth: number; // 0 far … 1 near
  alpha: number;
  twinkle: number; // twinkle speed, rad/s
  phase: number;
  color: string;
  /** The soft halo around bigger stars, made once and reused every frame. */
  halo?: CanvasGradient;
};
type Shooter = { x: number; y: number; vx: number; vy: number; life: number; max: number };
type Spark = { x: number; y: number; vx: number; vy: number; life: number; max: number; r: number; heat: number };
type Comet = { x: number; y: number; vx: number; vy: number; turn: number; turned: number; age: number; done: boolean; trail: { x: number; y: number; t: number }[]; side: number; streamers: Streamer[] };
/** One wisp of the tail: where it sits across the fan (-1 to 1), how far it reaches, and how it ripples. */
type Streamer = { across: number; reach: number; width: number; alpha: number; wave: number; phase: number };
type Sling = { ax: number; ay: number; px: number; py: number; aiming: boolean };
type Implosion = { x: number; y: number; age: number; size: number };
type Dust = { x: number; y: number; vx: number; vy: number; life: number; max: number; r: number; shade: number };

// Mostly white, some pale blue, the odd warm star (like the reference night sky)
const COLORS = ["255,255,255", "255,255,255", "255,255,255", "205,222,255", "180,205,255", "255,236,214"];

const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** A soft round glow drawn once and stamped many times, which is far cheaper than a gradient per stamp. */
const makeGlow = (rgb: string) => {
  const size = 32; // stamped small, see GLOW_SCALE
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d", { willReadFrequently: true }); // kept off the GPU, see glowCtx
  if (g) {
    const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, `rgba(${rgb},1)`);
    grad.addColorStop(0.25, `rgba(${rgb},0.6)`);
    grad.addColorStop(0.55, `rgba(${rgb},0.18)`);
    grad.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
  }
  return c;
};

/**
 * Night sky behind the page: twinkling, gently drifting stars and the occasional shooting star.
 * Icy white comets light up the stars and grid as they pass: the navbar button fires one out of itself,
 * and pressing on empty sky and pulling back slingshots one wherever you aim.
 */
/** How bright the stars are in subtle mode, compared with the home page. */
const SUBTLE_BRIGHTNESS = 0.65;

/**
 * `visible` lets a page hold the sky back (the home page waits for its intro); it fades in either way.
 * `subtle` is for content pages: dimmer stars and no ambient shooting stars, so the sky stays out of the way.
 */
export default function Starfield({ visible = true, subtle = false }: { visible?: boolean; subtle?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const grid = gridRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !grid || !ctx) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Phones and tablets: the stars twinkle but hold their places
    const touch = window.matchMedia("(hover: none)").matches;
    const brightness = subtle ? SUBTLE_BRIGHTNESS : 1;

    const glow = { white: makeGlow("255,255,255"), blue: makeGlow("135,170,225"), dust: makeGlow("215,212,200") };
    // Each comet stamps 100+ glows a frame. Sent straight to the GPU, Chrome misplaces some when several
    // comets fly at once (random one-frame flashes), so they're blended here on the CPU first.
    const glowLayer = document.createElement("canvas");
    const glowCtx = glowLayer.getContext("2d", { willReadFrequently: true });
    if (!glowCtx) return;
    const stamp = (img: HTMLCanvasElement, x: number, y: number, r: number, alpha: number) => {
      glowCtx.globalAlpha = Math.max(0, Math.min(1, alpha));
      glowCtx.drawImage(img, x - r, y - r, r * 2, r * 2);
    };

    /** The same glow drawn straight on the page at full sharpness, for the few that make up a comet's head. */
    const sharpGlow = (rgb: string, x: number, y: number, r: number, alpha: number) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(${rgb},${alpha})`);
      g.addColorStop(0.25, `rgba(${rgb},${0.6 * alpha})`);
      g.addColorStop(0.55, `rgba(${rgb},${0.18 * alpha})`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    };

    let w = 0;
    let h = 0;
    let stars: Star[] = [];
    let shooters: Shooter[] = [];
    let comets: Comet[] = [];
    let sparks: Spark[] = [];
    let lastHeading: number | null = null;
    let sling: Sling | null = null;
    let implosions: Implosion[] = [];
    let dust: Dust[] = [];
    let nextShot = rand(3, 3 + SHOOTING_EVERY);
    let raf = 0;
    let last = 0;
    let scrolledAt = -Infinity;
    let gridLit = false;
    let dpr = 1;
    let t = 0;

    const makeStar = (): Star => {
      const depth = Math.pow(Math.random(), 2.2); // most stars far away and small
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        depth,
        r: 0.35 + depth * 1.35 + (Math.random() < 0.03 ? 0.8 : 0),
        alpha: 0.25 + Math.random() * 0.55 + depth * 0.2,
        twinkle: rand(0.6, 2.8),
        phase: Math.random() * Math.PI * 2,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      };
    };

    const resize = () => {
      const newW = canvas.clientWidth;
      const newH = canvas.clientHeight;
      if (newW === w && newH === h) return;
      // On touch screens a height-only change is the address bar sliding in or out, so keep the same stars
      const keepStars = touch && newW === w;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = newW;
      h = newH;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      glowLayer.width = Math.ceil(w / GLOW_SCALE);
      glowLayer.height = Math.ceil(h / GLOW_SCALE);
      glowCtx.setTransform(1 / GLOW_SCALE, 0, 0, 1 / GLOW_SCALE, 0, 0);
      glowCtx.globalCompositeOperation = "lighter";
      if (keepStars) return;
      const count = Math.min(MAX_STARS, Math.round((w * h) / DENSITY));
      stars = Array.from({ length: count }, makeStar);
    };

    const spawnComet = (x: number, y: number, heading: number, speed: number, turn: number) => {
      const streamers = Array.from({ length: COMET_STREAMERS }, (): Streamer => {
        const across = rand(-1, 1);
        return {
          across,
          reach: rand(0.45, 1) * (1 - 0.3 * Math.abs(across)), // the middle of the fan reaches furthest
          width: rand(0.5, 2.6),
          alpha: rand(0.06, 0.26) * (1 - 0.5 * Math.abs(across)),
          wave: rand(4, 11),
          phase: rand(0, Math.PI * 2),
        };
      });
      comets.push({
        x, y, vx: Math.cos(heading) * speed, vy: Math.sin(heading) * speed, turn, turned: 0, age: 0, done: false, trail: [],
        side: Math.random() < 0.5 ? -1 : 1,
        streamers,
      });
      if (!raf) start();
    };

    /** A puff of ice grains, e.g. where a comet ignites. */
    const burst = (x: number, y: number, count: number, force: number) => {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = rand(0.2, 1) * force;
        sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: rand(0.4, 1), r: rand(0.8, 2.2), heat: Math.random() * 0.5 });
      }
    };

    /** Button: the comet bursts out of the button and arcs off across the page. */
    const fireFromButton = (e: Event) => {
      if (reduceMotion) return;
      const origin = (e as CustomEvent<{ x: number; y: number } | undefined>).detail;
      const x = origin?.x ?? w - 60;
      const y = origin?.y ?? 60;
      let heading = 0;
      let aimDist = 0;
      for (let tries = 0; tries < 20; tries++) {
        // Aim somewhere across the page, then make sure it's a different angle from last time
        const tx = rand(w * 0.05, w * 0.7);
        const ty = rand(h * 0.35, h * 0.95);
        heading = Math.atan2(ty - y, tx - x);
        aimDist = Math.hypot(tx - x, ty - y);
        if (lastHeading === null) break;
        const diff = Math.abs(Math.atan2(Math.sin(heading - lastHeading), Math.cos(heading - lastHeading)));
        if (diff >= MIN_TURN) break;
      }
      lastHeading = heading;
      const speed = rand(COMET_SPEED[0], COMET_SPEED[1]);
      // Curve left or right; start angled the other way so the arc sweeps through the aim point
      // (for a circular arc, the start angle is offset by half the turn made on the way there)
      const turn = rand(COMET_CURVE[0], COMET_CURVE[1]) * (Math.random() < 0.5 ? -1 : 1);
      const arcToAim = Math.sign(turn) * Math.min(Math.abs(turn) * (aimDist / speed), MAX_ARC * 0.7);
      spawnComet(x, y, heading - arcToAim / 2, speed, turn);
      burst(x, y, 26, 260);
    };

    /** Slingshot: how strong the current pull is (0–1) and which way the comet will fly. */
    const slingAim = (sl: Sling) => {
      const dx = sl.ax - sl.px;
      const dy = sl.ay - sl.py;
      const len = Math.hypot(dx, dy) || 1;
      return { power: Math.min(1, len / SLING_FULL), nx: dx / len, ny: dy / len };
    };

    const onPointerDown = (e: PointerEvent) => {
      if (reduceMotion || e.pointerType !== "mouse" || e.button !== 0) return;
      if ((e.target as Element | null)?.closest?.(NO_SLING)) return;
      sling = { ax: e.clientX, ay: e.clientY, px: e.clientX, py: e.clientY, aiming: false };
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!sling) return;
      // The release happened somewhere we couldn't see it (e.g. over another window): let go now
      if (!(e.buttons & 1)) return endSling(true);
      sling.px = e.clientX;
      sling.py = e.clientY;
      if (!sling.aiming && Math.hypot(sling.px - sling.ax, sling.py - sling.ay) > SLING_START) {
        sling.aiming = true;
        // Don't select text while aiming
        window.getSelection()?.removeAllRanges();
        document.body.style.userSelect = "none";
        document.body.style.webkitUserSelect = "none";
      }
    };
    const endSling = (fire: boolean) => {
      if (sling && Math.hypot(sling.px - sling.ax, sling.py - sling.ay) > SLING_START) sling.aiming = true;
      if (sling?.aiming) {
        document.body.style.userSelect = "";
        document.body.style.webkitUserSelect = "";
        if (fire) {
          const { power, nx, ny } = slingAim(sling);
          if (power >= SLING_MIN) {
            const speed = SLING_SPEED[0] + power * (SLING_SPEED[1] - SLING_SPEED[0]);
            const turn = rand(SLING_CURVE[0], SLING_CURVE[1]) * (Math.random() < 0.5 ? -1 : 1);
            spawnComet(sling.ax, sling.ay, Math.atan2(ny, nx), speed, turn);
            burst(sling.ax, sling.ay, Math.round(14 + power * 26), 160 + power * 220);
          } else {
            // Not enough pull: the core collapses in on itself, then crumbles to dust
            implosions.push({ x: sling.ax, y: sling.ay, age: 0, size: 16 + power * 40 });
            for (let i = 0; i < 18; i++) {
              const a = Math.random() * Math.PI * 2;
              const d = rand(25, 55);
              const v = d / IMPLODE_TIME; // arrive at the centre as it collapses
              sparks.push({
                x: sling.ax + Math.cos(a) * d,
                y: sling.ay + Math.sin(a) * d,
                vx: -Math.cos(a) * v,
                vy: -Math.sin(a) * v,
                life: 0,
                max: IMPLODE_TIME,
                r: rand(0.6, 1.4),
                heat: 0,
              });
            }
          }
        }
      }
      sling = null;
    };
    const onPointerUp = (e: PointerEvent) => {
      if (sling) {
        // Use the exact release point, which can be further than the last move on a quick flick
        sling.px = e.clientX;
        sling.py = e.clientY;
      }
      endSling(true);
    };
    const onCancel = () => endSling(true);
    // While pulling, stop the browser starting its own drag or text selection, which would swallow the release
    const onNativeDrag = (e: Event) => {
      if (sling) e.preventDefault();
    };

    const draw = (dt: number) => {
      ctx.clearRect(0, 0, w, h);
      const dx = Math.cos(DRIFT_ANGLE);
      const dy = Math.sin(DRIFT_ANGLE);
      const live = comets.filter((c) => !c.done);

      // Stars (brighten when a comet passes close by)
      for (const s of stars) {
        if (!reduceMotion && !touch) {
          const speed = DRIFT_MIN + s.depth * (DRIFT_MAX - DRIFT_MIN);
          s.x += dx * speed * dt;
          s.y += dy * speed * dt;
          if (s.x < -4) s.x += w + 8;
          if (s.x > w + 4) s.x -= w + 8;
          if (s.y < -4) s.y += h + 8;
          if (s.y > h + 4) s.y -= h + 8;
        }
        // Twinkle: a slow shimmer plus a faster flicker on top
        const tw = reduceMotion
          ? 1
          : 0.55 + 0.3 * Math.sin(t * s.twinkle + s.phase) + 0.15 * Math.sin(t * s.twinkle * 2.7 + s.phase * 1.7);
        let boost = 0;
        for (const c of live) {
          const d = Math.hypot(s.x - c.x, s.y - c.y);
          if (d < COMET_LIGHT) boost = Math.max(boost, 1 - d / COMET_LIGHT);
        }
        const a = Math.min(1, s.alpha * tw * brightness + boost * 0.8);
        const r = s.r * (1 + boost * 0.8);

        if (r > 1.1) {
          if (!s.halo) {
            s.halo = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
            s.halo.addColorStop(0, `rgba(${s.color},0.35)`);
            s.halo.addColorStop(1, `rgba(${s.color},0)`);
          }
          const size = dpr * r * 5;
          ctx.setTransform(size, 0, 0, size, s.x * dpr, s.y * dpr);
          ctx.globalAlpha = a;
          ctx.fillStyle = s.halo;
          ctx.beginPath();
          ctx.arc(0, 0, 1, 0, Math.PI * 2);
          ctx.fill();
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        ctx.globalAlpha = a;
        ctx.fillStyle = `rgb(${s.color})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (reduceMotion) return;

      // Ambient shooting stars: long, thin streaks that cross a good part of the page
      if (!subtle && !isBatteryMode()) nextShot -= dt;
      if (nextShot <= 0) {
        nextShot = SHOOTING_EVERY * rand(0.5, 1.5);
        const angle = (rand(145, 170) * Math.PI) / 180; // down and to the left
        const speed = rand(520, 760);
        shooters.push({
          x: w * rand(0.45, 1.05),
          y: h * rand(-0.05, 0.35),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          max: rand(1.6, 2.4),
        });
      }
      shooters = shooters.filter((sh) => sh.life < sh.max);
      for (const sh of shooters) {
        sh.life += dt;
        sh.x += sh.vx * dt;
        sh.y += sh.vy * dt;
        const p = sh.life / sh.max;
        const fade = Math.min(1, p * 5, (1 - p) * 2.5); // quick fade in, long bright run, gentle fade out
        const tail = 0.2;
        const g = ctx.createLinearGradient(sh.x, sh.y, sh.x - sh.vx * tail, sh.y - sh.vy * tail);
        g.addColorStop(0, `rgba(255,255,255,${0.85 * fade})`);
        g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sh.x, sh.y);
        ctx.lineTo(sh.x - sh.vx * tail, sh.y - sh.vy * tail);
        ctx.stroke();
      }

      // Comets
      ctx.globalCompositeOperation = "lighter";
      if (comets.length) glowCtx.clearRect(0, 0, w + GLOW_SCALE, h + GLOW_SCALE);
      for (const c of comets) {
        if (c.done) continue;
        c.age += dt;
        // Steer along the arc: rotate the velocity a little each frame
        // The bend fades out as the total turn nears MAX_ARC, so every arc straightens out and leaves the screen
        const rot = c.turn * dt * Math.max(0, 1 - Math.abs(c.turned) / MAX_ARC);
        c.turned += rot;
        const cos = Math.cos(rot);
        const sin = Math.sin(rot);
        [c.vx, c.vy] = [c.vx * cos - c.vy * sin, c.vx * sin + c.vy * cos];
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        // Remember recent positions so the tail follows the curved path
        c.trail.unshift({ x: c.x, y: c.y, t: c.age });
        while (c.trail.length > 2 && c.age - c.trail[c.trail.length - 1].t > COMET_TAIL) c.trail.pop();
        const end = c.trail[c.trail.length - 1];
        // Retire once the whole tail has left the screen
        const off = (x: number, y: number) => x < -120 || x > w + 120 || y < -120 || y > h + 120;
        if ((c.age > 0.3 && off(c.x, c.y) && off(end.x, end.y)) || c.age > COMET_MAX_AGE) {
          c.done = true;
          continue;
        }
        const ease = Math.min(1, c.age * 4);
        const shimmer = 0.96 + 0.04 * Math.sin(c.age * 9);

        // Cool light cast on the page around the head
        sharpGlow("135,170,225", c.x, c.y, COMET_LIGHT, 0.2 * ease * shimmer);

        // Points along the flight path with their sideways direction, so the tail can fan out around the curve.
        // u runs from 0 at the head to 1 at the full tail length.
        // Sampled at even time steps (not per frame), so the gas stays smooth at any frame rate.
        const spine: { x: number; y: number; nx: number; ny: number; u: number }[] = [];
        const SAMPLES = 44;
        const flown = Math.min(COMET_TAIL, c.age - end.t);
        for (let i = 0, k = 0; i < SAMPLES; i++) {
          const at = c.age - (flown * i) / (SAMPLES - 1);
          while (k < c.trail.length - 2 && c.trail[k + 1].t > at) k++;
          const a = c.trail[k];
          const b = c.trail[Math.min(k + 1, c.trail.length - 1)];
          const f = a.t > b.t ? Math.max(0, Math.min(1, (a.t - at) / (a.t - b.t))) : 0;
          const len = Math.hypot(a.x - b.x, a.y - b.y) || 1;
          spine.push({
            x: a.x + (b.x - a.x) * f,
            y: a.y + (b.y - a.y) * f,
            nx: -(a.y - b.y) / len,
            ny: (a.x - b.x) / len,
            u: (c.age - at) / COMET_TAIL,
          });
        }
        const fan = (u: number) => 5 + COMET_SPREAD * Math.pow(u, 0.85);

        // Gas: overlapping soft puffs that widen and thin out. One side is blue and long,
        // the other a short, warmer veil of dust, like a real comet's two tails.
        for (const pt of spine) {
          const spread = fan(pt.u);
          const fade = Math.pow(1 - pt.u, 1.5) * ease;
          const sway = Math.sin(pt.u * 7 - c.age * 3) * spread * 0.18;
          const blue = c.side * spread * 0.3 + sway;
          stamp(glow.blue, pt.x + pt.nx * blue, pt.y + pt.ny * blue, 16 + spread * 0.95, 0.19 * fade);
          stamp(glow.white, pt.x + pt.nx * sway, pt.y + pt.ny * sway, 10 + spread * 0.5, 0.15 * fade);
          if (pt.u < 0.6) {
            const veil = -c.side * spread * 0.65;
            stamp(glow.dust, pt.x + pt.nx * veil, pt.y + pt.ny * veil, 14 + spread * 0.9, 0.09 * ease * (1 - pt.u / 0.6));
          }
        }

        // Streamers: fine wisps that leave the head together, fan apart and ripple
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        const tailEnd = spine[spine.length - 1];
        const tailLen = Math.max(1, Math.hypot(tailEnd.x - c.x, tailEnd.y - c.y));
        for (const st of c.streamers) {
          const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, tailLen * st.reach);
          const alpha = st.alpha * ease;
          g.addColorStop(0, `rgba(255,255,255,${alpha})`);
          g.addColorStop(0.35, `rgba(215,230,255,${alpha * 0.7})`);
          g.addColorStop(1, "rgba(130,165,225,0)");
          ctx.strokeStyle = g;
          ctx.lineWidth = st.width;
          ctx.beginPath();
          ctx.moveTo(c.x, c.y);
          for (const pt of spine) {
            if (pt.u > st.reach) break;
            const off = st.across * fan(pt.u) + Math.sin(pt.u * st.wave + st.phase - c.age * 2.5) * 20 * pt.u;
            ctx.lineTo(pt.x + pt.nx * off, pt.y + pt.ny * off);
          }
          ctx.stroke();
        }

        // Head: a faint teal halo around a soft white coma and a bright core
        sharpGlow("120,225,215", c.x, c.y, 50 * shimmer, 0.5 * ease);
        sharpGlow("255,255,255", c.x, c.y, 27 * shimmer, 0.85 * ease);
        sharpGlow("255,255,255", c.x, c.y, 11, ease);

        // Shed ice grains that drift off and fade
        const speed = Math.hypot(c.vx, c.vy);
        const nx = -c.vy / speed;
        const ny = c.vx / speed;
        for (let i = 0; i < 2; i++) {
          const side = rand(-1, 1) * 55;
          sparks.push({
            x: c.x + rand(-4, 4),
            y: c.y + rand(-4, 4),
            vx: c.vx * rand(0.05, 0.2) + nx * side,
            vy: c.vy * rand(0.05, 0.2) + ny * side,
            life: 0,
            max: rand(0.5, 1.3),
            r: rand(0.5, 1.3),
            heat: Math.random(),
          });
        }
      }
      if (comets.length) {
        // Default smoothing on purpose: "high" looks the same on soft glow but halves the frame rate
        ctx.drawImage(glowLayer, 0, 0, glowLayer.width * GLOW_SCALE, glowLayer.height * GLOW_SCALE);
      }
      sparks = sparks.filter((p) => p.life < p.max);
      for (const p of sparks) {
        p.life += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 1 - 1.5 * dt;
        p.vy *= 1 - 1.5 * dt;
        // Ice grains: white, turning pale blue as they fade
        // Never below 0: a slow frame can overshoot the lifetime, and a negative size would crash the animation
        const a = Math.max(0, 1 - p.life / p.max);
        const cool = Math.min(1, (1 - a) * 1.4 + p.heat * 0.3);
        const g = Math.round(255 - 85 * cool);
        const b = Math.round(255 - 45 * cool);
        ctx.fillStyle = `rgba(${g},${b},255,${0.8 * a * (0.7 + Math.random() * 0.3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * a + 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      // Slingshot preview: a rubber band back to the cursor, a glowing core that grows with the pull,
      // and a dotted line showing where the comet will fly
      if (sling?.aiming) {
        const { power, nx, ny } = slingAim(sling);
        // Below the launch threshold everything looks weak and sputtery, so you know to pull further
        const weak = power < SLING_MIN;
        const strength = weak ? 0.45 : 1;
        const flicker = weak ? 0.5 + Math.random() * 0.6 : 0.85 + Math.random() * 0.3;
        ctx.setLineDash([3, 6]);
        ctx.strokeStyle = `rgba(170,200,245,${0.25 + power * 0.25})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(sling.ax, sling.ay);
        ctx.lineTo(sling.px, sling.py);
        ctx.stroke();

        const reach = 70 + power * 280;
        const aim = ctx.createLinearGradient(sling.ax, sling.ay, sling.ax + nx * reach, sling.ay + ny * reach);
        aim.addColorStop(0, `rgba(235,243,255,${(0.5 + power * 0.4) * strength})`);
        aim.addColorStop(1, "rgba(150,185,240,0)");
        ctx.setLineDash([2, 10]);
        ctx.strokeStyle = aim;
        ctx.lineWidth = 2.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sling.ax, sling.ay);
        ctx.lineTo(sling.ax + nx * reach, sling.ay + ny * reach);
        ctx.stroke();
        ctx.setLineDash([]);

        const er = (8 + power * 22) * flicker;
        const core = ctx.createRadialGradient(sling.ax, sling.ay, 0, sling.ax, sling.ay, er);
        core.addColorStop(0, `rgba(255,255,255,${0.95 * strength})`);
        core.addColorStop(0.3, `rgba(190,232,240,${(0.6 + power * 0.3) * strength})`);
        core.addColorStop(1, "rgba(110,190,215,0)");
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.arc(sling.ax, sling.ay, er, 0, Math.PI * 2);
        ctx.fill();
        // A few ice grains spit off the core, more as the pull builds
        if (Math.random() < (0.3 + power * 0.7) * strength) burst(sling.ax, sling.ay, 1, 40 + power * 80);
      }

      // Fizzled shots: the core shrinks to a hot point, then pops into a puff of dust
      implosions = implosions.filter((im) => im.age < IMPLODE_TIME + 0.35);
      for (const im of implosions) {
        const before = im.age;
        im.age += dt;
        if (im.age < IMPLODE_TIME) {
          // Swell briefly, then collapse to a point
          const t = im.age / IMPLODE_TIME;
          const k = t < 0.25 ? 1 + 0.35 * (t / 0.25) : 1.35 * Math.pow(1 - (t - 0.25) / 0.75, 2);
          const r = Math.max(1, im.size * k);
          const g = ctx.createRadialGradient(im.x, im.y, 0, im.x, im.y, r);
          g.addColorStop(0, `rgba(255,255,255,${0.9})`);
          g.addColorStop(0.4, `rgba(180,228,240,${Math.min(0.85, 0.5 * k + 0.2)})`);
          g.addColorStop(1, "rgba(110,190,215,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(im.x, im.y, r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          if (before < IMPLODE_TIME) {
            // Pop: crumble into dust
            for (let i = 0; i < 34; i++) {
              const a = Math.random() * Math.PI * 2;
              const v = rand(15, 75);
              dust.push({ x: im.x, y: im.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: rand(0.9, 1.8), r: rand(0.6, 1.8), shade: rand(0, 1) });
            }
          }
          // A faint shockwave ring
          const p = (im.age - IMPLODE_TIME) / 0.35;
          ctx.strokeStyle = `rgba(200,222,255,${0.35 * (1 - p)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(im.x, im.y, 4 + p * 36, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      ctx.globalCompositeOperation = "source-over";
      comets = comets.filter((c) => !c.done);

      // Dust from fizzled shots: dull blue-grey motes that drift apart, slow down and fade
      dust = dust.filter((d) => d.life < d.max);
      for (const d of dust) {
        d.life += dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.vx *= 1 - 2.2 * dt;
        d.vy *= 1 - 2.2 * dt;
        const a = Math.max(0, 1 - d.life / d.max);
        const c = Math.round(120 + d.shade * 60);
        ctx.fillStyle = `rgba(${c - 14},${c - 5},${c + 6},${0.7 * a})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Light up the background grid around each comet. With none flying the layer is off, so it costs nothing
      if (comets.length) {
        const mask = comets
          .map((c) => `radial-gradient(circle ${COMET_LIGHT}px at ${c.x.toFixed(0)}px ${c.y.toFixed(0)}px, #000, rgba(0,0,0,0.35) 45%, transparent 100%)`)
          .join(", ");
        grid.style.maskImage = mask;
        grid.style.webkitMaskImage = mask;
      }
      if (gridLit !== comets.length > 0) {
        gridLit = comets.length > 0;
        grid.style.display = gridLit ? "block" : "none";
      }
    };

    const tick = (now: number) => {
      // Only the ambient stars are showing: draw less often, and not at all mid-scroll
      const calm = !comets.length && !sparks.length && !shooters.length && !implosions.length && !dust.length && !sling?.aiming;
      if (calm && last && !isBatteryMode()) {
        const scrolling = now - scrolledAt < SCROLL_REST_MS;
        if (scrolling) last = now;
        if (scrolling || now - last < CALM_FRAME_MS) {
          raf = requestAnimationFrame(tick);
          return;
        }
      }
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      t += dt;
      draw(dt);
      // With reduced motion or on battery, rest once nothing is moving
      const rest = reduceMotion ? !comets.length && !sparks.length : calm && isBatteryMode();
      raf = rest ? 0 : requestAnimationFrame(tick);
    };
    const start = () => {
      last = 0;
      raf = requestAnimationFrame(tick);
    };

    resize();
    start();
    const onResize = () => {
      resize();
      last = 0; // resizing wipes the canvas, so redraw on the very next frame
      if (!raf) start();
    };
    // Resting stars start moving again for a comet, or when the charger goes back in
    const wake = () => { if (!raf) start(); };
    const wakeForSling = () => { if (sling?.aiming) wake(); };
    const stopListening = onBatteryMode(wake);
    const onScroll = () => { scrolledAt = performance.now(); };
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener(COMET_EVENT, fireFromButton);
    window.addEventListener(COMET_EVENT, wake);
    window.addEventListener("pointermove", wakeForSling);
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onCancel);
    window.addEventListener("dragstart", onNativeDrag);
    window.addEventListener("selectstart", onNativeDrag);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener(COMET_EVENT, fireFromButton);
      window.removeEventListener(COMET_EVENT, wake);
      window.removeEventListener("pointermove", wakeForSling);
      stopListening();
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onCancel);
      window.removeEventListener("dragstart", onNativeDrag);
      window.removeEventListener("selectstart", onNativeDrag);
      endSling(false);
      cancelAnimationFrame(raf);
    };
  }, [subtle]);

  return (
    // As tall as the screen with the address bar hidden (lvh), so the sky doesn't resize while scrolling
    <div aria-hidden="true" className={`starfield pointer-events-none fixed inset-x-0 top-0 z-0 h-lvh ${visible ? "is-on" : ""}`}>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      <div ref={gridRef} className="comet-grid absolute inset-0 hidden" />
    </div>
  );
}
