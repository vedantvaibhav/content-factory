"use client";

import { useEffect } from "react";

/**
 * Lets whatever is off screen rest. Each sheet of the page is marked `data-off` while it is out of
 * view, and the stylesheet pauses every animation inside a sheet so marked. The foot waits under
 * the whole page, so it is always "on screen" to the browser; it is marked by the sheet above it
 * instead, and is not painted at all until that sheet is near.
 */
export function Rest() {
  useEffect(() => {
    const root = document.querySelector(".sg");
    if (!root) return;
    const foot = root.querySelector<HTMLElement>(".sgf");
    const last = foot?.previousElementSibling ?? null;
    const sheets = [...root.querySelectorAll<HTMLElement>("main > *"), ...(last ? [last as HTMLElement] : [])];
    const mark = (el: Element, off: boolean) => (off ? el.setAttribute("data-off", "") : el.removeAttribute("data-off"));
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => mark(e.target, !e.isIntersecting)),
      { rootMargin: "25% 0px" },
    );
    sheets.forEach((s) => io.observe(s));
    const near = new IntersectionObserver(([e]) => foot && mark(foot, !e.isIntersecting), { rootMargin: "150% 0px" });
    if (last) near.observe(last);
    return () => {
      io.disconnect();
      near.disconnect();
    };
  }, []);
  return null;
}
