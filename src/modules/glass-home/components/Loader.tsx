'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';

import { MARK_SHAPE, MARK_VIEW_BOX } from '../lib/layout';
import { SOFT_BEAM_PATH, SOFT_STAR_PATH } from '../lib/soft-mark';
import { glassStore } from '../lib/store';

/** The guides rule in a pair at a time, the outline draws slowly over them, then the lens opens (once the scene is in). */
const DRAW_MS = 3500;
const LENS_MS = 1400;
/** If the scene never reports in (no WebGL), open anyway rather than sit on black. */
const GIVE_UP_MS = 8000;

/**
 * A 600×435 box about the middle of the mark's drawn shape (MARK_SHAPE). The
 * glass mark is the shape's height scaled to 54% of the screen's, its middle on
 * the screen's (MARK.hero, Mark.tsx); the stylesheet sizes this drawing the same
 * way, so the outline lies exactly on the glass.
 */
const VIEW_BOX = MARK_VIEW_BOX;

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeIn = (t: number) => t * t * t;

/**
 * The mark's own construction, in the brand SVG's units, measured from its
 * outline: the edges of its level and upright arms (a square grid about the
 * centre), the circle all eight arm tips touch, the circle all eight inside
 * corners lie on, and the two lines the beam's sides run along (a 2:1 slope),
 * which meet at its apex just under the star's centre.
 */
const STAR = { cx: MARK_SHAPE.cx, cy: 112.87, tips: 108.19, corners: 51.84 };
const ARM = { top: 93.02, bottom: 132.71, left: 811.69, right: 851.38 };
const APEX = { x: MARK_SHAPE.cx, y: 129.05 };
const FAR = 1400;

/** beat: which of the guides' beats it comes in on (guides on the same beat come in together). */
type Rule = { kind: 'h' | 'v'; beat: number; at: number };
type Ray = { beat: number; dx: number; dy: number };

/** The arms' edges, ruled out from the centre: the level pair, then the upright pair. */
const RULES: Rule[] = [
  { kind: 'h', beat: 0, at: ARM.top },
  { kind: 'h', beat: 0, at: ARM.bottom },
  { kind: 'v', beat: 1, at: ARM.left },
  { kind: 'v', beat: 1, at: ARM.right },
];
/** Then both circles, drawn round from the top; then the beam's lines, drawn down from the apex. */
const CIRCLE_BEAT = 2;
const RAYS: Ray[] = [
  { beat: 3, dx: -1, dy: 2 },
  { beat: 3, dx: 1, dy: 2 },
];
const beat = (n: number) => ({ '--gh-beat': n }) as CSSProperties;

/**
 * The opening: on black, thin construction lines rule in a pair at a time to find
 * the mark, and its whole outline, as soft as the glass, draws in over them; then a lens opens from its middle onto the room, where the
 * glass mark already stands exactly under the drawing, and the drawing fades.
 */
export function Loader({ reduceMotion }: { reduceMotion: boolean }) {
  const overlay = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const drawing = useRef<SVGSVGElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const start = performance.now();
    const draw = reduceMotion ? 0 : DRAW_MS;
    const lens = reduceMotion ? 1 : LENS_MS;
    let openedAt: number | null = null;
    let raf = 0;
    const tick = (now: number) => {
      const waited = now - start;
      if (openedAt === null && waited >= draw && (glassStore.ready || waited > GIVE_UP_MS)) {
        openedAt = now;
      }
      if (openedAt !== null) {
        const p = Math.min(1, (now - openedAt) / lens);
        glassStore.intro = easeInOut(p);
        const radius = easeIn(p) * 150;
        const el = overlay.current;
        if (el) {
          const mask = `radial-gradient(circle at 50% 50%, transparent ${radius}vmax, #000 ${radius + 0.4}vmax)`;
          el.style.maskImage = mask;
          el.style.webkitMaskImage = mask;
        }
        // The outline stays over the glass as the lens passes, then lets go.
        if (drawing.current) drawing.current.style.opacity = String(1 - easeInOut(p));
        if (ring.current) {
          ring.current.style.width = ring.current.style.height = `${radius * 2}vmax`;
          // Fades in over its first 2vmax, so it never shows as a dot.
          ring.current.style.opacity = String(Math.min(1, radius / 2) * (1 - p));
        }
        if (p >= 1) {
          setGone(true);
          return;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduceMotion]);

  if (gone) return null;
  return (
    <>
      <div ref={overlay} className="gh-loader" aria-hidden="true" />
      <svg
        ref={drawing}
        className="gh-loader-drawing"
        viewBox={VIEW_BOX}
        fill="none"
        aria-hidden="true"
      >
        <g className="gh-guides" style={{ ['--gh-pivot' as string]: `${STAR.cx}px ${STAR.cy}px` }}>
          {RULES.map(({ kind, beat: n, at }) => (
            <line
              key={`${kind}${at}`}
              className={`gh-guide-${kind}`}
              style={beat(n)}
              x1={kind === 'h' ? STAR.cx - FAR : at}
              x2={kind === 'h' ? STAR.cx + FAR : at}
              y1={kind === 'h' ? at : STAR.cy - FAR}
              y2={kind === 'h' ? at : STAR.cy + FAR}
            />
          ))}
          {[STAR.tips, STAR.corners].map((r) => (
            <circle
              key={r}
              className="gh-guide-draw"
              style={beat(CIRCLE_BEAT)}
              cx={STAR.cx}
              cy={STAR.cy}
              r={r}
              pathLength={1}
              transform={`rotate(-90 ${STAR.cx} ${STAR.cy})`}
            />
          ))}
          {RAYS.map(({ beat: n, dx, dy }) => (
            <line
              key={dx}
              className="gh-guide-draw"
              style={beat(n)}
              x1={APEX.x}
              y1={APEX.y}
              x2={APEX.x + (dx * FAR) / 4}
              y2={APEX.y + (dy * FAR) / 4}
              pathLength={1}
            />
          ))}
        </g>
        <path className="gh-outline" d={SOFT_STAR_PATH} pathLength={1} />
        <path className="gh-outline gh-outline-late" d={SOFT_BEAM_PATH} pathLength={1} />
      </svg>
      <div ref={ring} className="gh-lens" aria-hidden="true" />
    </>
  );
}
