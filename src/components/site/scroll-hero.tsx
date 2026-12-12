"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { clamp, useMotionOk } from "@/lib/motion";
import { VideoScene, type VideoControl, type VideoSet } from "./video-hero";

type Props = {
  lead: string;
  rest: string;
  restAccent?: number;
  /** The scene as video; the poster stands in without it and under reduced motion. */
  video?: VideoSet;
  poster: string;
  label: string;
};

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Pinned landing section. First fold: the loop full screen, with "Content so good" on the sign in
 * the picture. Scrolling (1:1, no hijacking) raises the HTML headline and the whole picture goes
 * down into a box under it, while he puts the phone down and looks up at you, the move following
 * the scroll. If the video fails the still does the same, minus the look. Under reduced motion it
 * shows the end state over the still.
 */
export function ScrollHero(props: Props) {
  const { lead, rest, restAccent = 2, video, poster, label } = props;
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const wordsRef = useRef<HTMLSpanElement[]>([]);
  const cueRef = useRef<HTMLDivElement>(null);
  const control = useRef<VideoControl>({ look: 0 });
  // the video, unless motion is reduced or it failed; the still alone on the server and first paint
  const motionOk = useMotionOk();
  const [failed, setFailed] = useState(false);
  const onFail = useCallback(() => setFailed(true), []);
  const showVideo = motionOk && !failed && !!video;

  /* ---------- scroll ---------- */
  useEffect(() => {
    const section = sectionRef.current!;
    const frame = frameRef.current!;
    const shade = shadeRef.current!;
    const title = titleRef.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let pWas = -1;
    // layout that only changes with the viewport: the headline's resting place and the box it frames
    let vh = 0, mobile = false, endY = 0, k = 0, dropTo = 0, boxScale = 1, lift = 0;
    const measure = () => {
      vh = window.innerHeight;
      const vw = section.clientWidth;
      mobile = vw < 768;
      endY = mobile ? 96 : 112;
      k = mobile ? 0.12 : 0.22;
      title.style.transform = `translate3d(0, ${endY}px, 0) scale(${1 - k})`;
      const titleBottom = endY + title.offsetHeight * (1 - k);
      dropTo = titleBottom + (mobile ? 28 : 40);
      const fitH = Math.max(0.3, (vh - dropTo - (mobile ? 20 : 32)) / vh);
      boxScale = Math.min((mobile ? 0.9 : 0.78) * Math.min(1, 1120 / (vw * 0.78)), fitH);
      // on a tall screen the picture is a band in the middle of the frame (see the box below): land
      // the band, not the frame's top, under the headline
      const bandH = Math.min(vh, (Math.min(Math.max(vw, (vh * 16) / 9), vw * 1.85) * 9) / 16);
      lift = ((vh - bandH) / 2) * boxScale;
      pWas = -1;
    };

    const update = () => {
      raf = 0;
      const travel = Math.max(1, section.offsetHeight - vh);
      const p = reduce ? 1 : clamp(-section.getBoundingClientRect().top / travel);
      if (p === pWas) return; // past the hero (or not moved): nothing to redraw
      pWas = p;
      const e = ease(clamp(p / 0.8));

      // the HTML line rises word by word as you start to scroll
      wordsRef.current.forEach((w, i) => {
        const t = reduce ? 1 : ease(clamp((p - 0.03 - i * 0.035) / 0.22));
        w.style.transform = `translate3d(0, ${(1 - t) * 110}%, 0)`;
      });
      if (cueRef.current) cueRef.current.style.opacity = String(clamp(1 - p * 8));

      // he puts the phone down and looks up at you over the first half of the scroll, in step with
      // it (and back to his phone on the way up); the whole picture goes down into the box
      control.current.look = ease(clamp(p / 0.5));

      // the picture: full screen -> a box right under the headline that always fits on screen
      const s = 1 - (1 - boxScale) * e;
      frame.style.transform = `translate3d(0, ${(dropTo - lift) * e}px, 0) scale(${s})`;
      frame.style.borderRadius = `${(28 * e) / s}px`;
      shade.style.opacity = String(clamp(1 - e));
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      onScroll();
    };
    measure();
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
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
          {/* The picture: a 16:9 box every layer fills. It covers the frame, except where that would
              crop the sign (a tall screen): there it stays wide enough to show the whole sign and its
              top and bottom edges fade into the night. */}
          <div className="absolute left-1/2 top-1/2 aspect-video w-[min(max(100cqw,calc(100cqh*16/9)),calc(100cqw*1.85))] -translate-x-1/2 -translate-y-1/2 portrait:[mask-image:linear-gradient(to_bottom,transparent,#000_16%,#000_82%,transparent)]">
            {/* Still: first paint, the fallback, and under the video until it plays */}
            <Image src={poster} alt={label} fill priority sizes="(orientation: portrait) 185vw, 100vw" />
            {showVideo ? <VideoScene set={video} control={control} onFail={onFail} /> : null}
          </div>
          {/* Top shade keeps the nav legible over bright lamps; fades as it becomes a box */}
          <div
            ref={shadeRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(11,11,13,0.6)_0%,rgba(11,11,13,0.25)_20%,transparent_40%)]"
          />
        </div>

        {/* HTML headline: rises in as you scroll (the sign in the picture already says it) */}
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
