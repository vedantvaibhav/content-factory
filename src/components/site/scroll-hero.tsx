"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { LiveHero, type LiveControl, type LiveSet } from "./live-hero";

type Props = {
  lead: string;
  rest: string;
  restAccent?: number;
  /** Live (WebGL) version of the loop; the video is the fallback when WebGL is missing. */
  live?: { base: string; sets: LiveSet[]; hold: number; wipe: number };
  video: string;
  videoSmall: string;
  videoLarge: string;
  poster: string;
  label: string;
};

const noop = () => () => {};
let detected: "live" | "video" | "none" | undefined;
function detect(hasLive: boolean) {
  if (detected) return detected;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) detected = "none";
  else detected = hasLive && document.createElement("canvas").getContext("webgl2") ? "live" : "video";
  return detected;
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Pinned landing section. First fold: the loop full screen, drawn live; every set has "Content so
 * good" written into it (a sign, a mural, a poster). Scrolling (1:1, no hijacking) raises the HTML
 * headline and shrinks the picture into a box under it, and he stops scrolling and looks up at you.
 * Under reduced motion it shows the end state over a still.
 */
export function ScrollHero(props: Props) {
  const { lead, rest, restAccent = 2, live, video, videoSmall, videoLarge, poster, label } = props;
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const wordsRef = useRef<HTMLSpanElement[]>([]);
  const cueRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const control = useRef<LiveControl>({ look: 0, speed: 0 });
  // what this browser gets: live (WebGL2), video (no WebGL2, or the live one failed), or none
  // (reduced motion: the still). "pending" on the server and the first paint.
  const capability = useSyncExternalStore(noop, () => detect(!!live), () => "pending" as const);
  const [failed, setFailed] = useState(false);
  const mode = failed && capability === "live" ? "video" : capability;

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
      // he puts the phone down and looks up over the first ~11% of the scroll (scrubs the Blender move)
      control.current.look = reduce ? 0 : ease(clamp((p - 0.005) / 0.11));

      // HTML headline sits above where the box will land
      const endY = mobile ? 96 : 112;
      const k = mobile ? 0.12 : 0.22;
      title.style.transform = `translate3d(0, ${endY}px, 0) scale(${1 - k})`;

      // Video: full screen -> a box right under the headline that always fits on screen
      const titleBottom = endY + title.offsetHeight * (1 - k);
      const dropTo = titleBottom + (mobile ? 28 : 40);
      const fitH = Math.max(0.3, (vh - dropTo - (mobile ? 20 : 32)) / vh);
      const boxScale = Math.min((mobile ? 0.9 : 0.78) * Math.min(1, 1120 / (vw * 0.78)), fitH);
      const s = 1 - (1 - boxScale) * e;
      frame.style.transform = `translate3d(0, ${dropTo * e}px, 0) scale(${s})`;
      frame.style.borderRadius = `${(28 * e) / s}px`;
      shade.style.opacity = String(clamp(1 - e));
      if (cueRef.current) cueRef.current.style.opacity = String(clamp(1 - p * 8));

      // the HTML line rises word by word as you start to scroll
      wordsRef.current.forEach((w, i) => {
        const t = reduce ? 1 : ease(clamp((p - 0.03 - i * 0.035) / 0.22));
        w.style.transform = `translate3d(0, ${(1 - t) * 110}%, 0)`;
      });
    };

    // scroll speed (px/s), smoothed, decaying to 0 once scrolling stops: it widens his eyes
    let lastY = window.scrollY;
    let lastT = performance.now();
    let speedRaf = 0;
    const decay = () => {
      const c = control.current;
      c.speed *= 0.9;
      if (performance.now() - lastT > 80) c.speed *= 0.8;
      speedRaf = c.speed > 5 ? requestAnimationFrame(decay) : 0;
      if (!speedRaf) c.speed = 0;
    };
    const onScroll = () => {
      const now = performance.now();
      const v = Math.abs(window.scrollY - lastY) / Math.max(8, now - lastT) * 1000;
      control.current.speed = control.current.speed * 0.6 + v * 0.4;
      lastY = window.scrollY;
      lastT = now;
      if (!speedRaf) speedRaf = requestAnimationFrame(decay);
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      cancelAnimationFrame(speedRaf);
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
        {/* Video frame: starts full-bleed, shrinks into a box and drops */}
        <div ref={frameRef} className="absolute inset-0 origin-top overflow-hidden will-change-transform">
          {/* Still: first paint, reduced motion, and under the live canvas until it's ready */}
          <Image src={poster} alt="" fill priority sizes="100vw" className="object-cover" />
          {mode === "live" && live ? (
            <LiveHero
              base={live.base}
              sets={live.sets}
              hold={live.hold}
              wipe={live.wipe}
              control={control}
              label={label}
              onFail={() => setFailed(true)}
            />
          ) : null}
          {mode === "video" ? (
            <video
              ref={videoRef}
              className="absolute inset-0 h-full w-full object-cover"
              poster={poster}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              aria-label={label}
            >
              {/* phones 720p · laptops 1080p · wide screens 1440p */}
              <source media="(max-width: 767px)" src={videoSmall} type="video/mp4" />
              <source media="(max-width: 1439px)" src={video} type="video/mp4" />
              <source src={videoLarge} type="video/mp4" />
            </video>
          ) : null}
          {/* Top shade keeps the nav legible over bright lamps; fades as it becomes a box */}
          <div
            ref={shadeRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(11,11,13,0.6)_0%,rgba(11,11,13,0.25)_20%,transparent_40%)]"
          />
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
        <div ref={cueRef} aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-6 z-10 flex justify-center sm:bottom-9">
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
