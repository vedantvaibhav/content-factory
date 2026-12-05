"use client";

import { usePathname } from "next/navigation";
import { Fragment, useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";

/**
 * Text that arrives as you reach it. Chip headlines wipe in chip by chip; paragraphs rise line by line.
 * The hidden starting state lives in CSS under `@media (scripting: enabled)`, so without JavaScript
 * everything is simply visible. Nothing starts while the loader is still covering the page.
 */

export function whenLoaded(fn: () => void) {
  const root = document.documentElement;
  // Ready once the transition mask has lifted for the first time (data-hu-ready) and isn't covering a page change.
  const ready = () => root.dataset.huReady === "1" && !root.classList.contains("hu-loading");
  if (ready()) return fn(), () => {};
  const mo = new MutationObserver(() => {
    if (!ready()) return;
    mo.disconnect();
    fn();
  });
  mo.observe(root, { attributes: true, attributeFilter: ["class", "data-hu-ready"] });
  return () => mo.disconnect();
}

/**
 * One scroll watcher for every reveal. IntersectionObserver can't be used: Chrome counts a target's own
 * clip-path, and the hidden state clips everything away, so nothing would ever report as visible.
 * Each element fires once its untransformed top passes 94% of the viewport height (or is already above it).
 */
type Watch = { el: HTMLElement; shift: number; fire: (k: number) => void };
const watching = new Set<Watch>();
let frame = 0;
function sweep() {
  frame = 0;
  const line = window.innerHeight * 0.94;
  // Measure everything first, then fire, so firing (which writes styles) never forces a fresh layout mid-loop.
  const due = [...watching].filter((w) => w.el.getBoundingClientRect().top - w.shift < line);
  due.forEach((w, k) => {
    watching.delete(w);
    w.fire(k);
  });
  if (!watching.size) {
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
  }
}
function schedule() {
  if (!frame) frame = requestAnimationFrame(sweep);
}
function watch(el: HTMLElement, fire: (k: number) => void) {
  // How far the hidden state has pushed it down, so the trigger point doesn't move with it.
  const t = getComputedStyle(el).transform;
  const shift = new DOMMatrixReadOnly(t === "none" ? undefined : t).m42;
  const w: Watch = { el, shift, fire };
  if (!watching.size) {
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
  }
  watching.add(w);
  schedule();
  return () => {
    watching.delete(w);
  };
}

export function useReveal<T extends HTMLElement>(onIn?: (el: T) => void) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let unwatch = () => {};
    const stop = whenLoaded(() => {
      unwatch = watch(el, () => {
        onIn?.(el);
        el.classList.add("is-in");
      });
    });
    return () => {
      stop();
      unwatch();
    };
    // onIn is read once per mount on purpose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return ref;
}

export type Tone = "chip" | "clear" | "lav" | "pink" | "yellow" | "peach" | "ink";
export type ChipWord = string | { t: ReactNode; tone?: Tone; shape?: "pill" | "box"; key?: string; className?: string };

/**
 * A headline set as a run of chips. Shapes alternate pill, box, pill… unless a word says otherwise.
 * `start` picks the first shape.
 */
export function Chips({
  words,
  as: Tag = "h2",
  size = "lg",
  start = "pill",
  tone = "chip",
  align = "left",
  label,
  className = "",
  id,
}: {
  words: ChipWord[];
  as?: ElementType;
  size?: "xl" | "lg" | "md" | "sm" | "xs";
  start?: "pill" | "box";
  tone?: Tone;
  align?: "left" | "center";
  label?: string;
  className?: string;
  id?: string;
}) {
  const ref = useReveal<HTMLElement>();
  const alt = start === "pill" ? ["pill", "box"] : ["box", "pill"];
  return (
    <Tag ref={ref} id={id} className={`chips ${size} ${align} ${className}`} aria-label={label}>
      {words.map((w, i) => {
        const o = typeof w === "string" ? { t: w } : w;
        const shape = o.shape ?? alt[i % 2];
        return (
          <span
            key={o.key ?? (typeof o.t === "string" ? `${o.t}-${i}` : i)}
            className={`chip ${shape} tone-${o.tone ?? tone} ${o.className ?? ""}`}
            style={{ "--i": i } as CSSProperties}
            aria-hidden={label ? true : undefined}
          >
            <span className="t">{o.t}</span>
          </span>
        );
      })}
    </Tag>
  );
}

/** A paragraph that rises line by line. Children must be plain text. */
export function Lines({ children, as: Tag = "p", className = "" }: { children: string; as?: ElementType; className?: string }) {
  const ref = useReveal<HTMLElement>((el) => {
    // Number the lines just before revealing, so each line can wait its turn.
    const words = [...el.querySelectorAll<HTMLElement>(".w")];
    const tops = words.map((w) => w.offsetTop);
    let line = -1;
    let top = -Infinity;
    words.forEach((w, i) => {
      if (tops[i] > top + 2) {
        line++;
        top = tops[i];
      }
      w.style.setProperty("--l", String(line));
    });
  });
  const words = children.split(/\s+/).filter(Boolean);
  return (
    <Tag ref={ref} className={`lines ${className}`}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="w">
            <span>{w}</span>
          </span>{" "}
        </Fragment>
      ))}
    </Tag>
  );
}

/** Any block that should rise into view as one piece. Extra props (id, aria-*) pass through. */
export function Rise({
  children,
  as: Tag = "div",
  className = "",
  delay = 0,
  ...rest
}: { children: ReactNode; as?: ElementType; className?: string; delay?: number } & Record<string, unknown>) {
  const ref = useReveal<HTMLElement>();
  return (
    <Tag ref={ref} {...rest} className={`rise ${className}`} style={delay ? ({ "--d": `${delay}ms` } as CSSProperties) : undefined}>
      {children}
    </Tag>
  );
}

/** Text blocks that rise on their own when nothing else handles them. */
const AUTO = "h1, h2, h3, h4, p, li, dt, dd, blockquote, figcaption, label, legend, .tag, .btn";
/** Places that animate their own way, or must not move. */
const AUTO_SKIP = ".chips, .lines, .rise, .site-header, .site-footer, .mascot, .strip, .pframe, .sticker-stage, .tmask, .palette, [data-no-reveal]";

/**
 * Makes every piece of text on the page rise into view as you scroll to it, without wrapping each one
 * in a component. Only the outermost match animates (a list item, not the link inside it). Items that
 * arrive together go one after another. Everything is marked and watched as the loader lifts.
 */
export function AutoReveal() {
  const pathname = usePathname();
  useEffect(() => {
    const main = document.querySelector<HTMLElement>(".hu main");
    if (!main) return;
    const unwatch: (() => void)[] = [];
    const stop = whenLoaded(() => {
      // Marked only now, not on mount: the page may still be hydrating then, and React would see the extra attribute.
      const found = [...main.querySelectorAll<HTMLElement>(AUTO)].filter((el) => !el.closest(AUTO_SKIP) && el.dataset.ar !== "in");
      const set = new Set(found);
      const picks = found.filter((el) => {
        for (let p = el.parentElement; p && p !== main; p = p.parentElement) if (set.has(p)) return false;
        return true;
      });
      for (const el of picks) el.setAttribute("data-ar", "");
      for (const el of picks)
        unwatch.push(
          watch(el, (k) => {
            el.style.setProperty("--ar-d", `${Math.min(k, 8) * 70}ms`);
            el.setAttribute("data-ar", "in");
          }),
        );
    });
    return () => {
      stop();
      unwatch.forEach((u) => u());
    };
  }, [pathname]);
  return null;
}
