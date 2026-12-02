"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

type Props = {
  lead: string;
  rest: string;
  restAccent?: number;
  video: string;
  videoSmall: string;
  videoLarge: string;
  poster: string;
  label: string;
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Pinned landing section. Starts as a full-screen video with the headline over it; scrolling
 * (1:1, no hijacking) shrinks the video into a rounded box that drops down the page while the
 * rest of the sentence rises into place above it. Under reduced motion it shows the end state.
 */
export function ScrollHero({ lead, rest, restAccent = 2, video, videoSmall, videoLarge, poster, label }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const wordsRef = useRef<HTMLSpanElement[]>([]);
  const cueRef = useRef<HTMLDivElement>(null);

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

      // Headline: big in the top third (clear of his face) -> settles above the box, smaller
      const startY = Math.max(mobile ? 104 : 116, vh * 0.15);
      const endY = mobile ? 96 : 112;
      const k = mobile ? 0.12 : 0.22;
      title.style.transform = `translate3d(0, ${startY + (endY - startY) * e}px, 0) scale(${1 - k * e})`;

      // Video: full screen -> a box that starts right under the headline and always fits
      // entirely on screen (never cut off at the bottom)
      const titleBottom = endY + title.offsetHeight * (1 - k);
      const dropTo = titleBottom + (mobile ? 28 : 40);
      const fitH = Math.max(0.3, (vh - dropTo - (mobile ? 20 : 32)) / vh);
      const boxScale = Math.min((mobile ? 0.9 : 0.78) * Math.min(1, 1120 / (vw * 0.78)), fitH);
      const s = 1 - (1 - boxScale) * e;
      frame.style.transform = `translate3d(0, ${dropTo * e}px, 0) scale(${s})`;
      frame.style.borderRadius = `${(28 * e) / s}px`;
      shade.style.opacity = String(1 - e);
      if (cueRef.current) cueRef.current.style.opacity = String(clamp(1 - p * 8));

      // Rest of the sentence rises word by word as you scroll
      wordsRef.current.forEach((w, i) => {
        const t = reduce ? 1 : ease(clamp((p - 0.3 - i * 0.045) / 0.28));
        w.style.transform = `translate3d(0, ${(1 - t) * 110}%, 0)`;
      });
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

  const words = rest.split(" ");

  return (
    <section
      ref={sectionRef}
      aria-label="Content Factory"
      className="relative h-[240svh] bg-cf-night text-cf-cream motion-reduce:h-[150svh]"
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* Video frame: starts full-bleed, shrinks into a box and drops */}
        <div
          ref={frameRef}
          className="absolute inset-0 origin-top overflow-hidden will-change-transform"
        >
          {/* Still only for reduced motion; everyone else sees the video (its poster is the full-quality first frame) */}
          <Image src={poster} alt="" fill sizes="100vw" className="hidden object-cover motion-reduce:block" />
          <video
            className="absolute inset-0 h-full w-full object-cover motion-reduce:hidden"
            poster={poster}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-label={label}
          >
            {/* phones 720p (7 MB) · laptops 1080p (21 MB) · wide screens upscaled 1440p (33 MB) */}
            <source media="(max-width: 767px)" src={videoSmall} type="video/mp4" />
            <source media="(max-width: 1439px)" src={video} type="video/mp4" />
            <source src={videoLarge} type="video/mp4" />
          </video>
          {/* Top shade keeps the nav and headline legible over bright lamps; fades as it becomes a box */}
          <div
            ref={shadeRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(11,11,13,0.82)_0%,rgba(11,11,13,0.55)_22%,rgba(11,11,13,0.12)_42%,transparent_55%)]"
          />
        </div>

        {/* Headline */}
        <h1
          ref={titleRef}
          className="pointer-events-none absolute inset-x-0 top-0 z-10 origin-top px-5 text-center font-head font-semibold tracking-[-0.045em] will-change-transform"
          style={{ transform: "translate3d(0, max(116px, 15svh), 0)" }}
        >
          <span
            className="block text-[clamp(2.4rem,6vw,6rem)] leading-[0.95] text-cf-cream [text-wrap:balance]"
          >
            {lead}
          </span>
          <span className="mt-[0.3em] block text-[clamp(1.5rem,4vw,3.9rem)] leading-[1.05] text-cf-cream [text-wrap:balance]">
            {words.map((w, i) => (
              <span key={i}>
                <span className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-top">
                  <span
                    ref={(el) => {
                      if (el) wordsRef.current[i] = el;
                    }}
                    className={`inline-block ${i >= words.length - restAccent ? "text-cf-lime" : ""}`}
                    style={{ transform: "translate3d(0, 110%, 0)" }}
                  >
                    {w}
                  </span>
                </span>
                {i < words.length - 1 ? " " : null}
              </span>
            ))}
          </span>
        </h1>

        {/* Scroll cue: tells first-time visitors to scroll; fades out as soon as they do */}
        <div
          ref={cueRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-6 z-10 flex justify-center sm:bottom-9"
        >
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
