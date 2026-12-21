"use client";

import { useEffect, useRef } from "react";

const FILM = "/images/shopos-grid/foot/evening";

/**
 * The film behind the foot: our own slow pass over a butterfly's wing. Its first frame is a still,
 * so there is always a picture; the film itself is only fetched when the foot is near, plays while
 * it is on screen, and is left out for someone who asked for less motion.
 */
export function FootFilm() {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // The foot is stuck under the page, so the film is always in view as the browser sees it.
    // The sheet above it says when the foot is really about to show.
    const gate = v.parentElement?.previousElementSibling ?? v;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!v.src) v.src = `${FILM}.mp4`;
          v.play().catch(() => {});
        } else v.pause();
      },
      { rootMargin: "150% 0px" },
    );
    io.observe(gate);
    return () => io.disconnect();
  }, []);
  return <video ref={ref} className="sgf-film" poster={`${FILM}.jpg`} muted loop playsInline preload="none" aria-hidden />;
}
