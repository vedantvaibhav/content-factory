"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { BASE } from "./paths";

/**
 * The loader and the page transitions, one piece. Ten full-height black columns (four on phones),
 * each scaling from the bottom edge, one after another from left to right.
 *
 * - First load: the columns start down, covering the page. Once the page (and the 3D model, if the
 *   page has one) is ready, they drop away to the bottom.
 * - Clicking a link inside the site: the columns rise from the bottom, the next page loads behind
 *   them, then they drop away again.
 *
 * Timing matches toyfight.co: 0.8s per column, 50ms apart, an exponential ease out on the way up
 * and an exponential ease in on the way down.
 * While the page is covered, html carries `hu-loading`, so headline and paragraph reveals wait
 * until the columns start to go. html gets `data-hu-ready` the first time they lift; reveals wait for that too.
 */
const COLUMNS = 10;
const COLUMN_MS = 800;
const STAGGER_MS = 50;
const EASE_UP = "cubic-bezier(0.16, 1, 0.3, 1)";
const EASE_DOWN = "cubic-bezier(0.7, 0, 0.84, 0)";
/** Shortest time the screen stays black between pages, so the next page has settled before it shows. */
const HOLD_MS = 450;
const LOAD_MIN_MS = 900;
const LOAD_MAX_MS = 6000;

const DOWN = "scale(1.05, 0)";
const UP = "scale(1.05, 1)";

/** The event a page's 3D stage fires once it has drawn its first frame; the first lift waits for it. */
export const MASCOT_READY = "hu:mascot-ready";

export function TransitionMask() {
  const router = useRouter();
  const pathname = usePathname();
  const host = useRef<HTMLDivElement>(null);
  const busy = useRef(true);
  const coveredAt = useRef<number | null>(null);

  const play = useRef((to: "up" | "down") => {
    const el = host.current;
    if (!el) return Promise.resolve();
    el.dataset.state = "active";
    // Phones hide some columns; waiting on those would only stretch the transition.
    const cols = ([...el.children] as HTMLElement[]).filter((c) => getComputedStyle(c).display !== "none");
    const [from, toT, easing] = to === "up" ? [DOWN, UP, EASE_UP] : [UP, DOWN, EASE_DOWN];
    const runs = cols.map((c, i) => {
      c.getAnimations().forEach((a) => a.cancel());
      return c.animate([{ transform: from }, { transform: toT }], { duration: COLUMN_MS, delay: i * STAGGER_MS, easing, fill: "both" }).finished;
    });
    return Promise.all(runs).then(() => {
      if (to === "down") el.dataset.state = "idle";
    });
  });

  const reveal = useRef(() => {
    document.documentElement.classList.remove("hu-loading");
    document.documentElement.dataset.huReady = "1";
    return play.current("down").then(() => {
      busy.current = false;
    });
  });

  // First load.
  useEffect(() => {
    const el = host.current;
    const root = document.documentElement;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.dataset.state = "idle";
      busy.current = false;
      root.dataset.huReady = "1";
      return;
    }
    root.classList.add("hu-loading");
    const t0 = performance.now();
    let loaded = document.readyState === "complete";
    let mascot = !document.querySelector("[data-mascot]");
    let done = false;
    let wait = 0;

    const go = () => {
      if (done) return;
      done = true;
      reveal.current();
    };
    const check = () => {
      if (!(loaded && mascot)) return;
      window.clearTimeout(wait);
      wait = window.setTimeout(go, Math.max(0, LOAD_MIN_MS - (performance.now() - t0)));
    };
    const onLoad = () => ((loaded = true), check());
    const onMascot = () => ((mascot = true), check());
    window.addEventListener("load", onLoad);
    window.addEventListener(MASCOT_READY, onMascot);
    const bail = window.setTimeout(go, LOAD_MAX_MS);
    check();

    return () => {
      window.removeEventListener("load", onLoad);
      window.removeEventListener(MASCOT_READY, onMascot);
      window.clearTimeout(bail);
      window.clearTimeout(wait);
      root.classList.remove("hu-loading");
    };
  }, []);

  // Links inside the site.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (busy.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !url.pathname.startsWith(BASE)) return;
      if (url.pathname === location.pathname) return;
      e.preventDefault();
      busy.current = true;
      play.current("up").then(() => {
        document.documentElement.classList.add("hu-loading");
        coveredAt.current = performance.now();
        router.push(url.pathname + url.search + url.hash);
      });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  // The next page has arrived behind the columns.
  useEffect(() => {
    if (coveredAt.current === null) return;
    const since = performance.now() - coveredAt.current;
    coveredAt.current = null;
    // Not cleared on unmount: the columns must always come down, even if this effect re-runs.
    window.setTimeout(() => reveal.current(), Math.max(0, HOLD_MS - since));
  }, [pathname]);

  return (
    <div ref={host} className="tmask" data-state="cover" aria-hidden="true">
      {Array.from({ length: COLUMNS }, (_, i) => (
        <i key={i} />
      ))}
    </div>
  );
}
