/**
 * herdunherd logo, built on one pixel grid.
 *
 * Unit grid: 1 unit = one pixel. Stems are 1 unit, the x-height is 5, ascenders rise 2 more.
 * Curves become 45° chamfers, the same move the symbol makes.
 * Symbol: a 3×3 grid of 2-unit cells. Three squares hold formation; the centre breaks out
 * along a 45° path to the corner.
 */

type Pt = [number, number];
type Glyph = { w: number; outer: Pt[]; hole?: Pt[] };

// y grows downward. Baseline y = 5, x-height top y = 0, ascender top y = -2.
const GLYPHS: Record<string, Glyph> = {
  h: { w: 4, outer: [[0, -2], [1, -2], [1, 0], [3, 0], [4, 1], [4, 5], [3, 5], [3, 1], [1, 1], [1, 5], [0, 5]] },
  e: {
    w: 4,
    outer: [[1, 0], [3, 0], [4, 1], [4, 3], [1, 3], [1, 4], [4, 4], [4, 5], [1, 5], [0, 4], [0, 1]],
    hole: [[1, 1], [3, 1], [3, 2], [1, 2]],
  },
  r: { w: 3, outer: [[0, 0], [2, 0], [3, 1], [1, 1], [1, 5], [0, 5]] },
  d: {
    w: 4,
    outer: [[1, 0], [3, 0], [3, -2], [4, -2], [4, 5], [1, 5], [0, 4], [0, 1]],
    hole: [[1, 1], [3, 1], [3, 4], [1, 4]],
  },
  // u is n turned 180°.
  u: { w: 4, outer: [[0, 0], [1, 0], [1, 4], [3, 4], [3, 0], [4, 0], [4, 5], [1, 5], [0, 4]] },
  n: { w: 4, outer: [[0, 0], [3, 0], [4, 1], [4, 5], [3, 5], [3, 1], [1, 1], [1, 5], [0, 5]] },
};

const WORD = "herdunherd";
const TRACK = 1; // one unit between letters
export const ASCENDER = 2;
export const XHEIGHT = 5;

function toPath(pts: Pt[], dx: number) {
  return `M${pts.map(([x, y]) => `${x + dx} ${y}`).join(" L")} Z`;
}

/** Glyph layout: each letter's x offset in units. */
export const wordLayout = (() => {
  let x = 0;
  const letters = [...WORD].map((ch) => {
    const g = GLYPHS[ch];
    const at = x;
    x += g.w + TRACK;
    return { ch, at, g };
  });
  return { letters, width: x - TRACK };
})();

/** Each letter as an SVG path string in units, for Path2D or <path d>. */
export const wordPaths = wordLayout.letters.map(({ at, g }) => toPath(g.outer, at) + (g.hole ? " " + toPath(g.hole, at) : ""));

/** The symbol as one path string, 6 × 6 units. */
export const MARK_PATH = "M0 0 L2 0 L2 2 L0 2 Z M0 4 L2 4 L2 6 L0 6 Z M4 4 L6 4 L6 6 L4 6 Z M2 2 L4 0 L6 0 L6 2 L4 4 L2 4 Z";

/** The wordmark's shapes in units (y from -2 to 5), for drawing inside another SVG. */
export function WordShapes() {
  return (
    <>
      {wordLayout.letters.map((l, i) => (
        <path
          key={i}
          data-letter={l.ch}
          fillRule="evenodd"
          d={wordPaths[i]}
        />
      ))}
    </>
  );
}

/** The symbol's shapes, 6 × 6 units (three 2-unit cells), top-left at (0, 0). */
export function MarkShapes() {
  return (
    <>
      <rect x="0" y="0" width="2" height="2" />
      <rect x="0" y="4" width="2" height="2" />
      <rect x="4" y="4" width="2" height="2" />
      <path d="M2 2 L4 0 L6 0 L6 2 L4 4 L2 4 Z" />
    </>
  );
}

export function Mark({ className, title = "herdunherd symbol" }: { className?: string; title?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 6 6"
      {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}
    >
      <MarkShapes />
    </svg>
  );
}

/** The word alone. The header puts the symbol to its left; the footer uses the word on its own. */
export function Wordmark({ className = "", title = "herdunherd" }: { className?: string; title?: string }) {
  return (
    <svg
      className={`lk ${className}`}
      viewBox={`0 ${-ASCENDER} ${wordLayout.width} ${ASCENDER + XHEIGHT}`}
      {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}
    >
      <WordShapes />
    </svg>
  );
}

/** Gap between the word and the symbol: one symbol cell (2 units). */
export const LOCKUP_GAP = 2;
/** The symbol sits on the baseline and reaches 1 unit into the ascender. */
export const MARK_TOP = -1;
export const lockupWidth = wordLayout.width + LOCKUP_GAP + 6;

export function LockupShapes() {
  return (
    <>
      <WordShapes />
      <g transform={`translate(${wordLayout.width + LOCKUP_GAP} ${MARK_TOP})`}>
        <MarkShapes />
      </g>
    </>
  );
}

/** Wordmark + symbol as one SVG. Colour comes from `color` (fill: currentColor). */
export function Lockup({ className = "", title = "herdunherd" }: { className?: string; title?: string }) {
  return (
    <svg
      className={`lk ${className}`}
      viewBox={`0 ${-ASCENDER} ${lockupWidth} ${ASCENDER + XHEIGHT}`}
      {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}
    >
      <LockupShapes />
    </svg>
  );
}
