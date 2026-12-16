/**
 * One scroll, one step. In the story, a wheel or trackpad flick, or a vertical swipe on a phone, moves
 * the page exactly one stop up or down, with a smooth glide. `onStep` fires the moment a step starts, so
 * the copy and the picture can change straight away instead of waiting for the page to arrive.
 *
 * A flick's momentum belongs to that flick: it never takes a second step. Past the story (the form and
 * footer, once they are open) the browser scrolls as usual, and so does anything the page has already
 * handled itself, such as pinch zoom or tilting the globe.
 */

type Options = {
  /** The story's scroll range in px: where p = 0 sits, and how far p = 1 is from it. */
  range: () => { top: number; length: number };
  /** Resting places, as p from 0 to 1, in order. */
  stops: number[];
  /** A step to stop `i` has begun. */
  onStep: (i: number) => void;
  /** While true, wheel scrolling does nothing (a reel is open). */
  hold: () => boolean;
  /** Under reduced motion, steps land at once. */
  instant: () => boolean;
  /** How long the step from stop `from` to stop `to` takes, in ms. Defaults to DURATION. */
  duration?: (from: number, to: number) => number;
};

/** Wheel travel (px) that counts as a flick. */
const FLICK = 24;
/** Finger travel (px) that counts as a swipe. */
const SWIPE = 36;
/** A gap this long (ms) between wheel events starts a new flick. */
const GAP = 180;
/** How long one step takes (ms). */
const DURATION = 850;

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export function initStepper({ range, stops, onStep, hold, instant, duration }: Options): () => void {
  let target = -1; // the stop a step is heading to; -1 when resting
  let raf = 0;
  let from = 0;
  let to = 0;
  let start = 0;
  let length = DURATION;
  let expected = 0; // where the page should be this frame; anything else means someone else scrolled

  const y = (i: number) => {
    const r = range();
    return r.top + stops[i] * r.length;
  };
  const p = () => {
    const r = range();
    return (window.scrollY - r.top) / Math.max(1, r.length);
  };
  const nearest = () => {
    const now = p();
    let best = 0;
    stops.forEach((s, i) => {
      if (Math.abs(s - now) < Math.abs(stops[best] - now)) best = i;
    });
    return best;
  };

  const frame = (now: number) => {
    if (Math.abs(window.scrollY - expected) > 3) {
      // A key, the scrollbar or a jump link moved the page mid-step: let it.
      target = -1;
      raf = 0;
      return;
    }
    const t = Math.min(1, (now - start) / length);
    expected = Math.round(from + (to - from) * easeInOut(t));
    window.scrollTo({ top: expected, behavior: "instant" });
    if (t < 1) raf = requestAnimationFrame(frame);
    else {
      target = -1;
      raf = 0;
    }
  };

  /** Step one stop in `dir`. Returns false when there is nowhere to go. */
  const go = (dir: 1 | -1) => {
    const here = target >= 0 ? target : nearest();
    // Between stops (after a native scroll), the first step only settles on the stop ahead.
    const off = p() - stops[here];
    const next = target < 0 && Math.abs(off) > 0.02 && Math.sign(off) === dir ? here : here + dir;
    if (next < 0 || next >= stops.length) return false;
    length = duration?.(here, next) ?? DURATION;
    target = next;
    onStep(next);
    from = window.scrollY;
    to = y(next);
    if (instant()) {
      cancelAnimationFrame(raf);
      raf = 0;
      target = -1;
      window.scrollTo({ top: to, behavior: "instant" });
      return true;
    }
    start = performance.now();
    expected = Math.round(from);
    if (!raf) raf = requestAnimationFrame(frame);
    return true;
  };

  /** The story is where steps happen; below it (the form and footer), the page scrolls as usual. */
  const inStory = (dir: number) => {
    const now = p();
    if (now > 1.001) return false;
    if (dir > 0 && target < 0 && now >= stops[stops.length - 1] - 0.001) return false; // at the end, going on
    return true;
  };

  // Wheel and trackpad: each flick, momentum and all, is one step.
  let lastWheel = 0;
  let lastAbs = 0;
  let acc = 0;
  let used = false;
  const onWheel = (e: WheelEvent) => {
    if (e.defaultPrevented || e.ctrlKey) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if (hold()) {
      e.preventDefault();
      return;
    }
    const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY;
    const now = performance.now();
    const abs = Math.abs(dy);
    // A new flick: after a pause, after a turn of direction, or a fresh push while the last one's momentum fades.
    if (now - lastWheel > GAP || Math.sign(dy) !== Math.sign(acc) || (target < 0 && used && abs > lastAbs * 1.6 && abs > 12)) {
      acc = 0;
      used = false;
    }
    lastWheel = now;
    lastAbs = abs;
    if (!inStory(dy) && !used) return;
    e.preventDefault();
    if (used) return;
    acc += dy;
    if (Math.abs(acc) >= FLICK) {
      used = true;
      go(acc > 0 ? 1 : -1);
    }
  };

  // Phones: each vertical swipe is one step. Sideways swipes are left to the globe.
  let touch: { x: number; y: number; mode: "" | "step" | "native" } | null = null;
  const onTouchStart = (e: TouchEvent) => {
    touch = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, mode: "" } : null;
  };
  const onTouchMove = (e: TouchEvent) => {
    if (!touch || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - touch.x;
    const dy = touch.y - e.touches[0].clientY; // finger up = page down
    if (!touch.mode) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 6) return;
      touch.mode = Math.abs(dy) > Math.abs(dx) && !hold() && inStory(dy) ? "step" : "native";
    }
    if (touch.mode !== "step") return;
    e.preventDefault();
    if (Math.abs(dy) >= SWIPE) {
      go(dy > 0 ? 1 : -1);
      touch.mode = "native"; // one step per swipe; the rest of this swipe is spent
      touch.y = -1e6;
    }
  };
  const onTouchEnd = () => {
    touch = null;
  };

  window.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("touchstart", onTouchStart, { passive: true });
  window.addEventListener("touchmove", onTouchMove, { passive: false });
  window.addEventListener("touchend", onTouchEnd, { passive: true });
  window.addEventListener("touchcancel", onTouchEnd, { passive: true });
  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("wheel", onWheel);
    window.removeEventListener("touchstart", onTouchStart);
    window.removeEventListener("touchmove", onTouchMove);
    window.removeEventListener("touchend", onTouchEnd);
    window.removeEventListener("touchcancel", onTouchEnd);
  };
}
