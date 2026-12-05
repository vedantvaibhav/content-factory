"use client";

import { useEffect, useState } from "react";

/** Copies text to the clipboard; `done` stays true for a moment afterwards. */
function useCopied(ms: number) {
  const [done, setDone] = useState(false);
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return; // No clipboard access (insecure origin or denied): leave the label as it was.
    }
    setDone(true);
    window.setTimeout(() => setDone(false), ms);
  };
  return [done, copy] as const;
}

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, copy] = useCopied(1600);
  return (
    <button type="button" className="btn" onClick={() => copy(text)}>
      <span>{done ? "Copied" : label}</span>
      <span aria-hidden="true">{done ? "✓" : "→"}</span>
    </button>
  );
}

/** A colour you can click to copy its value. */
export function Swatch({ name, token, value, use, ink = false }: { name: string; token: string; value: string; use: string; ink?: boolean }) {
  const [done, copy] = useCopied(1400);
  return (
    <button type="button" className="ds-swatch" onClick={() => copy(value)}>
      <span className={`chip-colour${ink ? " on-ink" : ""}`} style={{ background: value }}>
        {done ? "Copied" : ""}
      </span>
      <b>{name}</b>
      <span className="tag">{token}</span>
      <span className="tag">{value}</span>
      <span className="use">{use}</span>
    </button>
  );
}

/** Section links that stay at the top while you read; the one you're in turns pink. */
export function SectionTabs({ items }: { items: { id: string; label: string }[] }) {
  const [on, setOn] = useState(items[0].id);
  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setOn(e.target.id);
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);
  return (
    <nav className="ds-tabs" aria-label="Sections">
      {items.map((i, n) => (
        <a key={i.id} href={`#${i.id}`} aria-current={on === i.id ? "true" : undefined}>
          <span className="tag">{String(n + 1).padStart(2, "0")}</span>
          {i.label}
        </a>
      ))}
    </nav>
  );
}
