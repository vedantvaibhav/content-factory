'use client';

import { useEffect, useRef, useState } from 'react';

import { MARK_BEAM_PATH, MARK_STAR_PATH } from '../lib/brand-logo';

import { MARK_VIEW_BOX } from '../lib/layout';
import { glassStore } from '../lib/store';

/** The guides and the outline draw at once, then the lens opens (once the scene is in). */
const DRAW_MS = 2300;
const LENS_MS = 1150;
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
 * The construction of the mark, in the brand SVG's units, measured from its
 * outline: the star's box, the centre lines and edges of its upright and level
 * arms (40 units wide), the beam's foot, and the 45° diagonals its other arms
 * lie on. The star's centre is where its level arms run (113.1), lower than
 * the middle of its box: it has no arm at the bottom.
 */
const STAR = { cx: 831.53, cy: 113.1, left: 723.36, right: 939.7, top: 4.74, bottom: 207.59 };
const ARM = 19.9;
const BEAM_FOOT = 244.21;
const H_LINES = [STAR.top, STAR.cy - ARM, STAR.cy, STAR.cy + ARM, STAR.bottom, BEAM_FOOT];
const V_LINES = [STAR.left, STAR.cx - ARM, STAR.cx, STAR.cx + ARM, STAR.right];
const FAR = 1400;

/**
 * The opening: on black, thin construction lines find the mark and its whole
 * outline draws in; then a lens opens from its middle onto the room, where the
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
          ring.current.style.opacity = String(1 - p);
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
        <g className="gh-guides">
          {H_LINES.map((y) => (
            <line
              key={`h${y}`}
              className="gh-guide-h"
              x1={STAR.cx - FAR}
              x2={STAR.cx + FAR}
              y1={y}
              y2={y}
            />
          ))}
          {V_LINES.map((x) => (
            <line
              key={`v${x}`}
              className="gh-guide-v"
              y1={STAR.cy - FAR}
              y2={STAR.cy + FAR}
              x1={x}
              x2={x}
            />
          ))}
          {[1, -1].map((k) => (
            <line
              key={`d${k}`}
              className="gh-guide-d"
              x1={STAR.cx - FAR}
              y1={STAR.cy - k * FAR}
              x2={STAR.cx + FAR}
              y2={STAR.cy + k * FAR}
            />
          ))}
        </g>
        <path className="gh-outline" d={MARK_STAR_PATH} pathLength={1} />
        <path className="gh-outline gh-outline-late" d={MARK_BEAM_PATH} pathLength={1} />
      </svg>
      <div ref={ring} className="gh-lens" aria-hidden="true" />
    </>
  );
}
