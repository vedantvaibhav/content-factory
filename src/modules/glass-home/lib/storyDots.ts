import { STORY_INKS } from './palette';

/**
 * The story's dot art, on one canvas over the stage. Every dot starts as one
 * of the paper's own dots (the 28 px grid, glass-home.css --gh-dots) and
 * flies from there into the drawing, so the drawing is made of the
 * background:
 *   memory:  the Warehouse: folders drawn in dots down each side of the
 *            text, each named, the files dropping into them in grey.
 *   harness: the models as six clusters of dots, three out each side,
 *            each wired in to it by a dotted line, sharp dots running in along it.
 * `v` is how far the scene is in (0..1); `box` is half the size of the text
 * being read, in CSS px, so nothing is drawn over it.
 */

export type DotScene = 'memory' | 'harness';

interface Box {
  hw: number;
  hh: number;
  /** The mono face, for labels. */
  mono: string;
}

/** The paper's dot pitch and colour (glass-home.css, --gh-dots). */
export const PITCH = 28;
/** The dots repeat in a tile this wide, centred on the window (glass-home.css, the --gh-dots backgrounds). */
const TILE = 392;
const PAPER_DOT = [176, 182, 188];
const INK = [11, 11, 12];

/** Under this width the page is a phone's: the art goes above and below the text (glass-home.css, max-width: 767px). */
export const isNarrow = (w: number) => w < 768;
/** The room kept clear at the screen's edge. */
export const edgePad = (w: number) => Math.max(24, w * 0.025);

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (x: number) => x * x * (3 - 2 * x);
const hash = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};

/**
 * The paper dot nearest a point. The dots sit 14 px into each 28 px cell,
 * the pattern centred on the window across and starting at its top.
 */
export function paperDot(w: number, x: number, y: number): [number, number] {
  const ox = (w - TILE) / 2 + PITCH / 2;
  return [ox + Math.round((x - ox) / PITCH) * PITCH, PITCH / 2 + Math.round((y - PITCH / 2) / PITCH) * PITCH];
}

function rgb(c: number[], a = 1) {
  return `rgba(${c[0] | 0}, ${c[1] | 0}, ${c[2] | 0}, ${a})`;
}

/** A landed dot's fill, per colour (the flight's last value). */
const LANDED = new WeakMap<number[], string>();
function landed(colour: number[]) {
  let fill = LANDED.get(colour);
  if (!fill) LANDED.set(colour, (fill = rgb(colour, 0.55 + 0.4)));
  return fill;
}

/**
 * One dot of the drawing: from its paper dot (grey, the paper's size) to
 * where it belongs (ink, or a colour), as p goes 0 → 1.
 */
function fly(
  ctx: CanvasRenderingContext2D,
  w: number,
  id: number,
  tx: number,
  ty: number,
  p: number,
  r: number,
  colour: number[] = INK
) {
  if (p <= 0) return;
  ctx.beginPath();
  if (p >= 1) {
    // Landed, as most are most of the time: no flight to work out.
    ctx.arc(tx, ty, r, 0, Math.PI * 2);
    ctx.fillStyle = landed(colour);
    ctx.fill();
    return;
  }
  // Each dot comes from a paper dot somewhere near where it is going.
  const [sx, sy] = paperDot(w, tx + (hash(id) - 0.5) * 220, ty + (hash(id + 0.5) - 0.5) * 220);
  const e = smooth(p);
  const x = sx + (tx - sx) * e;
  const y = sy + (ty - sy) * e;
  const c = PAPER_DOT.map((v, i) => v + (colour[i] - v) * e);
  ctx.arc(x, y, 1.1 + (r - 1.1) * e, 0, Math.PI * 2);
  ctx.fillStyle = rgb(c, 0.55 + 0.4 * e);
  ctx.fill();
}

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const STARS = STORY_INKS.map(hex);

/**
 * A folder in dots, at half the paper's pitch so its outline reads as a line:
 * the tab, then the body. Every other dot of it is one of the paper's own.
 */
const FOLDER = [
  '.#####.........',
  '#.....#........',
  '###############',
  '#.............#',
  '#.............#',
  '#.............#',
  '#.............#',
  '#.............#',
  '#.............#',
  '#.............#',
  '###############',
];
/** Its size in paper pitches. */
const FOLDER_W = (FOLDER[0].length - 1) / 2;
const FOLDER_H = (FOLDER.length - 1) / 2;
/** The files in it: three lines, like a listing, on these rows. */
const FILE_ROWS = [4, 6, 8];
/** What the Warehouse keeps, a folder each: the paragraph's three, then three more. */
const FOLDERS = ['briefs/', 'assets/', 'decisions/', 'brand-book/', 'feedback/', 'what-sold/'];

/**
 * The Warehouse: six folders, three down each side of the text (on a phone,
 * three above and three below). Each is drawn by the paper's own dots: they
 * darken into the folder's outline, then its files are listed inside, a line
 * each in the mark's colours, and its name is written under it like a path.
 */
function memory(ctx: CanvasRenderingContext2D, w: number, h: number, v: number, t: number, box: Box) {
  const cx = w / 2;
  const cy = h / 2;
  const narrow = isNarrow(w);
  const pad = edgePad(w);
  const spots: { x: number; y: number }[] = [];
  let p = PITCH;

  if (!narrow) {
    // A column each side, on the paper's own dots where the screen is tall
    // enough; three folders, a name and a gap under each.
    p = Math.max(12, Math.min(PITCH, Math.floor((h - 190) / 22)));
    const x0 = box.hw + 56;
    const x1 = w / 2 - pad;
    const step = 8 * p;
    const top = cy - (2 * step + FOLDER_H * p + p) / 2;
    for (const side of [-1, 1]) {
      const left = side < 0 ? cx - x1 + (x1 - x0 - FOLDER_W * p) / 2 : cx + x0 + (x1 - x0 - FOLDER_W * p) / 2;
      for (let k = 0; k < 3; k++) {
        const [sx, sy] = p === PITCH ? paperDot(w, left, top + k * step) : [left, top + k * step];
        spots.push({ x: sx, y: sy });
      }
    }
  } else {
    // Three across, above the text and below it.
    p = Math.max(8, Math.floor((w - 2 * pad) / 25));
    const left = (w - 25 * p) / 2;
    for (const side of [-1, 1]) {
      const y = side < 0 ? cy - box.hh - 44 - FOLDER_H * p - 18 : cy + box.hh + 44;
      for (let k = 0; k < 3; k++) spots.push({ x: left + k * 9 * p, y });
    }
  }

  // The folder's own pitch: half the paper's.
  const g = p / 2;
  const r = Math.max(1.3, Math.min(2.3, g * 0.17));
  let n = 0;
  ctx.font = `500 ${narrow ? 10 : 12}px ${box.mono}`;
  ctx.letterSpacing = '0.4px';
  ctx.textBaseline = 'top';
  spots.forEach((spot, k) => {
    // The folders come one after another, top to bottom, left then right.
    const vk = clamp01(v * 1.5 - k * 0.07);
    FOLDER.forEach((line, row) => {
      for (let col = 0; col < line.length; col++, n++) {
        if (line[col] !== '#') continue;
        fly(ctx, w, n, spot.x + col * g, spot.y + row * g, clamp01(vk * 2 - hash(n + 5) * 0.5), r);
      }
    });
    // The files: a line each, as long as its name, in one of the story's
    // greys, written in from the left once the folder is drawn.
    FILE_ROWS.forEach((row, f) => {
      const id = k * 31 + f;
      const len = 4 + Math.floor(hash(id + 2) * 7);
      const colour = STARS[(k + f * 2) % STARS.length];
      for (let i = 0; i < len; i++) {
        const pf = clamp01(vk * 2.6 - 1.2 - f * 0.12 - i * 0.03);
        const glow = 0.5 + 0.5 * Math.sin(t * 1.3 + id + i * 0.5);
        fly(ctx, w, 4000 + id * 16 + i, spot.x + (2 + i) * g, spot.y + row * g, pf, r * (0.92 + 0.12 * glow), colour);
      }
    });
    // Its name, as a path.
    const e = smooth(clamp01(vk * 2 - 0.9));
    if (e > 0) {
      ctx.save();
      ctx.globalAlpha = e;
      ctx.fillStyle = 'rgb(58, 62, 70)';
      ctx.fillText(FOLDERS[k], spot.x - r, spot.y + FOLDER_H * p + (narrow ? 9 : 14));
      ctx.restore();
    }
  });
}

const WIRE = rgb(INK, 0.38);
const PULSE = rgb(INK);

function harness(ctx: CanvasRenderingContext2D, w: number, h: number, v: number, t: number, box: Box) {
  const cx = w / 2;
  const cy = h / 2;
  const kinds = 6;
  const narrow = isNarrow(w);
  const r = Math.max(2, Math.min(w, h) * 0.0026);
  // Well out from the text, towards the edges of the screen.
  const rx = box.hw + (w / 2 - box.hw) * 0.66;
  const ry = box.hh + (h / 2 - box.hh) * 0.7;
  // Thirty dots a cluster, about a paper pitch apart.
  const DOTS = 30;
  const size = PITCH * Math.sqrt(DOTS / Math.PI) * (narrow ? 0.55 : Math.min(1, Math.min(w, h) / 800));
  const wire = clamp01((v - 0.35) / 0.5);
  let n = 0;
  for (let k = 0; k < kinds; k++) {
    // Three a side, out to the left and right, clear of the lines above and
    // below. On a phone, three above the text and three below.
    const side = k < 3 ? -1 : 1;
    const a = (side < 0 ? Math.PI : 0) + side * ((k % 3) - 1) * 0.62;
    const ax = narrow ? cx + ((k % 3) - 1) * w * 0.3 : cx + Math.cos(a) * rx;
    const ay = narrow
      ? cy + side * (box.hh + 40 + (h / 2 - box.hh - 40) * 0.55)
      : cy + Math.sin(a) * ry * 1.15;
    // Where the wire meets the text: just outside it, towards the cluster.
    const ex = narrow ? cx + ((k % 3) - 1) * box.hw * 0.6 : cx + Math.cos(a) * (box.hw + 24);
    const ey = narrow ? cy + side * (box.hh + 16) : cy + Math.sin(a) * (box.hh + 24);
    const mx = (ax + ex) / 2 + (ey - ay) * 0.2;
    const my = (ay + ey) / 2 + (ax - ex) * 0.2;
    const at = (u: number): [number, number] => {
      const q = 1 - u;
      return [q * q * ax + 2 * q * u * mx + u * u * ex, q * q * ay + 2 * q * u * my + u * u * ey];
    };
    const colour = STARS[k % STARS.length];

    // The wire: a line of dots, laid from the cluster in to the text.
    const len = Math.hypot(ex - ax, ey - ay);
    const steps = Math.max(6, Math.round(len / (PITCH / 2)));
    ctx.beginPath();
    for (let s = 2; s < steps; s++) {
      const u = s / steps;
      if (u > wire) break;
      const [x, y] = at(u);
      ctx.moveTo(x + r * 0.6, y);
      ctx.arc(x, y, r * 0.6, 0, Math.PI * 2);
    }
    ctx.fillStyle = WIRE;
    ctx.fill();

    // The cluster: a sunflower of dots, each from the paper.
    for (let i = 0; i < DOTS; i++, n++) {
      const p = clamp01(v * 1.6 - k * 0.05 - hash(n + 11) * 0.4);
      const rr = size * Math.sqrt((i + 0.5) / DOTS);
      const ang = i * 2.39996 + t * 0.18 * (k % 2 ? -1 : 1);
      fly(ctx, w, n + 500, ax + Math.cos(ang) * rr, ay + Math.sin(ang) * rr, p, r, i % 5 === 0 ? colour : INK);
    }

    // Pulses running in along the wire: a short run of sharp dots, the
    // lead one largest, no glow.
    if (wire >= 1) {
      ctx.beginPath();
      for (let p = 0; p < 2; p++) {
        const u0 = (t * 0.35 + k / kinds + p * 0.5) % 1;
        for (let d = 0; d < 3; d++) {
          const u = u0 - d * (PITCH / 2 / len);
          if (u < 0.08) break;
          const [x, y] = at(u);
          const rd = r * (1.25 - d * 0.25);
          ctx.moveTo(x + rd, y);
          ctx.arc(x, y, rd, 0, Math.PI * 2);
        }
      }
      ctx.fillStyle = PULSE;
      ctx.fill();
    }
  }
}

export function drawStoryDots(
  ctx: CanvasRenderingContext2D,
  scene: DotScene,
  w: number,
  h: number,
  v: number,
  t: number,
  box: Box
): void {
  if (scene === 'memory') memory(ctx, w, h, v, t, box);
  else harness(ctx, w, h, v, t, box);
}
