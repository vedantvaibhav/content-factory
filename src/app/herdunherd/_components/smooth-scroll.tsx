"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Smooth, slightly weighted scrolling. Off for reduced motion, where native scrolling is better.
 *
 * lenis.css sets `html.lenis { height: auto }`. The root layout gives <html> `height: 100%`, and
 * with that Lenis measured the viewport instead of the page and could not scroll past it.
 */
export function SmoothScroll() {
  const lenis = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const l = new Lenis({ lerp: 0.1, smoothWheel: true, autoRaf: true });
    lenis.current = l;
    return () => {
      l.destroy();
      lenis.current = null;
    };
  }, []);

  // A new page starts at the top, measured afresh.
  useEffect(() => {
    const l = lenis.current;
    if (!l) return;
    l.resize();
    l.scrollTo(0, { immediate: true, force: true });
  }, [pathname]);

  return null;
}
