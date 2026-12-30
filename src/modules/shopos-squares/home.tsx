"use client";

import { useLayoutEffect, useRef, useState } from "react";

import { useReducedMotion } from "@/lib/motion";

import { About } from "./about";
import { Arrow } from "./arrow";
import { Bar } from "./bar";
import { Closing } from "./closing";
import { notes, work, type Play } from "./content";
import { Ending } from "./ending";
import { Experiments } from "./experiments";
import { Films } from "./films";
import { Hero } from "./folds";
import { Marked } from "./marked";
import { Memory } from "./memory";
import { Menu } from "./menu";
import { Notes } from "./notes";
import { Opening } from "./opening";
import { Player } from "./player";
import { usePops } from "./pops";
import { Project } from "./project";
import css from "./squares.module.css";
import { useSquish } from "./squish";
import { Threads } from "./threads";
import { Break, Torn } from "./torn";
import { useReturn } from "./use-return";
import { useSeen } from "./use-seen";
import { useStory } from "./use-story";

/** All that is picked out, but for what the OS says on its way: it lights that itself. */
const PICKED = 'mark:not([data-memory="words"]:not([data-first]) *)';

export function Home() {
  const root = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [play, setPlay] = useState<Play>();
  const moving = !useReducedMotion();
  useReturn(root);
  useStory(root, moving);
  usePops(root, moving);
  useSeen(root, PICKED, moving, "-28%");
  useSquish();
  // Next keeps this page's state when the visitor goes elsewhere: coming back should not land on an open menu.
  useLayoutEffect(() => () => setMenuOpen(false), []);

  return (
    <div ref={root} className={css.root} data-moving={moving ? "yes" : "no"} suppressHydrationWarning data-menu={menuOpen ? "open" : "shut"}>
      <Menu open={menuOpen} onOpenChange={setMenuOpen} />
      <main inert={menuOpen}>
        <div className={css.screen} data-part="screen" data-threads="all" aria-hidden />

        <Opening moving={moving} />
        <Hero moving={moving} />
        <Break />
        <section id="work" className={css.work} data-threads="#ff86bb" aria-label="Our work">
          <h2 className={`${css.workIntro} ${css.room}`} data-two="">
            <Marked text={work.intro} />
          </h2>
          <p className={`${css.workText} ${css.room}`} data-short="">
            {work.text}
          </p>
          <div className={`${css.sheet} ${css.projects}`}>
            <Notes notes={notes.work} moving={moving} />
            {work.projects.map((project) => (
              <Project key={project.id} project={project} moving={moving && !play} onPlay={setPlay} />
            ))}
          </div>
          <Films moving={moving && !play} onPlay={setPlay} />
          <div className={css.bars}>
            <Bar link={work.all} />
          </div>
        </section>

        <Break other />
        <Memory moving={moving} />

        {/* Here the paper is off the wall altogether: only round what Content Factory tries out */}
        <div className={`${css.black} ${css.bare}`} data-threads="#ffcf24">
          <Torn />
          <Experiments moving={moving && !play} />
          <Torn up />
        </div>
        <About />
        <Ending moving={moving} />
        <Closing over />
      </main>
      <Threads tone="#ff5a00" moving={moving} />
      <Arrow />
      {play && <Player play={play} onClose={() => setPlay(undefined)} />}
    </div>
  );
}
