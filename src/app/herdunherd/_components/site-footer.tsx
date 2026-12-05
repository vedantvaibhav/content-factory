"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ASCENDER, Wordmark, XHEIGHT, wordLayout } from "./logo";
import { BASE, nav, privacyHref } from "./paths";
import { ShopOSCredit } from "./shopos-credit";

/** Each word in the footer line swaps every time the pointer lands on it. */
const LINE: string[][] = [
  ["The", "A", "One", "Your", "Some"],
  ["Feed-Fluent,", "Scroll-Proof,", "Thumb-Stopping,", "Unbothered,", "Opinionated,"],
  ["Herd-Breaking", "Trend-Dodging", "Copy-Allergic", "Rule-Bending", "Off-Script"],
  ["Creative", "Social", "Film", "Content", "Idea"],
  ["Studio", "Crew", "Outfit", "Gang", "Herd"],
];

/** How much of the giant footer wordmark is in view, from the top. */
const SHOWN = 0.8;

const k = (n: number) => ({ "--k": n }) as CSSProperties;

function CycleWord({ words, accent, order }: { words: string[]; accent?: boolean; order: number }) {
  const [i, setI] = useState(0);
  return (
    <span className={`cw fr${accent ? " accent" : ""}`} style={k(order)} onPointerEnter={() => setI((n) => (n + 1) % words.length)}>
      <span key={i}>{words[i]}</span>
    </span>
  );
}

const LINKS = [{ label: "Home", href: BASE }, ...nav, { label: "Privacy Policy", href: privacyHref }];

/**
 * Hot pink, and it waits under the page: the page slides up off it as you reach the end (sticky on
 * screens tall enough to show it whole). Its text rises in each time it is uncovered.
 */
export function SiteFooter() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const foot = ref.current;
    const main = document.querySelector<HTMLElement>(".hu main");
    if (!foot || !main) return;
    let open = false;
    let frame = 0;
    const check = () => {
      frame = 0;
      const shown = window.innerHeight - main.getBoundingClientRect().bottom;
      const next = shown > Math.min(foot.offsetHeight * 0.3, 240) ? true : shown < 4 ? false : open;
      if (next !== open) foot.classList.toggle("is-open", (open = next));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  let n = LINE.length;
  return (
    <footer ref={ref} className="site-footer">
      <p className="foot-line" aria-label="The feed-fluent, herd-breaking creative studio">
        {LINE.map((w, i) => (
          <CycleWord key={w[0]} words={w} accent={i === 2} order={i} />
        ))}
      </p>

      <div className="foot-cols">
        <p className="about fr" style={k(n++)}>
          herdunherd is a creative studio for social and film. We read what every brand in your category posts, then make
          the one thing nobody in your feed is making.
        </p>
        <div className="foot-side">
          <ul className="foot-links">
            {LINKS.map((l) => (
              <li key={l.label} className="fr" style={k(n++)}>
                <Link href={l.href}>{l.label}</Link>
              </li>
            ))}
          </ul>
          <ShopOSCredit />
        </div>
      </div>

      {/* The giant wordmark in a deeper pink, full width, its top 80% showing, fading off the bottom. */}
      <div className="foot-big">
        <div className="wm fr" style={{ ...k(n++), ["--wm-ratio" as string]: `${wordLayout.width} / ${(ASCENDER + XHEIGHT) * SHOWN}` }} aria-hidden="true">
          <Wordmark title="" />
        </div>
      </div>
    </footer>
  );
}
