"use client";

import { useEffect, useRef } from "react";

import { content } from "../content";
import { useLiquid } from "./liquid";
import { Wordmark } from "./Wordmark";

/**
 * The bar along the top, on every screen of the page: our name, then Studios, Studies and the way
 * to start. It is drawn in the opposite of whatever is behind it, so it reads on the white, on the
 * black and on the light alike. The way to start is a bead of liquid glass: the glass sits in a
 * second bar underneath, laid out the same, because glass inside the first bar would have nothing
 * behind it to bend. It steps out of the way while the page is scrolled down and comes
 * back the moment it is scrolled up.
 */
export function Header() {
  const t = content.nav;
  const ref = useRef<HTMLElement>(null);
  const under = useRef<HTMLDivElement>(null);
  const glass = useRef<HTMLSpanElement>(null);
  useLiquid(glass);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let last = scrollY;
    let away = false;
    const on = () => {
      const y = scrollY;
      const next = y > 240 && y > last + 4 ? true : y < last - 4 || y < 240 ? false : away;
      last = y;
      if (next === away) return;
      away = next;
      el.toggleAttribute("data-away", away);
      under.current?.toggleAttribute("data-away", away);
    };
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  return (
    <>
    <div className="sgn sgn-under" ref={under} aria-hidden>
      <span className="sgn-name"><Wordmark /></span>
      <nav>
        {t.links.map((l) => (
          <a key={l.href}>{l.label}</a>
        ))}
        <span ref={glass} className="sgn-go sg-lq">{t.go.label}</span>
      </nav>
    </div>
    <header className="sgn" ref={ref}>
      <a className="sgn-name" href="#top" aria-label="ShopOS, back to the top">
        <Wordmark />
      </a>
      <nav aria-label="Sections">
        {t.links.map((l) => (
          <a key={l.href} href={l.href}>
            {l.label}
          </a>
        ))}
        <a className="sgn-go" href={t.go.href}>
          {t.go.label}
        </a>
      </nav>
    </header>
    </>
  );
}
