"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Reveal } from "./reveal";

type Overlay =
  | { kind: "reddit"; sub: string; title: string }
  | { kind: "countdown"; n: number }
  | { kind: "quiz"; a: string; b: string }
  | { kind: "captions"; text: string; hl: string };

export type WorkItem = {
  factory: "Content Factory" | "CRO Factory";
  format: string;
  hook: string;
  poster: string;
  video?: string;
  metric?: string;
  overlay?: Overlay;
};

/** Code-built text-on-screen layers, the way faceless formats actually look in the feed. */
function OverlayLayer({ o }: { o: Overlay }) {
  if (o.kind === "reddit")
    return (
      <div className="absolute inset-x-3 top-12 rounded-xl bg-cf-cream p-3 text-black shadow-lg sm:inset-x-4 sm:top-14">
        <p className="flex items-center gap-1.5 text-[10px] font-semibold text-cf-cream-4">
          <span className="size-3.5 rounded-full bg-[#ff4500]" aria-hidden="true" />
          {o.sub}
        </p>
        <p className="mt-1.5 text-[13px] font-semibold leading-snug sm:text-sm">{o.title}</p>
        <p className="mt-2 text-[10px] text-cf-cream-4">▲ 24.1k · 3.2k comments</p>
      </div>
    );
  if (o.kind === "countdown")
    return (
      <span className="absolute left-3 top-12 font-head text-6xl font-semibold leading-none tracking-[-0.06em] text-cf-lime sm:left-4 sm:top-14 sm:text-7xl">
        #{o.n}
      </span>
    );
  if (o.kind === "quiz")
    return (
      <div className="absolute inset-x-3 top-1/3 flex gap-2 sm:inset-x-4">
        {[o.a, o.b].map((t, i) => (
          <span key={t} className="flex-1 rounded-xl bg-cf-night px-2 py-2.5 text-center text-xs font-semibold text-cf-cream">
            <span className="text-cf-lime">{i ? "B" : "A"}</span> {t}
          </span>
        ))}
      </div>
    );
  const [before, after] = o.text.split(o.hl);
  return (
    <p className="absolute inset-x-4 top-[42%] text-center font-head text-lg font-semibold uppercase leading-tight tracking-[-0.02em] text-cf-cream [text-shadow:0_2px_0_#000] sm:text-xl">
      {before}
      <span className="text-cf-lime">{o.hl}</span>
      {after}
    </p>
  );
}

const FILTERS = ["All", "Content Factory", "CRO Factory"] as const;
type Filter = (typeof FILTERS)[number];

/** Plays only while on screen (and never under reduced motion). */
function TileVideo({ src, poster }: { src: string; poster: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.4 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return (
    <video
      ref={ref}
      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden="true"
    />
  );
}

function Tile({ item }: { item: WorkItem }) {
  const cro = item.factory === "CRO Factory";
  return (
    <article className="group relative flex aspect-[9/16] flex-col justify-between overflow-hidden rounded-2xl bg-cf-night-2 p-3 sm:p-4">
      {item.video ? (
        <TileVideo src={item.video} poster={item.poster} />
      ) : (
        <Image
          src={item.poster}
          alt=""
          fill
          sizes="(min-width: 768px) 25vw, 50vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      )}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-cf-night via-cf-night/70 to-transparent" />
      {item.overlay ? <OverlayLayer o={item.overlay} /> : null}

      <div className="relative flex items-start justify-between gap-2">
        <span
          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
            cro ? "bg-cf-cream text-black" : "bg-cf-lime text-black"
          }`}
        >
          {cro ? "CRO" : "Content"}
        </span>
        {item.metric ? (
          <span className="whitespace-nowrap rounded-full bg-cf-night px-2 py-1 text-[10px] font-semibold text-cf-lime sm:px-2.5 sm:text-[11px]">
            {item.metric}
          </span>
        ) : null}
      </div>

      <div className="relative">
        <p className="text-[15px] font-semibold leading-snug text-cf-cream sm:text-lg [text-wrap:balance]">{item.hook}</p>
        <p className="mt-1 text-xs text-cf-cream-3">{item.format}</p>
        {cro ? (
          <span aria-hidden="true" className="mt-3 inline-flex rounded-full bg-cf-lime px-3 py-1.5 text-[11px] font-semibold text-black">
            Add to cart
          </span>
        ) : null}
      </div>
    </article>
  );
}

export function WorkGrid({ items }: { items: WorkItem[] }) {
  const [filter, setFilter] = useState<Filter>("All");
  const shown = filter === "All" ? items : items.filter((i) => i.factory === filter);
  return (
    <>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter work by factory">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className={`rounded-full border px-4 py-2 text-sm transition-colors ${
              filter === f
                ? "border-cf-cream bg-cf-cream text-black"
                : "border-cf-line-2 text-cf-cream-2 hover:border-cf-line-3 hover:text-cf-cream"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4" aria-live="polite">
        {shown.map((w, i) => (
          <li key={w.hook}>
            <Reveal delay={(i % 4) * 70}>
              <Tile item={w} />
            </Reveal>
          </li>
        ))}
      </ul>
    </>
  );
}
