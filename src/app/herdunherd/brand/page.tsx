import type { Metadata } from "next";
import "./legacy.css";
import { ASCENDER, Lockup, LockupShapes, Mark, MarkShapes, XHEIGHT, lockupWidth, wordLayout } from "../_components/logo";

export const metadata: Metadata = {
  title: "Logo",
  description: "The herdunherd logo: a pixel wordmark and a grid symbol, drawn on one unit grid in black and white.",
};

const BLACK = "#000000";
const WHITE = "#ffffff";
const MONO = "var(--hu-mono), monospace";

const palette = [
  { name: "Black", hex: "#000000", use: "Logo, type, grid, dark surfaces", bg: BLACK, fg: WHITE },
  { name: "White", hex: "#FFFFFF", use: "Paper, the logo on black", bg: WHITE, fg: BLACK },
];

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

/** One-unit grid lines across a box, drawn as hairlines whatever the zoom. */
function UnitGrid({ x0, x1, y0, y1, color, opacity }: { x0: number; x1: number; y0: number; y1: number; color: string; opacity: number }) {
  return (
    <g stroke={color} strokeOpacity={opacity} strokeWidth="1" vectorEffect="non-scaling-stroke">
      {range(x0, x1).map((x) => (
        <line key={`x${x}`} x1={x} y1={y0} x2={x} y2={y1} vectorEffect="non-scaling-stroke" />
      ))}
      {range(y0, y1).map((y) => (
        <line key={`y${y}`} x1={x0} y1={y} x2={x1} y2={y} vectorEffect="non-scaling-stroke" />
      ))}
    </g>
  );
}

/** The lockup on its unit grid, with the three guide lines and the measurements that set every letter. */
function WordConstruction() {
  const left = -10;
  const right = lockupWidth + 6;
  const top = -6;
  const bottom = 9;
  const guides = [
    { y: -ASCENDER, label: "ascender" },
    { y: 0, label: "x-height" },
    { y: XHEIGHT, label: "baseline" },
  ];
  const h = wordLayout.letters[0].at;
  return (
    <svg viewBox={`${left} ${top} ${right - left} ${bottom - top}`} role="img" aria-label="The wordmark and symbol drawn on a one-unit grid">
      <rect x={left} y={top} width={right - left} height={bottom - top} fill={WHITE} />
      <UnitGrid x0={left} x1={right} y0={top} y1={bottom} color={BLACK} opacity={0.1} />
      <g fill={BLACK}>
        <LockupShapes />
      </g>
      <g stroke={BLACK} strokeOpacity=".55" strokeWidth="1" vectorEffect="non-scaling-stroke">
        {guides.map((g) => (
          <line key={g.y} x1={left + 7} y1={g.y} x2={right - 3} y2={g.y} vectorEffect="non-scaling-stroke" />
        ))}
      </g>
      <g fill={BLACK} fontFamily={MONO} fontSize="0.9">
        {guides.map((g) => (
          <text key={g.y} x={left + 6.4} y={g.y + 0.3} textAnchor="end">
            {g.label}
          </text>
        ))}
        {/* Heights, measured on the right. */}
        <text x={right - 2.4} y={-ASCENDER / 2 + 0.3}>2</text>
        <text x={right - 2.4} y={XHEIGHT / 2 + 0.3}>5</text>
        {/* Stem and tracking, measured under the first letters. */}
        <text x={h + 0.5} y={XHEIGHT + 2.2} textAnchor="middle">1</text>
        <text x={h + 0.5} y={XHEIGHT + 3.4} textAnchor="middle" fillOpacity=".6">stem</text>
        <text x={h + 4.5} y={XHEIGHT + 2.2} textAnchor="middle">1</text>
        <text x={h + 4.5} y={XHEIGHT + 3.4} textAnchor="middle" fillOpacity=".6">gap</text>
        <text x={h + 4.6} y={-0.7}>45°</text>
        <text x={left + 0.6} y={top + 1.4} fillOpacity=".6">1 square = 1 pixel</text>
      </g>
      <g stroke={BLACK} strokeWidth="1.5" vectorEffect="non-scaling-stroke">
        <line x1={h} y1={XHEIGHT + 0.7} x2={h + 1} y2={XHEIGHT + 0.7} vectorEffect="non-scaling-stroke" />
        <line x1={h + 4} y1={XHEIGHT + 0.7} x2={h + 5} y2={XHEIGHT + 0.7} vectorEffect="non-scaling-stroke" />
        <line x1={right - 3.2} y1={-ASCENDER} x2={right - 3.2} y2={0} vectorEffect="non-scaling-stroke" />
        <line x1={right - 3.2} y1={0.15} x2={right - 3.2} y2={XHEIGHT} vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
  );
}

/** The symbol on its 3 × 3 grid of 2-unit cells, with the 45° path the centre takes. */
function MarkConstruction() {
  const cells = [0, 2, 4, 6];
  return (
    <svg viewBox="-3 -3 12 12" role="img" aria-label="Symbol construction on a 3 by 3 grid">
      <rect x="-3" y="-3" width="12" height="12" fill={WHITE} />
      <UnitGrid x0={-3} x1={9} y0={-3} y1={9} color={BLACK} opacity={0.07} />
      <g fill={BLACK}>
        <MarkShapes />
      </g>
      <g stroke={BLACK} strokeOpacity=".3" strokeWidth="1" vectorEffect="non-scaling-stroke">
        {cells.map((v) => (
          <g key={v}>
            <line x1={v} y1="-3" x2={v} y2="9" vectorEffect="non-scaling-stroke" />
            <line x1="-3" y1={v} x2="9" y2={v} vectorEffect="non-scaling-stroke" />
          </g>
        ))}
      </g>
      <g fill="none" stroke={BLACK} strokeWidth="1.2" strokeDasharray="5 5" vectorEffect="non-scaling-stroke">
        <line x1="-1" y1="5" x2="5" y2="-1" vectorEffect="non-scaling-stroke" />
        <line x1="1" y1="7" x2="8" y2="0" vectorEffect="non-scaling-stroke" />
      </g>
      <g fill={BLACK} fontFamily={MONO} fontSize="0.42">
        <text x="5.3" y="-1.3">45°</text>
        <text x="0.12" y="-0.35" fillOpacity=".6">1 cell = 2 px</text>
      </g>
    </svg>
  );
}

/** Clear space: two symbol cells (4 pixels) on every side of the lockup, with the cells drawn in as the measure. */
function ClearSpace() {
  const c = 4;
  const pad = 3.5;
  const x0 = -c - pad;
  const y0 = -ASCENDER - c - pad;
  const w = lockupWidth + 2 * (c + pad);
  const h = ASCENDER + XHEIGHT + 2 * (c + pad);
  return (
    <svg viewBox={`${x0} ${y0} ${w} ${h}`} role="img" aria-label="Clear space around the lockup">
      <rect x={x0} y={y0} width={w} height={h} fill={BLACK} />
      <rect x={-c} y={-ASCENDER - c} width={lockupWidth + 2 * c} height={ASCENDER + XHEIGHT + 2 * c} fill={WHITE} fillOpacity=".06" />
      <rect
        x={-c}
        y={-ASCENDER - c}
        width={lockupWidth + 2 * c}
        height={ASCENDER + XHEIGHT + 2 * c}
        fill="none"
        stroke={WHITE}
        strokeOpacity=".55"
        strokeDasharray="4 4"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
      {/* Two cells of the symbol, laid in each margin as the measure. */}
      <g fill="none" stroke={WHITE} strokeOpacity=".7" strokeWidth="1" vectorEffect="non-scaling-stroke">
        <rect x={-4} y={0.5} width="2" height="2" vectorEffect="non-scaling-stroke" />
        <rect x={-2} y={0.5} width="2" height="2" vectorEffect="non-scaling-stroke" />
        <rect x={lockupWidth} y={0.5} width="2" height="2" vectorEffect="non-scaling-stroke" />
        <rect x={lockupWidth + 2} y={0.5} width="2" height="2" vectorEffect="non-scaling-stroke" />
        <rect x={20} y={-ASCENDER - 4} width="2" height="2" vectorEffect="non-scaling-stroke" />
        <rect x={20} y={-ASCENDER - 2} width="2" height="2" vectorEffect="non-scaling-stroke" />
        <rect x={20} y={XHEIGHT} width="2" height="2" vectorEffect="non-scaling-stroke" />
        <rect x={20} y={XHEIGHT + 2} width="2" height="2" vectorEffect="non-scaling-stroke" />
      </g>
      <g fill={WHITE}>
        <LockupShapes />
      </g>
      <g fill={WHITE} fillOpacity=".65" fontFamily={MONO} fontSize="1.1">
        <text x={x0 + 1} y={y0 + 1.9}>CLEAR SPACE · 2 CELLS EVERY SIDE</text>
      </g>
    </svg>
  );
}

export default function BrandPage() {
  return (
    <div className="hu-legacy">
      <section className="page-head">
        <div className="wrap">
          <p className="eyebrow mono">
            <span>Brand</span>
            <span>Logo, draft 4</span>
          </p>
          <h1>
            Drawn on the grid. <span className="un">Pixel by pixel.</span>
          </h1>
          <p className="lede">
            Everything is set on one unit grid. The wordmark is built from square pixels with 45° corners, and the
            symbol is three squares holding formation while the fourth breaks out along the diagonal. Black and white,
            nothing else.
          </p>
        </div>
      </section>

      <div className="wrap bs">
        <div className="bs-card bs-white bs-gridded bs-hero">
          <span className="tag">Primary lockup</span>
          <Lockup />
        </div>

        <div className="bs-card bs-white bs-flush">
          <WordConstruction />
        </div>

        <div className="bs-grid2">
          <div className="bs-card bs-white bs-flush">
            <MarkConstruction />
          </div>
          <div className="bs-card bs-black bs-gridded">
            <span className="tag">Reversed</span>
            <Lockup />
          </div>
        </div>

        <div className="bs-grid2">
          <div className="bs-card bs-black bs-flush">
            <ClearSpace />
          </div>
          <div className="bs-card bs-white">
            <span className="tag">Palette</span>
            <div className="sw-pair">
              {palette.map((c) => (
                <div key={c.hex} className="sw" style={{ background: c.bg, color: c.fg, boxShadow: c.bg === WHITE ? `inset 0 0 0 1px rgb(0 0 0 / .22)` : undefined }}>
                  <b>{c.name}</b>
                  <span>
                    {c.hex}
                    <br />
                    {c.use}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bs-grid3">
          <div className="bs-card bs-white">
            <span className="tag">Avatar, app icon, favicon</span>
            <div className="bs-marks">
              <div className="bs-avatar"><Mark title="" /></div>
              <div className="bs-app"><Mark title="" /></div>
              <div className="bs-fav"><Mark title="" /></div>
            </div>
          </div>
          <div className="bs-card bs-white">
            <span className="tag">Sizes</span>
            <div className="bs-sizes">
              {[42, 28, 14].map((px) => (
                <div key={px} style={{ ["--lk-h" as string]: `${px}px` }}>
                  <Lockup title="" />
                </div>
              ))}
            </div>
            <span className="note">Smallest: 14px tall, 2 screen pixels per logo pixel.</span>
          </div>
          <div className="bs-card bs-black" style={{ padding: "56px 20px 48px" }}>
            <span className="tag">In the site header</span>
            <div className="bs-bar">
              <Lockup />
              <span className="go">Book a demo</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
