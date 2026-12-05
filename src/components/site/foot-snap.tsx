"use client";

import { useEffect } from "react";

/**
 * The footer waits under the page and is uncovered as you reach the end. Once scrolling stops
 * anywhere in that last stretch, the page glides to whichever is nearer: the whole footer showing,
 * or the footer tucked away. Off on touch screens, where a resting finger would look like the end
 * of a gesture and the snap would pull the page out from under it.
 */
export function FootSnap() {
  useEffect(() => {
    if (window.matchMedia("(hover: none) and (pointer: coarse)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    let snapping = false;

    const settle = () => {
      const foot = document.querySelector<HTMLElement>("[data-foot]");
      // Only while the footer is actually sticky (a site may scroll it normally on small screens).
      if (!foot || getComputedStyle(foot).position !== "sticky") return;
      const end = document.documentElement.scrollHeight - window.innerHeight;
      const start = end - foot.offsetHeight;
      const y = window.scrollY;
      if (y <= start + 2 || y >= end - 2) {
        snapping = false;
        return;
      }
      snapping = true;
      window.scrollTo({ top: y - start > (end - start) * 0.35 ? end : start, behavior: "smooth" });
    };

    const onScroll = () => {
      window.clearTimeout(timer);
      // let the gesture (and any momentum) finish before settling
      timer = window.setTimeout(() => {
        if (!snapping) settle();
        else snapping = false;
      }, 160);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(timer);
    };
  }, []);
  return null;
}
