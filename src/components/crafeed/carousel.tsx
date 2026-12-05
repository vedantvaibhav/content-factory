"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const TURN = { right: undefined, left: "scaleX(-1)", up: "rotate(-90deg)", down: "rotate(90deg)" } as const;

/** A thin arrow, pointing right by default. */
export const Arrow = ({ dir }: { dir: keyof typeof TURN }) => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden style={{ transform: TURN[dir] }}>
    <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Superside's horizontal story carousel: scroll-snap track that bleeds to the viewport edge, round arrow buttons. */
export function CrCarousel({ children, label }: { children: React.ReactNode; label: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const start = el.scrollLeft < 8;
    const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8;
    // only re-render when an end is actually reached or left, not on every scroll event
    setEdge((e) => (e.start === start && e.end === end ? e : { start, end }));
  }, []);

  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [update]);

  const step = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.firstElementChild as HTMLElement | null;
    el.scrollBy({ left: dir * ((card?.offsetWidth ?? 320) + 16), behavior: "smooth" });
  };

  return (
    <div className="cr-carousel">
      <div className="cr-carousel__track" ref={track} onScroll={update} role="region" aria-label={label} tabIndex={0}>
        {children}
      </div>
      <div className="cr-carousel__nav">
        <button className="cr-round" onClick={() => step(-1)} disabled={edge.start} aria-label="Previous"><Arrow dir="left" /></button>
        <button className="cr-round" onClick={() => step(1)} disabled={edge.end} aria-label="Next"><Arrow dir="right" /></button>
      </div>
    </div>
  );
}
