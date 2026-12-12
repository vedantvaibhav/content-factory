"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

const noop = () => () => {};
const motionOk = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * A quiet loop laid over a still (the still stays underneath as first paint and fallback). Fades in
 * once it is actually playing, plays only while on screen, and is left out under reduced motion.
 * Give it the same object-fit / object-position classes as the still so the two line up.
 */
export function AmbientVideo({ src, className = "" }: { src: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const show = useSyncExternalStore(noop, motionOk, () => false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const onPlaying = () => (v.style.opacity = "1");
    v.addEventListener("playing", onPlaying);
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), {
      rootMargin: "200px",
    });
    io.observe(v);
    return () => {
      io.disconnect();
      v.removeEventListener("playing", onPlaying);
    };
  }, [show]);

  if (!show) return null;
  return (
    <video
      ref={ref}
      src={src}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 size-full opacity-0 transition-opacity duration-700 ${className}`}
    />
  );
}
