/**
 * The manifesto's scroll, in screens since its section reached the top
 * (0..MF_SCREENS): the drafts in a grid, there at once; the drafts cleared and
 * a hand rising with the orb as taste stays human; the hand taking it away;
 * and the three layers that power the humans.
 */
export const MF_SCREENS = 7;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ramp = (x: number, a: number, b: number) => clamp01((x - a) / (b - a));
/** Up over a..b, held, down over c..d. */
const span = (x: number, a: number, b: number, c: number, d: number) =>
  Math.min(ramp(x, a, b), 1 - ramp(x, c, d));

export interface ManifestoStage {
  /** "AI makes a thousand drafts." */
  drafts: number;
  /** The drafts' grid coming in. */
  papersIn: number;
  /** The drafts falling away. */
  papersOut: number;
  /** The hand, risen with the orb in its fingers. */
  hand: number;
  /** "Taste stays human." */
  human: number;
  /** The grey line under it. */
  humanSub: number;
  /** The hand gone again, the orb with it. */
  away: number;
  /** "We power the humans.", and the dots. */
  power: number;
  /** Which layer is up: 0 the Warehouse, 1 every model, 2 the harness. */
  layer: number;
}

export function manifestoAt(m: number): ManifestoStage {
  return {
    drafts: span(m, -0.9, -0.45, 1.2, 1.5),
    papersIn: ramp(m, -0.7, -0.05),
    papersOut: ramp(m, 1.2, 1.9),
    hand: ramp(m, 1.5, 2.4),
    human: span(m, 1.6, 1.95, 3.3, 3.6),
    humanSub: span(m, 1.95, 2.3, 3.3, 3.6),
    away: ramp(m, 3.3, 3.9),
    power: ramp(m, 3.5, 4.05),
    layer: ramp(m, 4.8, 5.4) + ramp(m, 5.8, 6.4),
  };
}
