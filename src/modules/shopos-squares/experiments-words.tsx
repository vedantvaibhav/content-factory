"use client";

import { useState, type CSSProperties } from "react";

import { words } from "./experiments-list";
import own from "./experiments-page.module.css";
import { Asks, Push } from "./experiments-parts";
import { Notes } from "./notes";
import { placed } from "./piece";
import css from "./squares.module.css";

const ALL = words.line.split(" ");
const plain = (word: string) => word.replace(/[.,]/g, "");

/** How large the words can be on the poster, in hundredths of its width: until they fill what is free above the coat, or the longest fills a line. */
const fits = (left: readonly string[]) => {
  const letters = left.join(" ").length;
  const longest = Math.max(1, ...left.map((word) => word.length));
  return Math.min(21, 84 / (0.7 * longest), 0.84 * Math.sqrt((88 * 44) / (0.7 * Math.max(1, letters))));
};

/** A far too long line, to be cut down on the spot, and the poster it would make. */
export function Words({ moving }: { moving: boolean }) {
  const [cut, setCut] = useState<ReadonlySet<number>>(new Set());
  const left = ALL.filter((_, i) => !cut.has(i)).map(plain);
  const verdict = words.says.find(([most]) => left.length <= most)![1];
  const toggle = (i: number) => {
    const next = new Set(cut);
    if (!next.delete(i)) next.add(i);
    setCut(next);
  };
  return (
    <div className={`${css.sheet} ${own.words}`}>
      <Asks ask={words.ask} />
      <p className={`${css.spot} ${css.room} ${own.line}`} style={placed({ at: [0, 2, 9, 5], phone: [0, 3, 8, 6] })}>
        {ALL.map((word, i) => (
          <span key={i}>
            <button type="button" aria-pressed={cut.has(i)} aria-label={`Cut “${plain(word)}”`} onClick={() => toggle(i)}>
              {word}
            </button>{" "}
          </span>
        ))}
      </p>
      <p className={`${css.spot} ${css.room} ${own.count}`} style={placed({ at: [0, 7, 7, 1], phone: [0, 9, 8, 1] })} role="status">
        {verdict} That’s <b>{left.length}</b> {left.length === 1 ? "word." : "words."}
      </p>
      <div className={`${css.spot} ${own.pushes}`} style={placed({ at: [0, 8, 8, 1], phone: [0, 10, 8, 1] })}>
        <Push onClick={() => setCut(new Set(ALL.map((_, i) => i).filter((i) => !(words.ours as readonly number[]).includes(i))))}>{words.show}</Push>
        <Push disabled={!cut.size} onClick={() => setCut(new Set())}>
          {words.back}
        </Push>
      </div>
      <div className={`${css.spot} ${css.shown} ${own.poster}`} style={placed({ at: [10, 0, 6, 8], phone: [1, 12, 6, 8] })}>
        {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
        <img className={css.media} src={words.picture.src} alt={words.picture.alt} loading="lazy" decoding="async" />
        <p style={{ "--size": fits(left) } as CSSProperties}>{left.join(" ")}</p>
      </div>
      <Notes notes={words.notes} moving={moving} />
    </div>
  );
}
