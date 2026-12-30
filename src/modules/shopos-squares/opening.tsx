import { Fragment, type CSSProperties } from "react";

import { Bar } from "./bar";
import { companies, opening, prints } from "./content";
import { Marked } from "./marked";
import { NotePicture } from "./notes";
import css from "./squares.module.css";
import { Tiles, type Spot } from "./tiles";

/** Counted from the middle of the screen, round the name. */
const SPOTS: readonly Spot[] = [
  { at: [[-8, -5], [-6, -4], [-10, -4]] },
  { at: [[-1, -5], [-4, -5], [2, -5]] },
  { at: [[5, -4], [7, -5]], phone: [[1, -6], [0, -6]] },
  { at: [[-9, -1], [-9, 0]], phone: [[-4, -4], [-3, -4]], beside: "right" },
  { at: [[7, -1], [7, -2]], beside: "left" },
  { at: [[0, 3], [1, 3]] },
];

/** All that have a logo by now. */
const named = companies.filter(({ logo, mark }) => logo || mark);

/** Small and in pencil, in squares no picture ever lies on: [x, y, how large], counted as the pictures are */
const SCRIBBLES: readonly { name: string; at: readonly [number, number, number]; phone?: readonly [number, number, number] }[] = [
  { name: "circles", at: [-3.9, -3, 1.65], phone: [-3.3, -6.2, 1.8] },
];

/**
 * What the page opens on: coloured squares burst out of the middle, one inside the other, until the last is black. On
 * it a square of paper shows the name, waits a second, and opens until the whole screen is paper, with a line in
 * the corner and pictures landing round the name. All of that is
 * CSS, so it starts before any script has run. By then it is the page's own paper: it scrolls on from there (use-story.ts).
 */
export function Opening({ moving }: { moving: boolean }) {
  return (
    <section className={css.opening} data-part="opening">
      <div className={css.burst} data-part="burst">
        {opening.arrive.map((colour, i) => (
          <i key={colour} className={css.arriving} style={{ background: colour, "--nth": i } as CSSProperties} aria-hidden />
        ))}
        <i className={css.arriving} style={{ background: "#000", "--nth": opening.arrive.length } as CSSProperties} aria-hidden />
        <div className={css.scene} data-part="scene">
          <Tiles spots={SPOTS} {...prints.opening} companies={named} moving={moving} />
          <div className={css.tiles} aria-hidden>
            {SCRIBBLES.map(({ name, at, phone = at }, i) => (
              <span
                key={name}
                className={css.scribble}
                style={{ "--x": at[0], "--y": at[1], "--size": at[2], "--px": phone[0], "--py": phone[1], "--psize": phone[2], "--n": i } as CSSProperties}
              >
                <NotePicture name={name} />
              </span>
            ))}
          </div>
          <p className={`${css.name} ${css.room}`}>
            {/* eslint-disable @next/next/no-img-element -- already sized and compressed */}
            <img src={opening.logo.src} width={opening.logo.width} height={opening.logo.height} alt={opening.logo.alt} fetchPriority="high" />
            <span className={css.lab}>
              {opening.lab.map((line, i) => (
                <span key={line[0].word}>
                  {line.map(({ word, paper, turn, light }, j) => (
                    <Fragment key={word}>
                      <span className={css.cut} style={{ "--turn": `${turn}deg`, "--n": 3 * i + j, "--paper-colour": paper } as CSSProperties} data-light={light ? "" : undefined}>
                        <span>{word}</span>
                      </span>{" "}
                    </Fragment>
                  ))}
                </span>
              ))}
            </span>
            {/* eslint-enable @next/next/no-img-element */}
          </p>
          <div className={css.billboard}>
            {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
            <img src={opening.billboard.src} width={opening.billboard.width} height={opening.billboard.height} alt={opening.billboard.alt} />
          </div>
          <p className={`${css.aside} ${css.room}`}>
            <span>
              <Marked text={opening.text} />
            </span>
          </p>
          <div className={css.first}>
            {opening.links.map((link) => (
              <Bar key={link.href} link={link} wide={4} phone={4} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
