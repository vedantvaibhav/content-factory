"use client";

import { useCallback, useSyncExternalStore } from "react";

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Smoothstep, 0..1. */
export const smooth = (t: number) => t * t * (3 - 2 * t);

/** Whether a media query matches, following changes live (false on the server and first paint). */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}

/** Whether the visitor asked for less motion. */
export const useReducedMotion = () => useMediaQuery("(prefers-reduced-motion: reduce)");

/** Whether motion is fine to show: false on the server and the first paint, and under reduced motion. */
export const useMotionOk = () => useMediaQuery("(prefers-reduced-motion: no-preference)");

/** A phone held upright: tall enough that the 9:16 cut of a picture fits better than the 16:9. */
export const TALL = "(max-aspect-ratio: 2/3)";
