import { useEffect, useRef } from "react";

import { useMediaQuery } from "@/lib/motion";

import css from "./squares.module.css";

type Point = readonly [x: number, y: number];

/**
 * The way from folder to folder, by its corners, in squares of the list. The list lies on the page's grid, so whole
 * numbers here are the grid's own lines. It leaves one folder and goes in at the next, clear of the words between them;
 * what is under a folder does not show. On a phone, where they lie under each other, it shows in the gaps.
 */
const WAYS = {
  wide: {
    size: [16, 22],
    corners: [[3, 5], [8, 5], [8, 6], [12, 6], [12, 8], [6, 8], [6, 7], [3, 7], [3, 13], [9, 13], [9, 14], [13, 14], [13, 15], [9, 15], [9, 17], [5, 17]],
  },
  narrow: {
    size: [8, 68],
    corners: [[2, 9], [2, 13], [6, 13], [6, 27], [2, 27], [2, 41], [6, 41], [6, 55], [2, 55], [2, 58]],
  },
} as const satisfies Record<string, { size: Point; corners: readonly Point[] }>;
/** How much of it glows behind its head, in squares. */
const TAIL = 2;

/** Every dot of the grid it passes, in turn: one square apart. */
const dotsOn = (corners: readonly Point[]) =>
  corners.slice(1).reduce<Point[]>(
    (all, [x, y]) => {
      const [fromX, fromY] = all[all.length - 1];
      const squares = Math.abs(x - fromX) + Math.abs(y - fromY);
      for (let i = 1; i <= squares; i++) all.push([fromX + ((x - fromX) * i) / squares, fromY + ((y - fromY) * i) / squares]);
      return all;
    },
    [corners[0]],
  );
const ROUTES = {
  wide: { size: WAYS.wide.size, dots: dotsOn(WAYS.wide.corners), d: `M${WAYS.wide.corners.join("L")}` },
  narrow: { size: WAYS.narrow.size, dots: dotsOn(WAYS.narrow.corners), d: `M${WAYS.narrow.corners.join("L")}` },
};

/**
 * What joins the folders is the page's grid itself: as the page is scrolled its lines darken from one folder to the
 * next, and its dots light up one by one. A little colour runs ahead, and goes out when the page rests.
 */
export function Thread({ moving }: { moving: boolean }) {
  const box = useRef<SVGSVGElement>(null);
  const { size, dots, d } = ROUTES[useMediaQuery("(max-width: 768px)") ? "narrow" : "wide"];
  const [width, height] = size;

  useEffect(() => {
    if (!moving) return;
    const el = box.current!;
    const [line, tail] = el.querySelectorAll("path");
    const marks = el.querySelectorAll("circle");
    const long = dots.length - 1;
    const [first, last] = [dots[0][1], dots[long][1]];
    let raf = 0;
    let was = 0;
    let at = 0;
    const look = (now: number) => {
      const { top, height: tall } = el.getBoundingClientRect();
      // How far down the list the reader is: a little under the middle of the screen
      const y = ((window.innerHeight * 0.6 - top) / tall) * height;
      const to = Math.max(0, Math.min(1, (y - first) / (last - first))) * long;
      const delta = was ? Math.min(0.05, (now - was) / 1000) : 0.016;
      was = now;
      at = Math.abs(to - at) < 0.01 ? to : at + (to - at) * (1 - Math.exp(-delta * 9));
      line.style.strokeDasharray = `${at} ${long + 1}`;
      const glow = Math.min(TAIL, at);
      tail.style.strokeDasharray = `0 ${at - glow} ${glow} ${long + 1}`;
      const head = at > 0.02 ? Math.floor(at + 0.02) : -1;
      marks.forEach((mark, i) => (mark.dataset.lit = i === head ? "now" : i < head ? "yes" : "no"));
      el.dataset.running = at === to ? "no" : "yes";
      raf = at === to ? 0 : requestAnimationFrame(look);
      if (!raf) was = 0;
    };
    const ask = () => (raf ||= requestAnimationFrame(look));
    ask();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
      line.style.strokeDasharray = "";
      marks.forEach((mark) => delete mark.dataset.lit);
    };
  }, [moving, dots, height]);

  return (
    <svg ref={box} className={css.thread} viewBox={`0 0 ${width} ${height}`} data-live={moving ? "" : undefined} aria-hidden>
      <path d={d} />
      <path d={d} />
      {dots.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="0.05" />
      ))}
    </svg>
  );
}
