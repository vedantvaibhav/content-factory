"use client";

import { Fragment } from "react";

import { Marked } from "./marked";
import { Notes } from "./notes";
import type { Part as PartContent, Sheet } from "./pages";
import { Board, Large, Links, Part } from "./part";
import { Shell } from "./shell";
import css from "./squares.module.css";
import { Break } from "./torn";
import { sides, work } from "./content";

/** The parts of a page, in stretches: a new one where the paper is torn. */
const torn = (parts: Sheet["parts"]) =>
  parts.reduce<PartContent[][]>(
    (all, part) => {
      if (part.torn) all.push([part]);
      else all[all.length - 1].push(part);
      return all;
    },
    [[]],
  );

/** The threads down the edges, in the colour of the highlighter. */
const EDGE: Record<string, string> = { orange: "#ff5a00", pink: "#ff86bb", yellow: "#ffcf24", green: "#0fae62", blue: "#7cbcff" };

/** A page of its own, in the landing's language: About and every case study are one of these (pages.ts, cases.ts). */
export const InnerPage = ({ sheet: { title, text, tone, client, board, notes, links, parts, next } }: { sheet: Sheet }) => (
  <Shell choice={client ? sides[0].choice : undefined} tone={tone && EDGE[tone]}>
    {(page) => {
      const pictures = board && <Board board={board} {...page} />;
      const show = (part: PartContent) => <Part key={part.title} part={part} {...page} />;
      const stretches = torn(parts);
      return stretches.map((stretch, i) => (
        <Fragment key={stretch[0]?.title ?? "top"}>
          {i > 0 && <Break other={i % 2 === 0} />}
          <div className={css.inner}>
            {!i && (
              <header className={css.top} data-named={client ? "" : undefined}>
                {client && (
                  <>
                    <p className={css.spoken}>{client}</p>
                    {pictures}
                  </>
                )}
                <div className={`${css.sheet} ${css.says}`} data-noted={notes ? "" : undefined}>
                  <h1 className={`${css.room} ${css.heading}`}>
                    <span>
                      <Marked text={title} tone={tone} />
                    </span>
                  </h1>
                  <Large text={text} />
                  {notes && <Notes notes={notes} moving={page.moving} />}
                </div>
                {links && <Links links={links} />}
                {!client && pictures}
              </header>
            )}
            {stretch.map(show)}
            {next && i === stretches.length - 1 && (
              <div className={css.after}>
                <Links links={[next, work.all]} middle />
              </div>
            )}
          </div>
        </Fragment>
      ));
    }}
  </Shell>
);
