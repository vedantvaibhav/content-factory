"use client";

import { useRef, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";

// First: what this page has of its own goes over it
import css from "./squares.module.css";
import { allWork, type Count, type Kind, type Work } from "./all-work";
import { work as shared, type Play } from "./content";
import { Marked } from "./marked";
import { Notes } from "./notes";
import { Piece, placed } from "./piece";
import { Said } from "./project";
import { Shell } from "./shell";
import { Torn } from "./torn";
import own from "./work-page.module.css";

const { first, films, last } = allWork;
const EVERY = [...first, ...films.works, ...last];
/** Between two works that do not usually follow each other. */
const GAP = 2;

const Counted = ({ count: { big, text, colour, at, phone } }: { count: Count }) => (
  <p className={`${css.spot} ${css.shown} ${css.figure}`} style={{ ...placed({ at, phone }), background: colour }}>
    <b>{big}</b>
    <span>{text}</span>
  </p>
);

interface Page {
  moving: boolean;
  onPlay: (play: Play) => void;
}

/** One client's part of the wall. */
function Hung({ work, gap, shown, under, moving, onPlay }: { work: Work; gap: number; shown: boolean; under?: boolean } & Page) {
  const { id, title, high, tall, href, pieces, words, count, notes, across } = work;
  const Title = under ? "h3" : "h2";
  return (
    <article
      data-work={id}
      data-across={across ? "" : undefined}
      className={`${css.sheet} ${own.work}`}
      style={{ "--tall": high, "--narrow": tall, "--gap": gap } as CSSProperties}
      hidden={!shown}
    >
      <Title className={css.spoken}>{title}</Title>
      {pieces.map((piece) => (
        <Piece key={piece.src} piece={piece} href={href} read={piece.read ? shared.read : undefined} moving={moving} onPlay={onPlay} />
      ))}
      {count && <Counted count={count} />}
      {words.map((said) => (
        <Said key={said.text} words={said} as="h3" />
      ))}
      {notes && <Notes notes={notes} moving={moving} />}
    </article>
  );
}

/** All of the work on one wall. A word over it leaves only that kind: the others go, and what stays moves together. */
function Wall({ moving, onPlay }: Page) {
  const root = useRef<HTMLDivElement>(null);
  const turn = useRef(0);
  const [kind, setKind] = useState<Kind>();
  /** Already picked, while the works still go. */
  const [picked, setPicked] = useState<Kind>();
  const fits = (work: Work, of = kind) => !of || work.kinds.includes(of);
  const shown = EVERY.filter((work) => fits(work));
  const black = films.works.some((work) => fits(work));

  const pick = async (next?: Kind) => {
    if (next === picked) return;
    const mine = ++turn.current;
    setPicked(next);
    if (!moving) return setKind(next);
    const works = [...root.current!.querySelectorAll<HTMLElement>("[data-work]")];
    const there = works.filter((el) => !el.hidden);
    const going = there.filter((el) => !fits(EVERY.find(({ id }) => id === el.dataset.work)!, next));
    await Promise.all(going.map((el) => el.animate({ opacity: 0 }, { duration: 180, easing: "ease-out", fill: "forwards" }).finished.catch(() => {})));
    if (mine !== turn.current) return;
    const before = new Map(there.map((el) => [el, el.getBoundingClientRect().top]));
    flushSync(() => setKind(next));
    for (const el of works) {
      for (const old of el.getAnimations()) old.cancel();
      if (el.hidden) continue;
      const by = going.includes(el) || !before.has(el) ? NaN : before.get(el)! - el.getBoundingClientRect().top;
      // From too far away it would race past
      if (Math.abs(by) < window.innerHeight * 1.5) {
        if (by) el.animate({ translate: [`0 ${by}px`, "0 0"] }, { duration: 620, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
      } else el.animate({ opacity: [0, 1], translate: ["0 40px", "0 0"] }, { duration: 520, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
    }
  };

  const hang = (work: Work, under?: boolean) => {
    const i = EVERY.indexOf(work);
    const usual = !i || shown[shown.indexOf(work) - 1] === EVERY[i - 1];
    /** The first of its stretch, which has its own room over it. */
    const leads = shown[0] === work || [films.works, last].some((works) => work === works.find((one) => fits(one)) && black);
    return <Hung key={work.id} work={work} under={under} shown={fits(work)} gap={leads ? (under ? 1 : 0) : usual ? (work.gap ?? GAP) : GAP} moving={moving} onPlay={onPlay} />;
  };

  return (
    <div ref={root}>
      <header className={`${css.sheet} ${own.opening}`}>
        <h1 className={css.room}>
          {allWork.title.map((line) => (
            <span key={line}>
              <Marked text={line} />{" "}
            </span>
          ))}
        </h1>
        <p className={css.room}>{allWork.text}</p>
        <div className={`${css.room} ${own.kinds}`} role="group" aria-label="Which work to show">
          {[undefined, ...allWork.kinds].map((one) => (
            <button key={one ?? "all"} type="button" aria-pressed={one === picked} onClick={() => void pick(one)}>
              {one ?? allWork.all}
            </button>
          ))}
        </div>
        <span className={css.spoken} role="status">
          {kind && `${kind}: ${shown.length} of ${EVERY.length}`}
        </span>
        <div hidden={fits(first[0])}>
          <Notes notes={allWork.notes} moving={moving} />
        </div>
      </header>

      <div className={own.wall}>{first.map((work) => hang(work))}</div>
      {/* Films, where the paper is off the wall */}
      <section className={`${css.black} ${css.bare} ${own.films}`} aria-label={films.title} hidden={!black}>
        <Torn />
        <h2 className={`${css.workIntro} ${css.room}`}>{films.title}</h2>
        {films.works.map((work) => hang(work, true))}
        <Torn up />
      </section>
      <div className={own.wall} hidden={!last.some((work) => fits(work))}>{last.map((work) => hang(work))}</div>
    </div>
  );
}

export const WorkPage = () => <Shell tone="#ff86bb">{(page) => <Wall {...page} />}</Shell>;
