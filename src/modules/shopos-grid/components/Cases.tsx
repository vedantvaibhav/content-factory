"use client";

import { type CSSProperties, useEffect, useRef } from "react";

import { type Case, content } from "../content";

const IMG = "/images/shopos-grid/cases";

/**
 * One card, black: the brand's logo in the middle and what it moved along the foot. Its picture
 * fills it when it is pointed at.
 */
function Card({ c, again = false }: { c: Case; again?: boolean }) {
  return (
    <li className="sgk-card" aria-hidden={again || undefined}>
      <a href={c.href} tabIndex={again ? -1 : undefined}>
        {/* eslint-disable-next-line @next/next/no-img-element -- sized by CSS */}
        <img className="sgk-photo" src={`${IMG}/${c.photo}.webp`} alt="" loading="lazy" draggable={false} />
        {c.logo ? (
          // eslint-disable-next-line @next/next/no-img-element -- a logo, sized by CSS
          <img
            className="sgk-logo"
            src={`${IMG}/logos/${c.logo.src}`}
            alt={c.client}
            draggable={false}
            style={{ "--s": Math.sqrt(c.logo.ratio) } as CSSProperties}
          />
        ) : (
          <b className="sgk-name">{c.client}</b>
        )}
        <span className="sgk-result">
          {c.result}
          <svg viewBox="0 0 16 16" aria-hidden>
            <path d="M2.5 8h11M9 3.5L13.5 8 9 12.5" />
          </svg>
        </span>
      </a>
    </li>
  );
}

/**
 * On the black: the case studies as a row of tall black cards that drifts sideways by itself (after
 * Framer's), holding still while it is pointed at, with the pointed-at card's picture coming up
 * behind its words. The row is there twice, so it never ends. On a phone it is swiped instead, and
 * the card in the middle of the screen has its picture up.
 */
export function Cases() {
  const t = content.cases;
  const run = useRef<HTMLUListElement>(null);
  useEffect(() => {
    // With nothing to point with, the card that has been swiped to the middle counts as pointed at.
    if (!run.current || !matchMedia("(hover: none)").matches) return;
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.target.toggleAttribute("data-mid", e.isIntersecting)),
      { rootMargin: "0px -49% 0px -49%" },
    );
    for (const card of run.current.children) io.observe(card);
    return () => io.disconnect();
  }, []);
  return (
    <section className="sgk" id="work">
      <h2 className="sg-sr">Case studies</h2>
      <div className="sgk-row">
        <ul className="sgk-run" ref={run} style={{ "--many": t.items.length } as CSSProperties}>
          {t.items.map((c) => (
            <Card key={c.client} c={c} />
          ))}
          {t.items.map((c) => (
            <Card key={`${c.client} again`} c={c} again />
          ))}
        </ul>
      </div>
    </section>
  );
}
