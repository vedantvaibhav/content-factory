"use client";

import { useSyncExternalStore } from "react";

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Smoothstep, 0..1. */
export const smooth = (t: number) => t * t * (3 - 2 * t);

const QUERY = "(prefers-reduced-motion: reduce)";
const subscribe = (onChange: () => void) => {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

/** Whether the visitor asked for less motion (false on the server and the first paint). */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
}

/** Whether motion is fine to show: false on the server and the first paint, and under reduced motion. */
export function useMotionOk(): boolean {
  return useSyncExternalStore(subscribe, () => !window.matchMedia(QUERY).matches, () => false);
}
