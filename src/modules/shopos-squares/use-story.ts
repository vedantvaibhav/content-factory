"use client";

import { useEffect, type RefObject } from "react";

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Runs what follows the scroll: the opening's paper becoming the page's own, and the photograph the page slides off at the
 * end.
 */
export function useStory(root: RefObject<HTMLElement | null>, moving: boolean) {
  useEffect(() => {
    const page = root.current;
    if (!page || !moving) return;
    const all = (name: string) => [...page.querySelectorAll<HTMLElement>(`[data-part="${name}"]`)];
    const [[screen], [burst], [ending], [behind], [photo], [empty], [film]] = [
      "screen", "burst", "ending", "behind", "photo", "empty", "ending-film",
    ].map(all);
    let raf = 0;
    let last = performance.now();
    // The words trail the scroll by a beat.
    let slow = window.scrollY;

    /** Once the paper fills the screen it is the page's own, and scrolls with it (.root[data-opened]). */
    const open = (y: number, height: number) => {
      if (page.dataset.opened === "yes") return;
      const running = burst.getAnimations({ subtree: true }) as CSSAnimation[];
      const opening = running.filter((a) => a.effect!.getTiming().fill === "forwards");
      if (y > height || opening.every((a) => a.playState === "finished")) {
        page.dataset.opened = "yes";
        return;
      }
      burst.style.setProperty("--gone", `${-y}px`);
      // Whoever scrolls has read the name: the paper opens at once, wait or no wait.
      if (y > 10)
        for (const a of running) {
          const { delay = 0 } = a.effect!.getTiming();
          // The pencil never stops moving
          if (a.effect!.getTiming().iterations === Infinity) continue;
          if (!opening.includes(a)) a.finish();
          else if (Number(a.currentTime) < delay) a.currentTime = delay;
        }
    };

    /** The photograph settles as it is uncovered; then the words come up in it, from left to right. */
    const end = (height: number) => {
      const { top, height: tall } = ending.getBoundingClientRect();
      const on = top < height;
      behind.style.visibility = on ? "visible" : "hidden";
      const player = film as HTMLVideoElement | undefined;
      if (!on) {
        if (player && !player.paused) {
          player.pause();
          player.dataset.on = "no";
        }
        return;
      }
      const open = clamp((height - top) / height);
      const large = 1 + 0.3 * (1 - open) ** 2;
      // Up by no more than it is larger
      photo.style.transform = `translateY(${(1 - large) * 45}%) scale(${large})`;
      const t = (slow - (top + window.scrollY - 0.3 * height)) / (tall - 0.8 * height);
      const come = clamp(t / 0.7);
      empty.style.setProperty("--come", `${come}`);
      empty.style.visibility = come < 1 ? "visible" : "hidden";
      // Until every word is there it stands still, so that nothing in it is seen twice
      if (come === 1 && player?.paused && player.src) {
        void player.play().then(
          () => (player.dataset.on = "yes"),
          () => {},
        );
      } else if (come < 1 && player && !player.paused) {
        player.pause();
        player.dataset.on = "no";
      }
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const delta = Math.min(0.1, (now - last) / 1000);
      last = now;
      const y = window.scrollY;
      const height = screen.offsetHeight;
      const far = Math.abs(y - slow);
      slow = far > 3 * height || far < 0.3 ? y : slow + (y - slow) * (1 - Math.exp(-delta * 4));
      open(y, height);
      end(height);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      for (const el of [burst, behind, photo, empty]) el.removeAttribute("style");
    };
  }, [root, moving]);
}
