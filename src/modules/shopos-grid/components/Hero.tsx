"use client";

import { useLenis } from "lenis/react";
import {
  type CSSProperties,
  type MouseEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { clients, content, arcs, patches, studios } from "../content";
import { Glass } from "./Glass";
import { Letters } from "./Letters";
import { Orb } from "./Orb";
import { Sunshine } from "./Sunshine";
import { Wordmark } from "./Wordmark";

/**
 * The opening, in steps: “shopos” is written ("in"); “shop” and “os” part and the patches pop up
 * between them ("split"); the words leave by the sides while the patches swell out of the row into
 * their places and the statement rises ("scatter"); then the screen is live ("done"). When each starts, in ms from load.
 */
type Step = "in" | "split" | "scatter" | "done";
const AT = { split: 550, scatter: 1850, done: 3050 };
/** How long a patch stays shown after the pointer leaves it, so crossing to the next one does not flash back. */
const LINGER = 90;
/** Wordmarks sit lower than the square marks in the opening row, so they weigh the same. */
const WIDE = 0.6;
/** How far the pointer has to travel, in px, before it counts as pointing. */
const MOVED = 3;
/** How far the page scrolls, in screens, before the second statement takes over from the first. */
const NEXT = 0.05;
/** How far the page scrolls past the held screen, in screens, before the logos are gone. */
const GONE = 1;

/**
 * Where everything waits while “shop” and “os” are apart, worked out from where it all sits at
 * rest: how far each word moves (--pa, --pb), and where each patch waits in the gap and how big
 * (--sx, --sy, --ss).
 */
function lay(hero: HTMLElement) {
  const a = hero.querySelector<HTMLElement>(".sgb-a");
  const b = hero.querySelector<HTMLElement>(".sgb-b");
  const els = [...hero.querySelectorAll<HTMLElement>(".sgp[data-id]")];
  if (!a || !b || !els.length) return;
  // Offsets ignore transforms, so these are the resting places whatever is moving now.
  const box = (el: HTMLElement) => {
    let x = 0;
    let y = 0;
    for (let n: HTMLElement | null = el; n && n !== hero; ) {
      x += n.offsetLeft;
      y += n.offsetTop;
      n = n.offsetParent as HTMLElement | null;
    }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight };
  };
  const A = box(a);
  const B = box(b);
  const W = hero.clientWidth;
  const edge = Math.max(18, W * 0.05);
  const items = els.map((el) => {
    const k = "wide" in el.dataset ? WIDE : 1;
    return { el, k, r: Number(el.style.getPropertyValue("--ratio")) || 1 };
  });
  const GAP = 0.2;
  const PAD = 0.3;
  // The row's width at height 1, with the room either side of it.
  const span =
    items.reduce((n, i) => n + i.k * i.r, 0) +
    GAP * (items.length - 1) +
    2 * PAD;
  const h = Math.min(A.h * 0.82, (W - 2 * edge - A.w - B.w) / span);
  const left = (W - (A.w + h * span + B.w)) / 2;
  hero.style.setProperty("--pa", `${(left - A.x).toFixed(1)}px`);
  hero.style.setProperty(
    "--pb",
    `${(left + A.w + h * span - B.x).toFixed(1)}px`,
  );
  // On the middle of the capitals: the box also holds the tail of the p.
  const cy = A.y + A.h * 0.41;
  let x = left + A.w + h * PAD;
  items.forEach((it, n) => {
    const w = h * it.k * it.r;
    const P = box(it.el);
    // A patch's box sits with its middle on its spot (translate -50%), so its offset is its middle.
    it.el.style.setProperty("--sx", `${(x + w / 2 - P.x).toFixed(1)}px`);
    it.el.style.setProperty("--sy", `${(cy - P.y).toFixed(1)}px`);
    it.el.style.setProperty("--ss", ((h * it.k) / P.h).toFixed(4));
    // They pop up from the middle out, as the words pass them.
    it.el.style.setProperty(
      "--wait",
      `${Math.round(110 + Math.abs(n - (items.length - 1) / 2) * 70)}ms`,
    );
    x += w + h * GAP;
  });
}

/** A line of small text whose words rise in, one just after another, each time it changes. */
function Swap({ text }: { text: string }) {
  return (
    <span className="sgb-swap" key={text}>
      {text.split(" ").map((w, i) => (
        <span key={i}>
          <span style={{ "--i": i } as CSSProperties}>{w}</span>{" "}
        </span>
      ))}
    </span>
  );
}

/**
 * The first screen. It opens on “shopos”, which parts to let the studios' logos pop up, then they
 * fly out to a ring round the middle, where the icon and the one statement come up, with one small
 * line at the foot. Pointing at a logo turns the whole screen that studio's colour, brings a
 * round glass label to the pointer and rewrites the line; a click opens that studio's site.
 * Pointing only counts once the pointer has really moved, so a logo that lands under a resting
 * pointer changes nothing. On a phone the first tap does what pointing does and the second opens
 * it.
 *
 * The screen is held for a while as the page scrolls. The first bit of scroll turns it over: the
 * second statement takes the first one's place, the brands' logos take the studios', and the
 * sunshine on the wall (Sunshine.tsx) moves on with a gust. After that the black rises from below
 * while the logos stay on top of it and drift out to the sides.
 */
export function Hero() {
  const t = content.hero;
  const [step, setStep] = useState<Step>("in");
  const [hover, setHover] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);
  // What was last shown stays written on the label while it shrinks away, and keeps its colour on
  // the screen while that fades.
  const [last, setLast] = useState<string | null>(null);
  // Whether the second statement is up.
  const [late, setLate] = useState(false);
  const track = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const badge = useRef<HTMLSpanElement>(null);
  const linger = useRef<ReturnType<typeof setTimeout>>(undefined);
  const touch = useRef(false);
  const away = useRef(false);
  const turned = useRef(false);
  const lenis = useLenis();
  const live = step === "done";
  const open = hover ?? pinned;

  // The opening runs on its own clock; reduced motion goes straight to the end.
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    // "instant": the site sets smooth scrolling on the page, which would otherwise play the whole way up.
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const now = setTimeout(() => setStep("done"), 0);
      return () => clearTimeout(now);
    }
    const timers = (["split", "scatter", "done"] as const).map((s) =>
      setTimeout(() => setStep((p) => (p === "done" ? p : s)), AT[s]),
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  // The page holds still while it opens.
  useEffect(() => {
    if (!lenis) return;
    if (live) lenis.start();
    else lenis.stop();
  }, [lenis, live]);

  // Where things wait while the words are apart: measured before the first frame is drawn, once
  // the display face arrives, and if the screen changes size before the opening is over.
  useLayoutEffect(() => {
    const el = host.current;
    if (!el || live) return;
    const fit = () => lay(el);
    fit();
    document.fonts?.ready.then(fit);
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [live]);

  // Scrolling on, past the held screen: --s is how far, in screens; --e the same, slow at first, for the way out. They
  // are off the screen before the work's title and cards come up into it.
  useEffect(() => {
    const f = field.current;
    if (!f || !live) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      const screen = window.innerHeight;
      const held = (track.current?.offsetHeight ?? 0) - (host.current?.offsetHeight ?? 0);
      const s = Math.min(GONE, Math.max(0, (window.scrollY - held) / screen));
      const second = window.scrollY > screen * NEXT;
      if (second !== turned.current) {
        turned.current = second;
        setLate(second);
        setHover(null);
        setPinned(null);
      }
      f.style.setProperty("--s", s.toFixed(4));
      f.style.setProperty("--e", ((s * 1.6) ** 1.5).toFixed(4));
      f.style.visibility = s >= GONE ? "hidden" : "";
      const now = s > 0.25;
      if (now && !away.current) {
        setHover(null);
        setPinned(null);
      }
      away.current = now;
      f.toggleAttribute("data-away", now);
      host.current?.style.setProperty("--gone", Math.min(1, s * 4).toFixed(3));
    };
    const soon = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", soon, { passive: true });
    window.addEventListener("resize", soon);
    return () => {
      window.removeEventListener("scroll", soon);
      window.removeEventListener("resize", soon);
      cancelAnimationFrame(raf);
    };
  }, [live]);

  const point = (id: string | null) => {
    clearTimeout(linger.current);
    if (id) {
      if (away.current || turned.current) return;
      setHover(id);
      setLast(id);
    } else linger.current = setTimeout(() => setHover(null), LINGER);
  };
  useEffect(() => () => clearTimeout(linger.current), []);

  // Pointing is read from the pointer's own travel, never from what happens to be under it: the
  // first place it is seen at is only noted, and a logo is picked once it has moved on from there.
  useEffect(() => {
    const el = host.current;
    if (!el || !live) return;
    let x = NaN;
    let y = NaN;
    let on: string | null = null;
    const pick = (id: string | null) => {
      if (id === on) return;
      on = id;
      point(id);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const seen = !Number.isNaN(x);
      if (seen && Math.hypot(e.clientX - x, e.clientY - y) < MOVED) return;
      x = e.clientX;
      y = e.clientY;
      if (!seen) return;
      const hit = e.target instanceof Element ? e.target.closest<HTMLElement>(".sgp") : null;
      pick(hit?.dataset.id ?? null);
    };
    const leave = () => pick(null);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [live]);

  // With a mouse, the logos lean and slide a little with the pointer and the round label trails
  // it, both eased.
  useEffect(() => {
    const el = host.current;
    const f = field.current;
    const b = badge.current;
    if (!el || !f || !b || !live) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches)
      return;
    const still = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    // Where each is going and where it is: the lean (-1 to 1 each way), then the label (px).
    const to = [0, 0, 0, 0];
    const at = [0, 0, 0, 0];
    let met = false;
    let raf = 0;
    const tick = () => {
      let left = 0;
      for (let i = 0; i < 4; i++) {
        const d = to[i] - at[i];
        at[i] += still ? d : d * (i < 2 ? 0.08 : 0.2);
        left += Math.abs(d) * (i < 2 ? 100 : 1);
      }
      if (!still) {
        f.style.setProperty("--px", at[0].toFixed(4));
        f.style.setProperty("--py", at[1].toFixed(4));
      }
      b.style.translate = `${at[2].toFixed(1)}px ${at[3].toFixed(1)}px`;
      raf = left > 0.3 ? requestAnimationFrame(tick) : 0;
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const half = b.offsetWidth / 2;
      to[0] = (x / r.width) * 2 - 1;
      to[1] = (y / r.height) * 2 - 1;
      // Up and to the left of the pointer, never off the screen.
      to[2] = Math.min(r.width - half, Math.max(half, x - half * 0.9));
      to[3] = Math.max(half, y - half * 0.9);
      if (!met) {
        at[2] = to[2];
        at[3] = to[3];
        met = true;
      }
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const leave = () => {
      to[0] = 0;
      to[1] = 0;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(raf);
    };
  }, [live]);

  // Escape puts the screen back.
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setPinned(null);
      setHover(null);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open]);

  /** Puts the round label with its middle over (or just above) a place on the screen, kept on it. */
  const tag = (x: number, y: number) => {
    const b = badge.current;
    const r = host.current?.getBoundingClientRect();
    if (!b || !r) return;
    const half = b.offsetWidth / 2;
    const left = Math.min(r.width - half, Math.max(half, x - r.left));
    b.style.translate = `${left}px ${Math.max(half, y - r.top - half * 1.1)}px`;
  };

  const studio = studios.find((s) => s.id === open);
  const label = studios.find((s) => s.id === last)?.name;

  return (
    <section ref={track} className="sgb-track" id="top">
    <div
      ref={host}
      className="sgb"
      data-intro={live ? undefined : step}
      data-open={open ? "" : undefined}
      data-late={late ? "" : undefined}
      onClick={() => (live ? setPinned(null) : setStep("done"))}
    >
      <Sunshine late={late} tone={live && open ? (patches.find((p) => p.id === open)?.tone ?? null) : null} />

      {!live && (
        <p className="sgb-word" aria-hidden>
          <span className="sgb-a">
            <Wordmark half="shop" />
          </span>
          <span className="sgb-b">
            <Wordmark half="os" />
          </span>
        </p>
      )}

      <div className="sgb-top">
        <Orb className="sgb-icon sgb-orb" label="ShopOS" />
        <div className="sgb-lines">
          <h1 className="sgb-title">
            <span className="sg-sr">{t.title}</span>
            <Letters text={t.title} />
          </h1>
          <p className="sgb-title" data-then="">
            <span className="sg-sr">{t.then.title}</span>
            <Letters text={t.then.title} />
          </p>
        </div>
      </div>

      <div ref={field} className="sgp-field">
        {patches.map((p, i) => {
          const link = studios.find((s) => s.id === p.id)?.link;
          const props = {
            className: "sgp",
            "data-id": p.id,
            "data-wide": p.wide ? "" : undefined,
            "data-picked": open === p.id ? "" : undefined,
            "aria-label": p.name,
            tabIndex: live && !late ? undefined : -1,
            style: {
              "--tone": p.tone,
              "--x": p.at[0],
              "--y": p.at[1],
              "--w": p.at[2],
              "--mx": p.phone[0],
              "--my": p.phone[1],
              "--mw": p.phone[2],
              "--turn": `${p.turn}deg`,
              "--ratio": p.ratio,
              "--ox": p.out[0],
              "--oy": p.out[1],
              "--mox": p.out[2],
              "--moy": p.out[3],
              "--i": i,
              // Each bobs at its own pace, and sits at its own depth for the pointer.
              "--t": `${4.6 + ((i * 7) % 5) * 0.55}s`,
              "--d": `${-((i * 13) % 9) * 0.6}s`,
              "--depth": 10 + ((i * 5) % 7) * 4,
            } as CSSProperties,
            onPointerDown: (e: React.PointerEvent) => {
              touch.current = e.pointerType !== "mouse";
            },
            // Reached by keyboard, it does what pointing does.
            onFocus: (e: React.FocusEvent<HTMLElement>) => {
              if (!live || !e.currentTarget.matches(":focus-visible")) return;
              const at = e.currentTarget.getBoundingClientRect();
              tag(at.left + at.width / 2, at.top + at.height * 0.3);
              point(p.id);
            },
            onBlur: () => {
              if (live) point(null);
            },
            onClick: (e: MouseEvent) => {
              if (!live) {
                e.preventDefault();
                return;
              }
              e.stopPropagation();
              // The first tap shows it; only the next one goes to its site.
              if (touch.current && pinned !== p.id) {
                e.preventDefault();
                tag(e.clientX, e.clientY);
                setPinned(p.id);
                setLast(p.id);
              }
            },
          };
          const inside = (
            <span className="sgp-tilt">
              <span className="sgp-bob">
                {/* eslint-disable-next-line @next/next/no-img-element -- cut-outs, sized by CSS */}
                <img src={p.src} alt="" draggable={false} />
                {p.light && (
                  // eslint-disable-next-line @next/next/no-img-element -- the same cut-out, lit
                  <img className="sgp-light" src={p.light} alt="" />
                )}
                <Glass />
              </span>
            </span>
          );
          return link ? (
            <a
              key={p.id}
              href={link}
              target="_blank"
              rel="noreferrer"
              {...props}
            >
              {inside}
            </a>
          ) : (
            <button key={p.id} type="button" {...props}>
              {inside}
            </button>
          );
        })}
        {clients.map((c, i) => (
          <span
            key={c.name}
            className="sgp"
            data-client=""
            style={
              {
                "--x": c.at[0],
                "--y": c.at[1],
                "--w": c.at[2],
                "--mx": c.phone[0],
                "--my": c.phone[1],
                "--mw": c.phone[2],
                "--turn": `${c.turn}deg`,
                "--ratio": c.ratio,
                "--ox": c.out[0],
                "--oy": c.out[1],
                "--mox": c.out[2],
                "--moy": c.out[3],
                "--i": i,
                "--t": `${4.6 + ((i * 7) % 5) * 0.55}s`,
                "--d": `${-((i * 13) % 9) * 0.6}s`,
                "--depth": 10 + ((i * 5) % 7) * 4,
              } as CSSProperties
            }
          >
            <span className="sgp-tilt">
              <span className="sgp-bob">
                {/* eslint-disable-next-line @next/next/no-img-element -- cut-outs, sized by CSS */}
                <img src={c.src} alt={late ? c.name : ""} draggable={false} />
                {c.dark && (
                  // eslint-disable-next-line @next/next/no-img-element -- the same cut-out, turned light
                  <img className="sgp-light" data-turned="" src={c.src} alt="" />
                )}
                <Glass />
              </span>
            </span>
          </span>
        ))}
        {arcs.map((arc, r) =>
          arc.map(([file, ratio], i) => {
            // Evenly along a half ellipse over the orb, from just under its left to just under its right.
            const turn = Math.PI * (1.04 - (i / (arc.length - 1)) * 1.08);
            return (
              // eslint-disable-next-line @next/next/no-img-element -- small flat logos, sized by CSS
              <img
                key={file}
                className="sgarc"
                src={`/images/shopos-grid/brands/${file}.png`}
                alt=""
                draggable={false}
                data-phone={i % 2 === 1 || Math.sin(turn) < 0.5 ? "off" : undefined}
                style={
                  {
                    "--arcx": Math.cos(turn).toFixed(4),
                    "--arcy": Math.sin(turn).toFixed(4),
                    "--ring": r,
                    "--i": i,
                    "--wide": Math.min(Math.sqrt(ratio), 2.1).toFixed(3),
                    "--ratio": ratio,
                  } as CSSProperties
                }
              />
            );
          }),
        )}
      </div>

      <p className="sgb-foot" aria-live="polite">
        <Swap text={studio ? studio.line : late ? "" : t.line} />
      </p>

      <span ref={badge} className="sgb-badge" aria-hidden>
        <span>{label}</span>
      </span>
    </div>
    </section>
  );
}
