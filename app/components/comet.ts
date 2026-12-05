/** Event the navbar's comet button fires; the Starfield listens and launches a comet from that point. */
export const COMET_EVENT = "launch-comet";

export function launchComet(origin?: { x: number; y: number }) {
  window.dispatchEvent(new CustomEvent(COMET_EVENT, { detail: origin }));
}
