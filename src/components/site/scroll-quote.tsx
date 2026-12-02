"use client";

import { useEffect, useRef } from "react";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
// solid colour mix (never opacity on text): cream-5 #55534f -> cream #f3eee6
const DIM = [85, 83, 79];
const LIT = [243, 238, 230];
const mix = (t: number) => `rgb(${DIM.map((c, i) => Math.round(c + (LIT[i] - c) * t)).join(",")})`;

/**
 * A quote whose words light up one after another as you scroll past it (1:1 with scroll, no
 * pinning). Words in `accent` light up lime instead of cream. Fully lit under reduced motion.
 */
export function ScrollQuote({ text, accent = [], className = "" }: { text: string; accent?: string[]; className?: string }) {
  const ref = useRef<HTMLQuoteElement>(null);
  const words = text.split(" ");

  useEffect(() => {
    const el = ref.current!;
    const spans = Array.from(el.querySelectorAll<HTMLSpanElement>("[data-w]"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // starts as the quote's top reaches 85% of the screen, done when its bottom reaches 45%
      const p = reduce ? 1 : clamp((vh * 0.85 - r.top) / (r.height + vh * 0.4));
      const lit = p * (spans.length + 2);
      spans.forEach((s, i) => {
        const t = clamp(lit - i);
        s.style.color = s.dataset.accent ? (t > 0.5 ? "var(--cf-lime)" : mix(t)) : mix(t);
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <blockquote ref={ref} className={className}>
      {words.map((w, i) => {
        const bare = w.replace(/[^\p{L}\p{N}’']/gu, "");
        const isAccent = accent.includes(bare);
        return (
          <span key={i}>
            <span data-w data-accent={isAccent ? "1" : undefined} style={{ color: mix(0) }} className="transition-colors duration-150">
              {w}
            </span>
            {i < words.length - 1 ? " " : null}
          </span>
        );
      })}
    </blockquote>
  );
}
