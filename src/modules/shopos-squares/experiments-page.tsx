"use client";

// First: what this page has of its own goes over it
import css from "./squares.module.css";
import { IMG } from "./content";
import { Dots } from "./experiments-dots";
import { Dresser } from "./experiments-dresser";
import { films, open, opening, tell } from "./experiments-list";
import { Lives } from "./experiments-lives";
import own from "./experiments-page.module.css";
import { Asks } from "./experiments-parts";
import { Volume } from "./experiments-volume";
import { Words } from "./experiments-words";
import { Marked } from "./marked";
import { Large, Links } from "./part";
import { Piece, placed } from "./piece";
import { Shell } from "./shell";
import { Break, Tapes, Torn } from "./torn";

/** Things to look at that no brand ordered: the brands do not exist. */
const Films = ({ moving }: { moving: boolean }) => (
  <>
    <div className={`${css.sheet} ${own.filmsAsk}`}>
      <Asks ask={films.ask} />
    </div>
    <div className={`${css.sheet} ${own.films}`}>
      {films.pieces.map((piece) => (
        <Piece key={piece.src} piece={piece} moving={moving} />
      ))}
      {films.names.map(({ name, what, ...at }) => (
        <p key={what} className={`${css.spot} ${css.room} ${own.caption}`} style={placed(at)}>
          <b>{name}</b> {what}
        </p>
      ))}
    </div>
  </>
);

const Print = ({ src, alt, ground }: { src: string; alt: string; ground: string }) => (
  <span className={own.print} style={{ background: ground }} data-squish="">
    {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
    <img src={src} alt={alt} loading="lazy" decoding="async" />
  </span>
);

/** What Content Factory is trying out: every one a question, with something to see or to do. */
export const ExperimentsPage = () => (
  <Shell choice={[]} tone="#ffcf24">
    {({ moving }) => (
      <>
        <section className={css.inner}>
          <header className={css.top}>
            <div className={`${css.sheet} ${css.says} ${own.opening}`}>
              <h1 className={`${css.room} ${css.heading}`}>
                <span>
                  <Marked text={opening.title} tone="blue" />
                </span>
              </h1>
              <Large text={opening.text} />
            </div>
          </header>
          <Dots moving={moving} />
        </section>

        <div className={`${css.black} ${css.bare} ${own.dark}`}>
          <Torn />
          <Films moving={moving} />
          <Lives moving={moving} />
          <Torn up />
        </div>

        <section className={css.inner}>
          <Volume />
          <Words moving={moving} />
        </section>

        <Break other />

        <section className={css.inner}>
          <Dresser moving={moving} />
          <div className={`${css.sheet} ${css.says} ${own.openSays}`}>
            <h2 className={`${css.room} ${css.heading}`}>
              <span>{open.title}</span>
            </h2>
            <Large text={open.text} />
          </div>
          <ul className={`${css.sheet} ${own.open}`}>
            {open.asks.map(({ text, print, alt, ground }) => (
              <li key={text}>
                <Print src={`${IMG}/tiles/${print}.webp`} alt={alt} ground={ground} />
                <h3 className={css.room}>
                  <span>{text}</span>
                </h3>
              </li>
            ))}
          </ul>
          <div className={own.tell}>
            <div>
              <Print {...tell.print} />
              <Tapes />
            </div>
            <h2 className={`${css.room} ${own.title}`}>
              <span>
                <Marked text={tell.title} tone="yellow" />
              </span>
            </h2>
            <Links links={[tell.link]} middle />
          </div>
        </section>
      </>
    )}
  </Shell>
);
