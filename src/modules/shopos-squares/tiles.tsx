"use client";

import { Fragment, useEffect, useReducer, useRef, type CSSProperties } from "react";

import { NotePicture } from "./notes";
import css from "./squares.module.css";

/** Where a tile lies, in squares of the page's grid: from the middle line, and down from the top (or the middle) of its part. */
type Place = readonly [x: number, y: number];
/** One picture's ground: the places it goes round, clear of the words and of every other spot. */
export interface Spot {
  at: readonly Place[];
  /** On a phone. Without any it is left out there. */
  phone?: readonly Place[];
  /** Here it is the companies that take turns, each with its sector beside it in pencil, on this side of it. */
  beside?: "left" | "right";
}
/** A company's logo, or its mark with the name under it, and the drawing of its sector (tools/wall/notes.js). */
export interface Company {
  id: string;
  title: string;
  logo?: string;
  mark?: string;
}

/** One picture on its square; `turn` counts the ones this spot has had. */
interface Tile {
  turn: number;
  print: number;
  ground: string;
}
interface Out {
  /** How many pictures have been dealt. */
  dealt: number;
  /** And how many companies. */
  named: number;
  spots: readonly { now: Tile; was?: Tile }[];
}

const deal =
  (prints: number, grounds: readonly string[], spots: readonly Spot[], companies: number) =>
  (out: Out, spot: number): Out => {
    const { now } = out.spots[spot];
    const put = (next: Tile) => out.spots.map((one, i) => (i === spot ? { now: next, was: now } : one));
    if (spots[spot].beside) return { ...out, named: out.named + 1, spots: put({ turn: now.turn + 1, print: out.named % companies, ground: "#fff" }) };
    // The first colour, from a different start each time, that no other picture is on.
    const taken = new Set(out.spots.map((other) => other.now.ground));
    const from = grounds.map((_, i) => grounds[(i + out.dealt) % grounds.length]);
    const ground = from.find((colour) => !taken.has(colour)) ?? from.find((colour) => colour !== now.ground)!;
    return { ...out, dealt: out.dealt + 1, spots: put({ turn: now.turn + 1, print: out.dealt % prints, ground }) };
  };

interface TilesProps {
  spots: readonly Spot[];
  /** Dealt in this order, over and over. */
  prints: readonly string[];
  grounds: readonly string[];
  companies: readonly Company[];
  moving: boolean;
}

/**
 * Pictures printed in dots, lying on squares of the page. Now and then one fades, and another comes up on a square nearby.
 * Among them, from the start, are the companies' logos.
 */
export function Tiles({ spots, prints, grounds, companies, moving }: TilesProps) {
  const root = useRef<HTMLDivElement>(null);
  /** Whether the next picture is there: until then nothing changes, or its square would lie there empty. */
  const ready = useRef(false);
  const [out, turn] = useReducer(deal(prints.length, grounds, spots, companies.length), {
    dealt: spots.length,
    named: spots.filter(({ beside }) => beside).length,
    spots: spots.map(({ beside }, i) => ({
      now: { turn: 0, print: beside ? spots.slice(0, i).filter((other) => other.beside).length : i, ground: beside ? "#fff" : grounds[i % grounds.length] },
    })),
  });

  useEffect(() => {
    if (!moving) return;
    const box = root.current!;
    const page = box.closest<HTMLElement>("[data-menu]")!;
    const mouse = window.matchMedia("(hover: hover)");
    let seen = false;
    let beat = 0;
    let timer = 0;
    const watch = new IntersectionObserver((entries) => (seen = entries.at(-1)!.isIntersecting));
    watch.observe(box);
    const next = () => {
      const small = window.matchMedia("(max-width: 1000px)").matches;
      const here = spots.map((_, i) => i).filter((i) => !small || spots[i].phone);
      timer = window.setTimeout(next, small ? 3000 : 2600);
      // Nothing changes any more once the visitor is on the way to the next part
      if (!ready.current || !seen || box.getBoundingClientRect().top < -0.1 * window.innerHeight || document.hidden || page.dataset.opened !== "yes" || page.dataset.menu === "open") return;
      // Not in a row, but every other one, so it moves about the screen.
      const pick = here[(beat * (here.length > 4 ? 5 : 1)) % here.length];
      beat++;
      // One under the pointer stays to be looked at.
      const tile = box.querySelector(`[data-spot="${pick}"]:not([data-turn="out"])`)!;
      if (!(mouse.matches && tile.matches(":hover"))) turn(pick);
    };
    next();
    return () => {
      watch.disconnect();
      window.clearTimeout(timer);
    };
  }, [moving, spots]);

  // The next two are fetched before their turn.
  const { dealt } = out;
  useEffect(() => {
    if (!moving) return;
    let here = true;
    ready.current = false;
    for (const ahead of [1, 0]) {
      const picture = new Image();
      picture.src = prints[(dealt + ahead) % prints.length];
      if (!ahead) picture.decode().then(() => here && (ready.current = true), () => {});
    }
    return () => {
      here = false;
    };
  }, [moving, prints, dealt]);

  return (
    <div ref={root} className={css.tiles} aria-hidden>
      {spots.flatMap(({ at, phone, beside }, i) => {
        const { now, was } = out.spots[i];
        return [was, now].map((tile) => {
          if (!tile) return null;
          const { turn: nth, print, ground } = tile;
          const [x, y] = at[nth % at.length];
          const [px, py] = phone?.[nth % phone.length] ?? [];
          const lies = {
            "data-phone": phone ? undefined : "no",
            "data-turn": tile === was ? "out" : nth === 0 ? "first" : "in",
            style: { "--x": x, "--y": y, "--px": px, "--py": py, "--n": i, "--on": ground } as CSSProperties,
          };
          if (!beside)
            return (
              <div key={`${i} ${nth}`} className={css.tile} data-spot={i} {...lies}>
                {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
                <img src={prints[print]} alt="" />
              </div>
            );
          const { id, title, logo, mark } = companies[print];
          return (
            <Fragment key={`${i} ${nth}`}>
              <div className={css.tile} data-company={mark ? "mark" : ""} data-spot={i} {...lies}>
                {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
                <img src={logo ?? mark} alt="" />
                {mark && <b>{title}</b>}
              </div>
              <span className={css.sector} data-beside={beside} {...lies}>
                <NotePicture name={`sector-${id}-${beside}`} />
              </span>
            </Fragment>
          );
        });
      })}
    </div>
  );
}
