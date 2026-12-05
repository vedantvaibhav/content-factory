"use client";

import { useEffect, useRef, type ReactNode, type RefObject } from "react";

/**
 * Writes a CSS variable (0..1) onto an element as it travels up the viewport: 0 when its top
 * reaches `from` (fraction of viewport height), 1 when its bottom reaches `to`.
 */
function useScrollVar(ref: RefObject<HTMLElement | null>, name: string, from: number, to: number) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * from - r.top;
      const run = r.height + vh * (from - to);
      el.style.setProperty(name, Math.min(1, Math.max(0, start / Math.max(1, run))).toFixed(4));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [ref, name, from, to]);
}

/**
 * A paragraph that writes itself in as you scroll: every word starts pale and darkens in reading
 * order as the paragraph moves up the screen. Text stays real text; reduced motion shows it all.
 */
export function ScrollWrite({ text, as = "p", className = "", accent }: { text: string; as?: "p" | "h2" | "h3"; className?: string; accent?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  useScrollVar(ref, "--p", 0.88, 0.5);
  const words = text.split(/\s+/).filter(Boolean);
  const Tag = as;
  return (
    <Tag ref={ref as RefObject<HTMLParagraphElement & HTMLHeadingElement>} className={`cr-sw${accent ? " cr-sw--accent" : ""} ${className}`} style={{ ["--n" as string]: words.length }}>
      {words.map((w, i) => (
        <span key={i} className="cr-sw__w" style={{ ["--i" as string]: i }}>{w}{i < words.length - 1 ? " " : ""}</span>
      ))}
    </Tag>
  );
}

/** A section that exposes its own scroll progress as --sp, for margin photos that drift past. */
export function ScrollSection({ className = "", children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useScrollVar(ref, "--sp", 1, 0);
  return <section ref={ref} className={className}>{children}</section>;
}
