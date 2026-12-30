"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

import { useReducedMotion } from "@/lib/motion";

import { Arrow } from "./arrow";
import { Closing } from "./closing";
import { home, opening, type Choice, type Play } from "./content";
import { Menu } from "./menu";
import { Player } from "./player";
import css from "./squares.module.css";
import { useSquish } from "./squish";
import { Threads } from "./threads";
import { useReturn } from "./use-return";
import { useSeen } from "./use-seen";

/**
 * What every page but the landing is in: the wall of ruled paper, the logo and the menu on it, and the end that all of
 * them have. What is in it hears whether things may move, and how to open a film over the page. `choice`: other ways on
 * than the usual two at the end; none, and it ends on the foot alone. `tone`: the colour of the threads down its edges.
 */
export function Shell({ children, choice, tone = "#ff5a00" }: { children: (page: { moving: boolean; onPlay: (play: Play) => void }) => ReactNode; choice?: readonly Choice[]; tone?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [play, setPlay] = useState<Play>();
  const moving = !useReducedMotion();
  useSeen(root, "mark", moving, "-22%");
  useSquish();
  useReturn();
  // Next keeps this page's state when the visitor goes elsewhere
  useLayoutEffect(
    () => () => {
      setMenuOpen(false);
      setPlay(undefined);
    },
    [],
  );
  return (
    <div ref={root} className={css.root} data-moving={moving ? "yes" : "no"} data-opened="yes" data-menu={menuOpen ? "open" : "shut"}>
      <Menu open={menuOpen} onOpenChange={setMenuOpen} />
      <main className={css.page} inert={menuOpen}>
        <Link className={css.homeward} href={home}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a drawing */}
          <img src={opening.logo.src} width={opening.logo.width} height={opening.logo.height} alt={opening.logo.alt} />
        </Link>
        {children({ moving: moving && !play, onPlay: setPlay })}
      </main>
      <Closing choice={choice} inert={menuOpen} />
      <Threads tone={tone} moving={moving} />
      <Arrow />
      {play && <Player play={play} onClose={() => setPlay(undefined)} />}
    </div>
  );
}
