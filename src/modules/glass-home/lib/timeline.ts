/**
 * The glass home's scroll, in screens (scrollY / viewport height). The rhythm
 * is the reference's, measured at 1440×900 (one card a screen, the scroll
 * resting on each; the cards gone 600 px after the last; the white sheet
 * rising over 1040 px), with a shorter opening and close: the mark turns
 * from the very first scroll and the cards start coming in at once, the first
 * landing 1.6 screens down; after the last card the mark goes with the
 * cards (still set back behind them) as the white sheet rises straight on,
 * one scroll from the last card to the white.
 *
 * Before all that, the opening: the mark alone, big, then one scroll down
 * (to TITLE, where the scroll rests) it is smaller and higher with the line
 * beneath it, and the scroll after that sets everything above going.
 */
export const TITLE = 0.7;
export const CARD0 = TITLE + 1.6;
const WHITE_AFTER_LAST = 0.35;
const WHITE_SPAN = 1;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** 0 at `a`, 1 at `b`, straight between. */
const ramp = (x: number, a: number, b: number) => clamp01((x - a) / (b - a));

export interface Stops {
  /** Where the last card rests. */
  last: number;
  whiteFrom: number;
  whiteTo: number;
  /** The whole track: it ends as the sheet covers the screen. */
  end: number;
}

export function stops(cards: number): Stops {
  const last = CARD0 + cards - 1;
  const whiteFrom = last + WHITE_AFTER_LAST;
  const whiteTo = whiteFrom + WHITE_SPAN;
  return { last, whiteFrom, whiteTo, end: whiteTo };
}

export interface Stage {
  /** The opening: 0 the mark alone and big, 1 the mark smaller and up, the line under it. */
  title: number;
  /** The hero's line: in as the mark makes room for it, out as the scroll goes on from there. */
  hero: number;
  /** The nudge to scroll: there until the scroll goes on from the title. */
  cue: number;
  /** The mark turning free, from the very first scroll. */
  float: number;
  /** The mark turned edge-on and set back, behind the cards. */
  recede: number;
  /** The cards in the room: 0 before they arrive and after they leave. */
  cards: number;
  /** Which card is centred, fractional and unclamped (negative before the first). */
  index: number;
  /** The mark leaving with the cards: 0 there, 1 gone. */
  gone: number;
  /** The white sheet: 0 below the screen, 1 covering it. */
  white: number;
}

export function stageAt(s: number, cards: number): Stage {
  const { last, whiteFrom, whiteTo } = stops(cards);
  const leave = 1 - ramp(s, TITLE + 0.04, TITLE + 0.15);
  return {
    title: ramp(s, 0, TITLE * 0.9),
    hero: Math.min(ramp(s, TITLE * 0.4, TITLE * 0.9), leave),
    cue: leave,
    float: ramp(s, TITLE, TITLE + 0.2),
    recede: ramp(s, TITLE + 0.7, TITLE + 1.2),
    cards: Math.min(ramp(s, TITLE + 0.3, TITLE + 0.9), 1 - ramp(s, last + 0.3, last + 0.7)),
    index: s - CARD0,
    gone: ramp(s, last + 0.3, last + 0.7),
    white: ramp(s, whiteFrom, whiteTo),
  };
}

/**
 * The places the scroll rests, in order: the mark alone, the title, each
 * card, the white sheet all the way up. A scroll that stops between two is drawn onto the nearer.
 */
function restStops(cards: number): number[] {
  const { whiteTo } = stops(cards);
  return [0, TITLE, ...Array.from({ length: cards }, (_, i) => CARD0 + i), whiteTo];
}

/** How far from where it last rested a scroll must go to be carried on to the next resting place. */
const ONWARD = 0.06;

/**
 * Where a scroll that has stopped at `s` should come to rest, never between
 * two resting places. A scroll that has gone a little way from `from` (where
 * it last rested) is carried on the way it was going, so it never pulls back
 * to where it began; a nudge too small to count settles back.
 */
export function snapTarget(s: number, from: number, cards: number): number {
  const all = restStops(cards);
  if (s <= all[0]) return all[0];
  if (s >= all[all.length - 1]) return all[all.length - 1];
  const b = all.findIndex((x) => x >= s);
  const lo = all[b - 1];
  const hi = all[b];
  if (hi === s) return hi;
  if (s - from > ONWARD) return hi;
  if (from - s > ONWARD) return lo;
  return s - lo < hi - s ? lo : hi;
}
