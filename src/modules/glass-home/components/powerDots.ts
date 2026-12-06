import { STAR_COLOURS } from '../lib/palette';

/**
 * The dots beside "We power the humans", on a canvas. They burst out of the
 * orb (it lands in the middle of the canvas) and settle into the layer
 * that's up:
 *   0, the Warehouse: dots stacked on three shelves, everything kept.
 *   1, every model: six clusters, one per kind of model.
 *   2, the harness: the clusters on a ring, each wired into a hub in the
 *      middle (the agency's taste, in the orb's colours), pulses running in
 *      along every wire.
 * Positions are 0..1 in the canvas; between layers each dot slides on.
 */
const N = 150;
const KINDS = 6;
type P = [number, number];

const shelves: P[] = Array.from({ length: N }, (_, i) => {
  const col = i % 17;
  const row = Math.floor(i / 17);
  const shelf = Math.floor(row / 3);
  return [0.08 + (col * 0.84) / 16, 0.16 + shelf * 0.3 + (row % 3) * 0.075];
});

/** A sunflower spiral of `count` dots about c, radius r: even, round, never overlapping. */
const spiral = (c: P, k: number, r: number, squash = 1.2): P => {
  const rr = r * Math.sqrt((k + 0.5) / 25);
  const a = k * 2.39996;
  return [c[0] + rr * Math.cos(a), c[1] + rr * Math.sin(a) * squash];
};

const GRID: P[] = [
  [0.2, 0.28],
  [0.5, 0.2],
  [0.8, 0.28],
  [0.22, 0.72],
  [0.5, 0.8],
  [0.8, 0.72],
];
const clusters: P[] = Array.from({ length: N }, (_, i) =>
  spiral(GRID[i % KINDS], Math.floor(i / KINDS), 0.11)
);

const HUB: P = [0.5, 0.5];
const RING: P[] = Array.from({ length: KINDS }, (_, k) => {
  const a = -Math.PI / 2 + (k * Math.PI * 2) / KINDS;
  return [HUB[0] + Math.cos(a) * 0.36, HUB[1] + Math.sin(a) * 0.4];
});
const ringed: P[] = Array.from({ length: N }, (_, i) =>
  spiral(RING[i % KINDS], Math.floor(i / KINDS), 0.075)
);

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** Back-out: past 1 and back, so a dot overshoots its place and settles. */
const backOut = (t: number) => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2);

function dotAt(i: number, power: number, layer: number, t: number): P {
  const settled =
    layer <= 1
      ? lerp(shelves[i], clusters[i], ease(clamp01(layer)))
      : lerp(clusters[i], ringed[i], ease(clamp01(layer - 1)));
  const wobble: P = [Math.sin(t * 0.9 + i) * 0.004, Math.cos(t * 0.7 + i * 1.3) * 0.004];
  // The burst: every dot flies out of the orb at once, past its place, and settles.
  const out = clamp01(power * 1.5 - (i / N) * 0.25);
  const k = backOut(out);
  return [
    HUB[0] + (settled[0] + wobble[0] - HUB[0]) * k,
    HUB[1] + (settled[1] + wobble[1] - HUB[1]) * k,
  ];
}

/** A wire from a cluster on the ring to the hub: a gentle curve, bowed sideways. */
const wireAt = (k: number, u: number): P => {
  const a = RING[k];
  const mid: P = [
    (a[0] + HUB[0]) / 2 + (HUB[1] - a[1]) * 0.25,
    (a[1] + HUB[1]) / 2 + (a[0] - HUB[0]) * 0.25,
  ];
  const v = 1 - u;
  return [
    v * v * a[0] + 2 * v * u * mid[0] + u * u * HUB[0],
    v * v * a[1] + 2 * v * u * mid[1] + u * u * HUB[1],
  ];
};

/** The orb's sprite sheet (6×6 frames, the sphere 76% of a frame) and the frame showing. */
export interface OrbSprite {
  image: HTMLImageElement;
  frame: number;
}

export function drawPowerDots(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  power: number,
  layer: number,
  t: number,
  orb: OrbSprite | null
): void {
  ctx.clearRect(0, 0, w, h);
  if (power <= 0) return;
  const r = Math.max(2.4, Math.min(w, h) * 0.0075);
  const harness = clamp01((layer - 1.35) / 0.65);

  // The wires, drawn in from each cluster to the hub as the harness comes up.
  if (harness > 0) {
    ctx.lineWidth = Math.max(1, r * 0.45);
    for (let k = 0; k < KINDS; k++) {
      ctx.beginPath();
      const steps = 40;
      for (let s = 0; s <= steps * harness; s++) {
        const [x, y] = wireAt(k, s / steps);
        if (s === 0) ctx.moveTo(x * w, y * h);
        else ctx.lineTo(x * w, y * h);
      }
      ctx.strokeStyle = 'rgba(11, 11, 12, 0.22)';
      ctx.stroke();
    }
  }

  for (let i = 0; i < N; i++) {
    const [x, y] = dotAt(i, power, layer, t);
    ctx.beginPath();
    ctx.arc(x * w, y * h, r, 0, Math.PI * 2);
    ctx.fillStyle =
      i % 9 === 0 ? STAR_COLOURS[(i / 9) % STAR_COLOURS.length] : 'rgba(11, 11, 12, 0.78)';
    ctx.fill();
  }

  if (harness > 0) {
    // Pulses running in along every wire: the models, put to the agency's work.
    for (let k = 0; k < KINDS; k++) {
      for (let p = 0; p < 2; p++) {
        const u = (t * 0.35 + k / KINDS + p * 0.5) % 1;
        const [x, y] = wireAt(k, u);
        const g = ctx.createRadialGradient(x * w, y * h, 0, x * w, y * h, r * 3.2);
        const c = STAR_COLOURS[k % STAR_COLOURS.length];
        g.addColorStop(0, c);
        g.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.globalAlpha = harness;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x * w, y * h, r * 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    // The hub: the agency's taste, the orb itself, glowing.
    const hr = Math.min(w, h) * 0.075 * ease(harness);
    const [cx, cy] = [HUB[0] * w, HUB[1] * h];
    const glow = ctx.createRadialGradient(cx, cy, hr * 0.6, cx, cy, hr * 2.4);
    glow.addColorStop(0, 'rgba(191, 90, 242, 0.25)');
    glow.addColorStop(1, 'rgba(191, 90, 242, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, hr * 2.4, 0, Math.PI * 2);
    ctx.fill();
    if (orb && hr > 0) {
      const cell = orb.image.naturalWidth / 6;
      const side = (hr * 2) / 0.7625;
      ctx.drawImage(
        orb.image,
        (orb.frame % 6) * cell,
        Math.floor(orb.frame / 6) * cell,
        cell,
        cell,
        cx - side / 2,
        cy - side / 2,
        side,
        side
      );
    }
  }
}
