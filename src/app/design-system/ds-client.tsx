"use client";

import { useEffect, useState } from "react";

/** Copies text and says so for a moment. */
export function CopyButton({ text, label, className = "" }: { text: string; label: string; className?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 1400);
        } catch {
          /* clipboard blocked: nothing to do */
        }
      }}
      className={className}
    >
      {done ? "Copied" : label}
    </button>
  );
}

/** A colour swatch; click to copy its value. */
export function Swatch({ name, token, hex, use, dark = false }: { name: string; token: string; hex: string; use: string; dark?: boolean }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(hex);
          setDone(true);
          setTimeout(() => setDone(false), 1200);
        } catch {}
      }}
      className="group overflow-hidden rounded-2xl border border-cf-line text-left transition-transform active:scale-[0.98]"
      aria-label={`Copy ${name} ${hex}`}
    >
      <span className={`flex h-28 items-end p-3 text-xs font-semibold ${dark ? "text-cf-cream" : "text-black"}`} style={{ background: hex }}>
        {done ? "Copied" : "Copy"}
      </span>
      <span className="block bg-cf-night-2 p-3">
        <span className="block font-semibold">{name}</span>
        <span className="block text-sm text-cf-cream-3">
          {token} · {hex}
        </span>
        <span className="mt-1 block text-sm text-cf-cream-4">{use}</span>
      </span>
    </button>
  );
}

/** Type your own line in both faces. */
export function TypeTester() {
  const [t, setT] = useState("Content so good you won’t be able to stop scrolling.");
  return (
    <div className="rounded-3xl border border-cf-line bg-cf-night-2 p-6 sm:p-8">
      <label className="block text-sm text-cf-cream-3">
        Try it
        <input
          value={t}
          onChange={(e) => setT(e.target.value)}
          className="mt-2 w-full rounded-xl border border-cf-line-2 bg-cf-night px-4 py-3 text-cf-cream outline-none focus:border-cf-lime"
        />
      </label>
      <p className="mt-6 font-head text-3xl font-semibold leading-[1.05] tracking-[-0.04em] sm:text-5xl">{t}</p>
      <p className="mt-4 max-w-2xl text-lg text-cf-cream-2">{t}</p>
    </div>
  );
}

/** Sticky section tabs that highlight the section you are reading. */
export function SectionTabs({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        const v = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (v) setActive(v.target.id);
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    items.forEach((i) => {
      const el = document.getElementById(i.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [items]);
  return (
    <nav aria-label="Design system sections" className="sticky top-20 z-30 -mx-5 overflow-x-auto bg-cf-night px-5 py-3 sm:top-24 sm:-mx-8 sm:px-8">
      <ul className="flex gap-2">
        {items.map((i) => (
          <li key={i.id}>
            <a
              href={`#${i.id}`}
              aria-current={active === i.id ? "true" : undefined}
              className={`block whitespace-nowrap rounded-full border px-4 py-2 text-sm transition-colors ${
                active === i.id ? "border-cf-lime bg-cf-lime text-black" : "border-cf-line-2 text-cf-cream-2 hover:text-cf-cream"
              }`}
            >
              {i.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Replays a short scroll-style demo on click. */
export function StrikeDemo() {
  const [on, setOn] = useState(false);
  const items = ["Film the hook again (take 14)", "Caption everything by 2am", "Post. Repeat. Forever."];
  return (
    <div>
      <ul className="space-y-2">
        {items.map((it, i) => (
          <li key={it} className="flex items-center gap-3 text-lg font-medium">
            <span
              aria-hidden="true"
              className={`grid size-5 place-items-center rounded-md border-2 text-[11px] font-bold transition-colors ${on ? "border-cf-lime bg-cf-lime text-black" : "border-cf-line-3 text-transparent"}`}
              style={{ transitionDelay: `${i * 160}ms` }}
            >
              ✓
            </span>
            <span className={`relative transition-colors ${on ? "text-cf-cream-4" : "text-cf-cream"}`} style={{ transitionDelay: `${i * 160}ms` }}>
              {it}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-1/2 h-[3px] origin-left rounded-full bg-cf-pink transition-transform duration-500"
                style={{ transform: `translateY(-50%) scaleX(${on ? 1 : 0})`, transitionDelay: `${i * 160}ms` }}
              />
            </span>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => setOn((v) => !v)} className="mt-5 rounded-full border border-cf-line-2 px-4 py-2 text-sm text-cf-cream-2 hover:text-cf-cream">
        {on ? "Reset" : "Play"}
      </button>
    </div>
  );
}
