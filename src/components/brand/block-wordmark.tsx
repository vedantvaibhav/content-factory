/**
 * Custom "hand-cut block" wordmark for Content Factory.
 * Each glyph is a polygon (plus optional counter) on a 0–100 cap grid,
 * baseline at y=100. Corners get a small deterministic wobble and each
 * letter a slight tilt, so it reads cut-by-hand rather than typeset.
 */

type Pt = [number, number];
type Glyph = { w: number; outer: Pt[]; holes?: Pt[][] };

const G: Record<string, Glyph> = {
  C: { w: 70, outer: [[0, 0], [70, 0], [70, 30], [27, 30], [27, 70], [70, 70], [70, 100], [0, 100]] },
  o: { w: 56, outer: [[0, 24], [56, 24], [56, 100], [0, 100]], holes: [[[22, 44], [34, 44], [34, 80], [22, 80]]] },
  n: { w: 56, outer: [[0, 24], [56, 24], [56, 100], [34, 100], [34, 46], [22, 46], [22, 100], [0, 100]] },
  t: { w: 50, outer: [[13, 4], [36, 4], [36, 26], [50, 26], [50, 46], [36, 46], [36, 100], [13, 100], [13, 46], [0, 46], [0, 26], [13, 26]] },
  e: { w: 56, outer: [[0, 24], [56, 24], [56, 66], [30, 66], [30, 78], [56, 78], [56, 100], [0, 100]], holes: [[[22, 42], [36, 42], [36, 54], [22, 54]]] },
  F: { w: 66, outer: [[0, 0], [66, 0], [66, 27], [28, 27], [28, 42], [56, 42], [56, 64], [28, 64], [28, 100], [0, 100]] },
  a: { w: 56, outer: [[6, 24], [56, 24], [56, 100], [0, 100], [0, 52], [32, 52], [32, 42], [6, 42]], holes: [[[20, 66], [34, 66], [34, 84], [20, 84]]] },
  c: { w: 54, outer: [[0, 24], [54, 24], [54, 46], [24, 46], [24, 78], [54, 78], [54, 100], [0, 100]] },
  r: { w: 52, outer: [[0, 24], [52, 24], [52, 48], [24, 48], [24, 100], [0, 100]] },
  y: { w: 56, outer: [[0, 24], [21, 24], [21, 64], [34, 64], [34, 24], [56, 24], [56, 122], [2, 122], [2, 102], [34, 102], [34, 86], [0, 86]] },
};

const TILT = [-3, 2, -1, 3, -2, 1, -3, 2, -2, 3, -1, 2, -3, 1];
const LIFT = [2, -2, 1, -3, 2, -1, 0, -2, 3, -1, 2, -3, 1, 0];
const GAP = 5;
const WORD_GAP = 30;

function wobble(i: number, k: number) {
  return (((i * 37 + k * 17) % 5) - 2) * 0.9;
}

function pathFor(g: Glyph, i: number) {
  const poly = (pts: Pt[], salt: number) =>
    pts
      .map(([x, y], k) => `${k ? "L" : "M"}${x + wobble(i, k + salt)} ${y + wobble(i + 3, k + salt)}`)
      .join(" ") + " Z";
  return [poly(g.outer, 0), ...(g.holes ?? []).map((h, n) => poly(h, 50 + n * 10))].join(" ");
}

function layoutWord(word: string, startIndex: number, x0: number, y0: number) {
  let x = x0;
  return [...word].map((ch, c) => {
    const g = G[ch];
    const i = startIndex + c;
    const node = { ch, g, i, x, y: y0 + LIFT[i % LIFT.length] };
    x += g.w + GAP;
    return node;
  });
}

function wordWidth(word: string) {
  return [...word].reduce((s, ch) => s + G[ch].w, 0) + GAP * (word.length - 1);
}

export function wordmarkLayout(stacked: boolean) {
  const w1 = "Content";
  const w2 = "Factory";
  const row1 = layoutWord(w1, 0, 0, 0);
  const row2 = stacked
    ? layoutWord(w2, w1.length, 0, 132)
    : layoutWord(w2, w1.length, wordWidth(w1) + WORD_GAP, 0);
  const width = stacked ? Math.max(wordWidth(w1), wordWidth(w2)) : wordWidth(w1) + WORD_GAP + wordWidth(w2);
  const height = stacked ? 132 + 126 : 126;
  // Badge sits above the "a" like a fresh notification; stacked, it tops the last "t".
  const anchor = stacked ? row1[row1.length - 1] : row2[1];
  return {
    nodes: [...row1, ...row2],
    anchor,
    viewBox: `-8 -46 ${width + 16} ${height + 50}`,
  };
}

export function WordmarkGroup({
  stacked = false,
  badge = true,
}: {
  stacked?: boolean;
  badge?: boolean;
}) {
  const { nodes, anchor } = wordmarkLayout(stacked);
  return (
    <g>
      {nodes.map((n) => (
        <path
          key={n.i}
          d={pathFor(n.g, n.i)}
          fill="currentColor"
          fillRule="evenodd"
          transform={`translate(${n.x} ${n.y}) rotate(${TILT[n.i % TILT.length]} ${n.g.w / 2} 100)`}
        />
      ))}
      {badge && (
        <g transform={`translate(${anchor.x + (stacked ? 30 : 22)} ${anchor.y - 40}) rotate(-8)`}>
          <path
            d="M4 0h34a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H26l-7 9-2-9H4a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4z"
            fill="var(--cf-pink)"
          />
          <path
            d="M21 20.5 13.6 13.4a4 4 0 0 1 5.7-5.7l1.7 1.7 1.7-1.7a4 4 0 0 1 5.7 5.7z"
            fill="#fff"
          />
        </g>
      )}
    </g>
  );
}

export function BlockWordmark({
  className = "",
  stacked = false,
  badge = true,
  title = "Content Factory",
}: {
  className?: string;
  stacked?: boolean;
  badge?: boolean;
  title?: string;
}) {
  const { viewBox } = wordmarkLayout(stacked);
  return (
    <svg viewBox={viewBox} className={className} role="img" aria-label={title}>
      <title>{title}</title>
      <WordmarkGroup stacked={stacked} badge={badge} />
    </svg>
  );
}
