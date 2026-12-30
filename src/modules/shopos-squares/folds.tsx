import { useRef, type CSSProperties } from "react";

import { effect, fresh, hero, notes, rollUp } from "./content";
import { Folders } from "./folders";
import { Lively } from "./letters";
import { Marked } from "./marked";
import { NotePicture, Notes } from "./notes";
import css from "./squares.module.css";
import { Thread } from "./thread";
import { useSeen } from "./use-seen";

/** The roll-up in one line, by hand, written a piece at a time as it comes into view. */
function RollUp({ moving }: { moving: boolean }) {
  const root = useRef<HTMLHeadingElement>(null);
  useSeen(root, ":scope > *", moving);
  return (
    <h2 ref={root} className={css.rollUp} aria-label={rollUp.says}>
      {rollUp.lines.map(({ name, wide }) => (
        <span key={name} className={css.scrawl} style={{ "--wide": wide } as CSSProperties}>
          <NotePicture name={name} />
        </span>
      ))}
    </h2>
  );
}

/** What we do, on a line of its own, more of it on the next, and under it the studios that do it, joined by the grid itself, with how the roll-up works between them. */
export function Hero({ moving }: { moving: boolean }) {
  return (
    <section className={css.hero} data-part="hero" data-scene="">
      <div className={css.sheet}>
        <h1 className={`${css.headline} ${css.room}`} aria-label={hero.lines.flat().join(" ")}>
          <Lively lines={hero.lines} at={0.02} moving={moving} />
        </h1>
        <p className={`${css.lead} ${css.room}`} data-pop="rise" data-at={0.08}>
          <Marked text={hero.text} tone="blue" />
        </p>
        <div className={css.shelf} data-pop="shelf" data-at={0.2}>
          <div className={css.fresh} data-pop="rise" data-at={0.42}>
            <h2>{fresh.title}</h2>
          </div>
          <RollUp moving={moving} />
          <div className={css.linked}>
            <Thread moving={moving} />
            <Folders moving={moving} />
            <Notes notes={notes.hero} moving={moving} />
          </div>
          <div className={css.effect}>
            <h2>{effect.title}</h2>
            <p>
              <Marked text={effect.text} tone="green" />
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
