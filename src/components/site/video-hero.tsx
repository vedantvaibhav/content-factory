"use client";

import { useEffect, useRef, type RefObject } from "react";

export type VideoSet = {
  /** Him on his phone; ends on the frame it starts on, so it loops with no seam. */
  loop: string;
  /** Him putting the phone down and looking up at you; starts on the loop's first frame. */
  look: string;
  /** The sign switched off (cut out, soft edges), laid over the video for the blink. */
  signOff: string;
  /** Where signOff sits in the picture: left, top, width, height (0..1 of the 16:9 frame). */
  sign: [number, number, number, number];
};

/** Written by the parent on scroll. look: 0 on his phone .. 1 looking at you, follows the scroll. */
export type VideoControl = { look: number };

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** Keyframes [t, v][] at t seconds, eased between keys so nothing snaps. */
const keys = (k: number[][], t: number) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    if (t < k[i][0]) return k[i - 1][1] + smooth((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])) * (k[i][1] - k[i - 1][1]);
  }
  return k[k.length - 1][1];
};
// the sign blinks like neon: two quick dips, then a soft one (0 lit .. 1 off)
const BLINK = [[0, 0], [0.08, 0.9], [0.16, 0.1], [0.26, 0.8], [0.38, 0], [0.7, 0.35], [1.05, 0]];

/**
 * The hero as video, in picture space (a 16:9 box that covers the frame). He scrolls his phone on
 * a loop; as you scroll he puts it down and looks up at you, the move following the scroll forward
 * and back (eased, so a flick of the wheel never jumps). Back at the top the loop picks up from its
 * first frame, which is where the look-up starts, so the hand-off doesn't show. Every 6 to 11 s the
 * sign blinks. Until the loop is playing the poster underneath shows through.
 */
export function VideoScene({ set, control, onFail }: { set: VideoSet; control: RefObject<VideoControl>; onFail: () => void }) {
  const loopRef = useRef<HTMLVideoElement>(null);
  const lookRef = useRef<HTMLVideoElement>(null);
  const signRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const loop = loopRef.current!;
    const look = lookRef.current!;
    const sign = signRef.current!;
    let raf = 0;
    let visible = true;
    let last = performance.now();
    let shown = 0; // the look as drawn, easing toward control.look
    let blinkAt = last / 1000 + rand(3, 5);

    const play = () => loop.play().catch(() => {});
    const onPlaying = () => (loop.style.opacity = "1");
    loop.addEventListener("playing", onPlaying);
    loop.addEventListener("error", onFail);
    look.addEventListener("error", onFail);
    play();

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (!visible) loop.pause();
      else if (shown < 0.06) play();
    });
    io.observe(loop);

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (!visible) return;

      // the look, eased toward where the scroll is (about a fifth of a second behind)
      const target = control.current?.look ?? 0;
      shown += (target - shown) * (1 - Math.pow(0.0005, dt));
      if (Math.abs(target - shown) < 0.0005) shown = target;

      // the look-up clip covers the loop over the first few percent of the move
      const fade = clamp(shown / 0.06);
      look.style.opacity = String(fade);
      if (look.duration) {
        const t = shown * (look.duration - 0.04);
        if (!look.seeking && Math.abs(look.currentTime - t) > 0.015) look.currentTime = t;
      }
      if (fade >= 1 && !loop.paused) loop.pause();
      else if (fade < 1 && loop.paused && loop.readyState >= 2) {
        loop.currentTime = 0; // its first frame is the look-up's first frame
        play();
      }

      // the sign
      const ts = now / 1000;
      if (ts > blinkAt + 1.1) blinkAt = ts + rand(6, 11);
      sign.style.opacity = String(keys(BLINK, ts - blinkAt));
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      loop.removeEventListener("playing", onPlaying);
      loop.removeEventListener("error", onFail);
      look.removeEventListener("error", onFail);
    };
  }, [control, onFail]);

  const [l, t, w, h] = set.sign;
  return (
    <>
      <video
        ref={loopRef}
        src={set.loop}
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
        className="absolute inset-0 size-full opacity-0 transition-opacity duration-500"
      />
      <video
        ref={lookRef}
        src={set.look}
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
        className="absolute inset-0 size-full opacity-0"
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- a fixed cut-out over the video, sized in picture space */}
      <img
        ref={signRef}
        src={set.signOff}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute opacity-0"
        style={{ left: `${l * 100}%`, top: `${t * 100}%`, width: `${w * 100}%`, height: `${h * 100}%` }}
      />
    </>
  );
}
