"use client";

import { useEffect, useRef, type ComponentProps } from "react";
import { RevealText as SiteRevealText } from "@/components/site/reveal";

/*
 * Crafeed motion, the same language as Content Factory and herdunherd: headlines rise word by word
 * from behind a line mask, blocks slide up into place, and nothing fades. Reduced motion shows the
 * final state. The mask/slide CSS (.rt-*, .rv) lives in the app's globals.css.
 */
export { Reveal } from "@/components/site/reveal";

/**
 * The shared RevealText, plus one thing: an accent part (.cr-it) is split into moving words, and a
 * gradient clipped to each word would restart on every word. Once hydrated, this lines each word's
 * slice up against the whole phrase (--gw = phrase width, --gx = the word's offset in it) so the
 * phrase reads as one gradient, and re-measures when the heading resizes or the font swaps in.
 */
export function RevealText(props: ComponentProps<typeof SiteRevealText>) {
  const ref = useRef<HTMLDivElement>(null);
  const accent = Boolean(props.parts?.some((p) => p.className?.includes("cr-it")));
  useEffect(() => {
    const heading = ref.current?.firstElementChild;
    if (!accent || !heading) return;
    const measure = () => {
      // read every box first, then write, so the browser lays out once
      const parts = [...heading.querySelectorAll<HTMLElement>(".cr-it")].map((part) => {
        const box = part.getBoundingClientRect();
        const words = [...part.querySelectorAll<HTMLElement>(".rt-word")].map((w) => [w, w.getBoundingClientRect().left - box.left] as const);
        return { part, width: box.width, words };
      });
      parts.forEach(({ part, width, words }) => {
        part.style.setProperty("--gw", `${width}px`);
        words.forEach(([w, x]) => w.style.setProperty("--gx", `${x}px`));
      });
    };
    const ro = new ResizeObserver(measure);
    ro.observe(heading);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [accent]);
  if (!accent) return <SiteRevealText {...props} />;
  return (
    <div ref={ref} style={{ display: "contents" }}>
      <SiteRevealText {...props} />
    </div>
  );
}

const DURATION = 1800;

/** A stat like "120+", "5.2" or "30M+" that counts up from zero the first time it scrolls into view. */
export function CountUp({ value, className }: { value: string; className?: string }) {
  const m = value.match(/^([\d.]+)(.*)$/);
  const target = m ? parseFloat(m[1]) : 0;
  const decimals = m && m[1].includes(".") ? m[1].split(".")[1].length : 0;
  const suffix = m ? m[2] : "";
  const ok = Boolean(m);
  const ref = useRef<HTMLParagraphElement>(null);
  const num = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !ok) return;
    // written straight to the text node each frame: no React render per frame
    const show = (p: number) => { if (num.current) num.current.textContent = `${(target * p).toFixed(decimals)}${suffix}`; };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        if (reduce) return show(1);
        const t0 = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - t0) / DURATION);
          show(1 - Math.pow(1 - t, 4));
          if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [ok, target, decimals, suffix]);

  if (!m) return <p className={className}>{value}</p>;
  return (
    <p ref={ref} className={className}>
      <span ref={num} aria-hidden="true">{(0).toFixed(decimals)}{suffix}</span>
      <span className="sr-only">{value}</span>
    </p>
  );
}
