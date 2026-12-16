"use client";

import { useEffect, useLayoutEffect, useRef } from "react";

type Rect = { x: number; y: number; w: number; h: number };

export type Opened = {
  id: number;
  /** The tile's box on screen when it was clicked. */
  from: Rect;
  /** Full-size still; empty when there is only a film. */
  src: string;
  video?: string;
};

const EASE = "cubic-bezier(.2,.8,.2,1)";

/** The 9:16 card in the middle of the screen: as tall as fits, never wider than the screen allows. */
function centred(): Rect {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const h = Math.min(vh * 0.82, ((vw * 0.88) * 16) / 9);
  const w = (h * 9) / 16;
  return { x: (vw - w) / 2, y: (vh - h) / 2, w, h };
}

/** From the card's box to another box, as a transform on the card. */
function toward(card: Rect, r: Rect) {
  return `translate(${r.x - card.x}px, ${r.y - card.y}px) scale(${r.w / card.w}, ${r.h / card.h})`;
}

/**
 * A clicked reel grows out of its tile into the middle of the screen and plays.
 * Esc, a click outside it, a scroll or the close button send it back to its
 * tile (wherever the tile is by then).
 */
export function Lightbox({ opened, rectOf, onClose }: { opened: Opened; rectOf: (id: number) => Rect; onClose: () => void }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const box = useRef<Rect | null>(null);
  const closing = useRef(false);

  useLayoutEffect(() => {
    const card = cardRef.current!;
    const b = centred();
    box.current = b;
    Object.assign(card.style, { left: `${b.x}px`, top: `${b.y}px`, width: `${b.w}px`, height: `${b.h}px`, borderRadius: `${(b.w * 1.15) / 9}px` });
    const still = !window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
    card.animate([{ transform: toward(b, opened.from) }, { transform: "none" }], { duration: still ? 0 : 520, easing: EASE });
    shadeRef.current!.animate([{ opacity: 0 }, { opacity: 1 }], { duration: still ? 0 : 360, easing: "ease-out", fill: "both" });
    closeRef.current!.focus({ preventScroll: true });
  }, [opened]);

  useEffect(() => {
    const close = () => {
      if (closing.current) return;
      closing.current = true;
      const b = box.current!;
      const still = !window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
      const back = cardRef.current!.animate([{ transform: "none" }, { transform: toward(b, rectOf(opened.id)) }], {
        duration: still ? 0 : 380,
        easing: "cubic-bezier(.4,0,.2,1)",
        fill: "forwards",
      });
      shadeRef.current!.animate([{ opacity: 1 }, { opacity: 0 }], { duration: still ? 0 : 300, fill: "forwards" });
      back.finished.then(onClose, onClose);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    // A scroll sends it back, but not the tail of the gesture (or snap) that was still moving when it opened.
    const since = performance.now();
    const onScroll = () => performance.now() - since > 450 && close();
    const root = cardRef.current!.parentElement!;
    root.addEventListener("att-close", close);
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", onScroll, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      root.removeEventListener("att-close", close);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", onScroll);
      window.removeEventListener("scroll", onScroll);
    };
  }, [opened, rectOf, onClose]);

  const requestClose = (e: React.SyntheticEvent) => e.currentTarget.closest("[data-lightbox]")?.dispatchEvent(new Event("att-close"));

  return (
    <div data-lightbox role="dialog" aria-modal="true" aria-label="Reel" className="fixed inset-0 z-50">
      <div ref={shadeRef} onClick={requestClose} className="absolute inset-0 bg-black/75 backdrop-blur-md" />
      <div
        ref={cardRef}
        className="absolute origin-top-left overflow-hidden bg-[#111] shadow-[0_30px_120px_rgba(0,0,0,0.6)] will-change-transform"
      >
        {opened.video ? (
          <video
            src={opened.video}
            poster={opened.src || undefined}
            autoPlay
            muted
            loop
            playsInline
            className="size-full object-cover"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- the original still, any size, straight from /public
          <img src={opened.src} alt="" className="size-full object-cover" />
        )}
      </div>
      <button
        ref={closeRef}
        type="button"
        onClick={requestClose}
        aria-label="Close"
        className="absolute right-4 top-4 grid size-11 place-items-center rounded-full bg-white/10 text-xl text-cf-cream backdrop-blur-xl transition-colors hover:bg-white/20 sm:right-8 sm:top-8"
      >
        ×
      </button>
    </div>
  );
}
