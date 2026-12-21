"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";

/**
 * Weighted scrolling, so the line and the floor glide with the wheel instead of stepping. The
 * menu's links glide too. Off under reduced motion, where the browser's own scrolling is better.
 */
export function Smooth() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.11, smoothWheel: true, autoRaf: true, anchors: true });
    return () => lenis.destroy();
  }, []);
  return null;
}
