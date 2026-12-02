"use client";

import { createElement, useEffect, useRef, useState, type ReactNode } from "react";

/** Adds `is-in` once the element scrolls into view (immediately under reduced motion). */
function useInView<T extends Element>(threshold = 0.25) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    // Fallback: some browsers/emulated viewports skip the initial observation,
    // so reveal anything already on screen one frame after mount.
    const raf = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.92 && r.bottom > 0) {
        setInView(true);
        io.disconnect();
      }
    });
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [threshold]);
  return [ref, inView] as const;
}

type Part = { text: string; className?: string };

/**
 * Text that rises word by word from behind a line mask when it scrolls into view,
 * and gives a slight staggered nudge on hover. Motion only, no opacity.
 */
export function RevealText({
  as = "p",
  parts,
  text,
  className = "",
  stagger = 45,
}: {
  as?: "h1" | "h2" | "h3" | "p" | "blockquote" | "span";
  parts?: Part[];
  text?: string;
  className?: string;
  stagger?: number;
}) {
  const [ref, inView] = useInView<HTMLElement>(0.2);
  const segs: Part[] = parts ?? [{ text: text ?? "" }];
  let i = 0;
  const children = segs.map((seg, si) => (
    <span key={si} className={seg.className}>
      {seg.text.split(" ").map((word, wi, arr) => {
        const idx = i++;
        return (
          <span key={wi}>
            <span className="rt-mask">
              <span className="rt-word" style={{ ["--i" as string]: idx, ["--stagger" as string]: `${stagger}ms` }}>
                {word}
              </span>
            </span>
            {wi < arr.length - 1 || si < segs.length - 1 ? " " : null}
          </span>
        );
      })}
    </span>
  ));
  return createElement(as, { ref, className: `rt ${inView ? "is-in" : ""} ${className}` }, children);
}

/** Block that slides up into place when it scrolls into view. */
export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const [ref, inView] = useInView<HTMLDivElement>(0.15);
  return (
    <div ref={ref} className={`rv ${inView ? "is-in" : ""} ${className}`} style={{ ["--d" as string]: `${delay}ms` }}>
      {children}
    </div>
  );
}
