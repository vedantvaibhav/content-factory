"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { LiveHero, type LiveControl, type LiveSet } from "./live-hero";

type Props = {
  lead: string;
  rest: string;
  restAccent?: number;
  /** The scene drawn live (WebGL2); the poster stands in without it. */
  live?: { base: string; set: LiveSet };
  poster: string;
  label: string;
  /** Small line over the sign in the picture. */
  kicker?: string;
};

const noop = () => () => {};
let detected: "live" | "still" | undefined;
function detect(hasLive: boolean) {
  if (detected) return detected;
  const motion = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  detected = motion && hasLive && document.createElement("canvas").getContext("webgl2") ? "live" : "still";
  return detected;
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Pinned landing section. First fold: the loop full screen, drawn live; every set has "Content so
 * good" written into it (a sign, a mural, a poster). Scrolling (1:1, no hijacking) raises the HTML
 * headline and the whole picture goes down into a box under it, while he puts the phone down and
 * looks up at you. Without WebGL2 (or if it fails) the still does the same, minus the look. Under
 * reduced motion it shows the end state over the still.
 */
export function ScrollHero(props: Props) {
  const { lead, rest, restAccent = 2, live, poster, label, kicker } = props;
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const wordsRef = useRef<HTMLSpanElement[]>([]);
  const cueRef = useRef<HTMLDivElement>(null);
  const control = useRef<LiveControl>({ look: 0 });
  // live (WebGL2) or the still (no WebGL2, reduced motion, or the live one failed); "pending" on
  // the server and the first paint
  const capability = useSyncExternalStore(noop, () => detect(!!live), () => "pending" as const);
  const [failed, setFailed] = useState(false);
  const isLive = capability === "live" && !failed && !!live;

  /* ---------- scroll ---------- */
  useEffect(() => {
    const section = sectionRef.current!;
    const frame = frameRef.current!;
    const shade = shadeRef.current!;
    const title = titleRef.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;

    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const vw = section.clientWidth;
      const mobile = vw < 768;
      const travel = Math.max(1, section.offsetHeight - vh);
      const p = reduce ? 1 : clamp(-section.getBoundingClientRect().top / travel);
      const e = ease(clamp(p / 0.8));

      // HTML headline sits above where the box will land
      const endY = mobile ? 96 : 112;
      const k = mobile ? 0.12 : 0.22;
      title.style.transform = `translate3d(0, ${endY}px, 0) scale(${1 - k})`;

      // the HTML line rises word by word as you start to scroll
      wordsRef.current.forEach((w, i) => {
        const t = reduce ? 1 : ease(clamp((p - 0.03 - i * 0.035) / 0.22));
        w.style.transform = `translate3d(0, ${(1 - t) * 110}%, 0)`;
      });
      if (cueRef.current) cueRef.current.style.opacity = String(clamp(1 - p * 8));

      // he puts the phone down and looks up at you as soon as you start to scroll (back to the phone
      // at the very top); the room stays, the whole picture goes down into the box
      const c = control.current;
      if (p > 0.02) c.look = 1;
      else if (p < 0.008) c.look = 0;

      // the picture: full screen -> a box right under the headline that always fits on screen
      const titleBottom = endY + title.offsetHeight * (1 - k);
      const dropTo = titleBottom + (mobile ? 28 : 40);
      const fitH = Math.max(0.3, (vh - dropTo - (mobile ? 20 : 32)) / vh);
      const boxScale = Math.min((mobile ? 0.9 : 0.78) * Math.min(1, 1120 / (vw * 0.78)), fitH);
      const s = 1 - (1 - boxScale) * e;
      frame.style.transform = `translate3d(0, ${dropTo * e}px, 0) scale(${s})`;
      frame.style.borderRadius = `${(28 * e) / s}px`;
      shade.style.opacity = String(clamp(1 - e));
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const leadWords = lead.split(" ");
  const restWords = rest.split(" ");
  let wi = 0;
  const word = (w: string, accent: boolean) => {
    const idx = wi++;
    return (
      <span className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-top">
        <span
          ref={(el) => {
            if (el) wordsRef.current[idx] = el;
          }}
          className={`inline-block ${accent ? "text-cf-lime" : ""}`}
          style={{ transform: "translate3d(0, 110%, 0)" }}
        >
          {w}
        </span>
      </span>
    );
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Content Factory"
      className="relative h-[240svh] bg-cf-night text-cf-cream motion-reduce:h-[150svh]"
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* The picture: starts full-bleed, shrinks into a box and drops */}
        <div ref={frameRef} className="absolute inset-0 origin-top overflow-hidden will-change-transform [container-type:size]">
          {/* Still: first paint, the fallback, and under the live canvas until it's ready */}
          <Image src={poster} alt={isLive ? "" : label} fill priority sizes="100vw" className="object-cover" />
          {isLive ? (
            <LiveHero base={live.base} set={live.set} control={control} label={label} onFail={() => setFailed(true)} />
          ) : null}
          {/* Top shade keeps the nav legible over bright lamps; fades as it becomes a box */}
          <div
            ref={shadeRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(11,11,13,0.6)_0%,rgba(11,11,13,0.25)_20%,transparent_40%)]"
          />
          {/* Kicker over the sign. The sign is in the picture, so this sits in picture space: a 16:9
              box that covers the frame the way the picture does (plus the live scene's 1.045 overscan),
              with the line just above the lettering, under the lamps. Inside the frame, it rides
              along as the picture shrinks into the box. */}
          {kicker ? (
            <div
              className={`pointer-events-none absolute left-1/2 top-1/2 aspect-video w-[max(100cqw,calc(100cqh*16/9))] -translate-x-1/2 -translate-y-1/2 ${isLive ? "scale-[1.045]" : ""}`}
            >
              <p className="absolute left-[51.8%] top-[11.4%] -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-[length:clamp(11px,calc(max(100cqh,100cqw*9/16)*0.0125),16px)] font-normal tracking-[0.02em] text-cf-cream-2 [text-shadow:0_1px_10px_rgba(0,0,0,0.7)]">
                {kicker}
              </p>
            </div>
          ) : null}
        </div>

        {/* HTML headline: rises in as you scroll (the sets already say it on the first fold) */}
        <h1
          ref={titleRef}
          className="pointer-events-none absolute inset-x-0 top-0 z-10 origin-top px-5 text-center font-head font-semibold tracking-[-0.045em] will-change-transform"
        >
          <span className="block text-[clamp(2.4rem,6vw,6rem)] leading-[0.95] text-cf-cream [text-wrap:balance]">
            {leadWords.map((w, i) => (
              <span key={`l${i}`}>
                {word(w, false)}
                {i < leadWords.length - 1 ? " " : null}
              </span>
            ))}
          </span>
          <span className="mt-[0.3em] block text-[clamp(1.5rem,4vw,3.9rem)] leading-[1.05] text-cf-cream [text-wrap:balance]">
            {restWords.map((w, i) => (
              <span key={`r${i}`}>
                {word(w, i >= restWords.length - restAccent)}
                {i < restWords.length - 1 ? " " : null}
              </span>
            ))}
          </span>
        </h1>

        {/* Scroll cue: tells first-time visitors to scroll; fades out as soon as they do */}
        <div ref={cueRef} aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-6 z-30 flex justify-center sm:bottom-9">
          <span className="cf-scroll-bob flex flex-col items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-cf-cream [filter:drop-shadow(0_1px_6px_rgba(0,0,0,0.6))]">
            <span className="relative flex h-8 w-5 justify-center rounded-full border-2 border-cf-cream">
              <span className="cf-scroll-dot mt-1.5 block size-1 rounded-full bg-cf-lime" />
            </span>
            Scroll
          </span>
        </div>
      </div>
    </section>
  );
}
