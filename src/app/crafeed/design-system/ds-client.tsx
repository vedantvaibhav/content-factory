"use client";

import { useEffect, useRef, useState } from "react";

/** Copies text to the clipboard and says so for a moment. */
function useCopy(ms = 1300) {
  const [done, setDone] = useState(false);
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setDone(true);
      setTimeout(() => setDone(false), ms);
    } catch {
      /* clipboard blocked: nothing to do */
    }
  };
  return [done, copy] as const;
}

export function CopyButton({ text, label, className = "" }: { text: string; label: string; className?: string }) {
  const [done, copy] = useCopy();
  return (
    <button type="button" onClick={() => copy(text)} className={className}>
      {done ? "Copied" : label}
    </button>
  );
}

/** A colour swatch; click to copy its value. */
export function Swatch({ name, token, value, use, dark = false }: { name: string; token: string; value: string; use: string; dark?: boolean }) {
  const [done, copy] = useCopy(1100);
  return (
    <button type="button" onClick={() => copy(value)} className="cr-ds-swatch" aria-label={`Copy ${name} ${value}`}>
      <span className="cr-ds-swatch__chip" style={{ background: value, color: dark ? "#fff" : "#060d1f" }}>{done ? "Copied" : "Copy"}</span>
      <span className="cr-ds-swatch__meta">
        <strong>{name}</strong>
        <span>{token}</span>
        <span>{use}</span>
      </span>
    </button>
  );
}

/** Type your own line at headline and body sizes. */
export function TypeTester() {
  const [t, setT] = useState("Real results that drive revenue.");
  return (
    <div className="cr-ds-card">
      <label className="cr-ds-label">
        Try it
        <input value={t} onChange={(e) => setT(e.target.value)} className="cr-ds-input" />
      </label>
      <p className="cr-h2" style={{ marginTop: 24 }}>{t}</p>
      <p className="cr-body" style={{ marginTop: 12 }}>{t}</p>
    </div>
  );
}

/** Sticky section tabs that mark the section you are reading. */
export function SectionTabs({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);
  const nav = useRef<HTMLElement>(null);
  // On phones the row scrolls sideways: keep the current tab in view.
  useEffect(() => {
    const el = nav.current;
    const a = el?.querySelector<HTMLElement>('[aria-current="true"]');
    if (el && a) el.scrollTo({ left: a.offsetLeft - 16, behavior: "smooth" });
  }, [active]);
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
    <nav ref={nav} aria-label="Design system sections" className="cr-ds-tabs">
      <ul>
        {items.map((i) => (
          <li key={i.id}>
            <a href={`#${i.id}`} aria-current={active === i.id ? "true" : undefined}>{i.label}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
