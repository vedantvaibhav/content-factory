/**
 * The glass home's scroll, in screens (scrollY / viewport height). The rhythm
 * is the reference's, measured at 1440×900 (one card a screen, the scroll
 * resting on each; the cards gone 600 px after the last; the white sheet
 * rising over 1040 px), with a shorter opening and close: the mark turns
 * from the very first scroll and the cards start coming in at once, the first
 * landing 1.6 screens down; after the last card the mark goes with the
 * cards (still set back behind them) as the white sheet rises straight on,
 * one scroll from the last card to the white.
 */
export const CARD0 = 1.6;
const WHITE_AFTER_LAST = 0.35;
const WHITE_SPAN = 1;
/** How far a scroll must move off a resting place before it carries on in that direction. */
const NUDGE = 0.06;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** 0 at `a`, 1 at `b`, straight between. */
const ramp = (x: number, a: number, b: number) => clamp01((x - a) / (b - a));

export interface Stops {
  /** Where the last card rests. */
  last: number;
  whiteFrom: number;
  whiteTo: number;
  /** The whole track: it ends as the sheet covers the screen, and the manifesto takes over. */
  end: number;
}

export function stops(cards: number): Stops {
  const last = CARD0 + cards - 1;
  const whiteFrom = last + WHITE_AFTER_LAST;
  const whiteTo = whiteFrom + WHITE_SPAN;
  return { last, whiteFrom, whiteTo, end: whiteTo };
}

export interface Stage {
  /** The hero's line and scroll cue: 1 at rest, 0 once the scroll starts. */
  hero: number;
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
  return {
    hero: 1 - ramp(s, 0.04, 0.15),
    float: ramp(s, 0, 0.2),
    recede: ramp(s, 0.7, 1.2),
    cards: Math.min(ramp(s, 0.3, 0.9), 1 - ramp(s, last + 0.3, last + 0.7)),
    index: s - CARD0,
    gone: ramp(s, last + 0.3, last + 0.7),
    white: ramp(s, whiteFrom, whiteTo),
  };
}

/**
 * Where a scroll that has stopped at `s` should come to rest, or null where it
 * is free: on the nearest card through the cards, and between the last card
 * and the white either on that card or with the sheet all the way up (never
 * in the dark between, never half way up). `dir` is the way the scroll was
 * last going (1 down, -1 up, 0 unknown): a small move off either end carries
 * on to the other.
 */
export function snapTarget(s: number, cards: number, dir = 0): number | null {
  const { last, whiteTo } = stops(cards);
  if (s >= CARD0 - 0.4 && s <= last) {
    return CARD0 + Math.min(cards - 1, Math.max(0, Math.round(s - CARD0)));
  }
  if (s > last && s < whiteTo) {
    if (dir > 0) return s > last + NUDGE ? whiteTo : last;
    if (dir < 0) return s < whiteTo - NUDGE ? last : whiteTo;
    return s < (last + whiteTo) / 2 ? last : whiteTo;
  }
  return null;
}
