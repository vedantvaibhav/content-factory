"use client";

import { useRef, type CSSProperties } from "react";

// First: what this page has of its own goes over it
import css from "./squares.module.css";
import { behind, build, enquiry, identity, together, type Drawing } from "./agencies-sections";
import { Bar } from "./bar";
import { IMG, opening, sides, type Picture, type Place, type Studio } from "./content";
import { Film } from "./film";
import own from "./for-agencies.module.css";
import { Marked } from "./marked";
import { Notes } from "./notes";
import { Links, Part } from "./part";
import { placed } from "./piece";
import { Shell } from "./shell";
import { Sides } from "./sides";
import { Break, Tapes, Torn } from "./torn";
import { useSeen } from "./use-seen";

const Img = ({ picture: { src, alt, focus } }: { picture: Picture }) => (
  // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed
  <img src={src} alt={alt} style={{ objectPosition: focus }} loading="lazy" decoding="async" />
);
/** Its logo; its mark and its name; or, as long as it has neither, its name. */
const Name = ({ of: { title, logo, mark } }: { of: Studio }) => (
  <span className={own.name}>
    {(logo ?? mark) && <Img picture={{ src: (logo ?? mark)!, alt: logo ? title : "" }} />}
    {!logo && title}
  </span>
);
const Lab = () => <Img picture={opening.logo} />;
/** A board of whole squares, `high` of them, and on a phone `tall`. */
const tall = (high: number, tall: number) => ({ "--high": high, "--tall": tall }) as CSSProperties;
/** In pencil, drawn for this page: written once it is in view, as the notes are. */
const Drawings = ({ drawings }: { drawings: readonly Drawing[] }) =>
  drawings.map(({ name, at, phone }) => (
    <span key={`${name} ${at ?? phone}`} className={`${css.spot} ${css.jot} ${own.drawing}`} style={placed({ at: at ?? [0, 0, 0, 0], phone })} data-narrow={at ? undefined : ""} data-wide={phone ? undefined : ""} data-seen="" aria-hidden>
      <span className={css.drawn}>
        <Img picture={{ src: `${IMG}/agencies/${name}.webp`, alt: "" }} />
      </span>
    </span>
  ));

export function ForAgencies() {
  const { choice } = sides.find(({ id }) => id === "agencies")!;
  return <Shell choice={choice} tone="#7cbcff">{({ moving }) => <Sections moving={moving} />}</Shell>;
}

function Sections({ moving }: { moving: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  useSeen(root, "[data-seen]", moving);
  return (
    <div ref={root} className={own.agencies} data-moving={moving ? "yes" : "no"}>
      <Behind />
      <Break />
      <Together moving={moving} />
      <Identity />
      <Enquiry />
      <Build />
    </div>
  );
}

/** The question, and the picture of it: the agency's sheet on that of the lab, and the specialists tied to it. */
function Behind() {
  const { title, text, tone } = sides.find(({ id }) => id === "agencies")!;
  const { agency, lab, specialists, ties, links } = behind;
  return (
    <section>
      <div className={own.switch}>
        <Sides at="agencies" />
      </div>
      <h1 className={`${css.room} ${own.title}`}>{title}</h1>
      <p className={`${css.workText} ${css.room}`}>
        <Marked text={text} tone={tone} />
      </p>
      <Links links={links} middle />
      <div className={`${css.sheet} ${own.board}`} style={tall(14, 21)}>
        <div className={`${css.spot} ${css.shown} ${own.lab}`} style={placed({ at: [4, 1, 8, 8], phone: [0, 0, 8, 8] })}>
          <p>
            <Lab />
            {lab}
          </p>
        </div>
        <div className={`${css.spot} ${css.shown} ${own.agency}`} style={placed({ at: [5, 2, 6, 5], phone: [1, 1, 6, 5] })}>
          <h2>{agency.title}</h2>
          <p>{agency.text}</p>
          <Img picture={agency.picture} />
          <Tapes />
        </div>
        <Drawings drawings={ties} />
        {specialists.map(({ company, text, ...spot }, i) => (
          <div key={company.id} className={`${css.spot} ${css.shown} ${own.specialist}`} style={{ ...placed(spot), "--nth": i } as CSSProperties} data-seen="">
            <Name of={company} />
            <p>{text}</p>
            {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
            <img className={own.tape} src={`${IMG}/wall/strip-${(i % 3) + 1}.webp`} alt="" loading="lazy" decoding="async" />
          </div>
        ))}
      </div>
    </section>
  );
}

/** What a picture shows, in a room under it or beside it. */
const Told = ({ title, text, at, phone }: { title: string; text: string; at: Place; phone: Place }) => (
  <div className={`${css.spot} ${css.room} ${own.told}`} style={placed({ at, phone })}>
    <h3>{title}</h3>
    <p>{text}</p>
  </div>
);

function Together({ moving }: { moving: boolean }) {
  const { title, text, tone, formats, brief, workflow, connect, notes } = together;
  const { you, rows } = brief.sheet;
  return (
    <section>
      <Part part={{ title, text, tone }} moving={moving} />
      <div className={`${css.sheet} ${own.board}`} style={tall(15, 30)}>
        <div className={`${css.spot} ${css.shown}`} style={placed({ at: [1, 0, 7, 4], phone: [0, 0, 8, 5] })}>
          <Film picture={formats.film} playing={moving} className={css.media} />
        </div>
        <Told {...formats} at={[1, 4, 7, 2]} phone={[0, 5, 8, 2]} />
        <div className={`${css.spot} ${css.shown} ${own.brief}`} style={placed({ at: [9, 1, 6, 6], phone: [0, 8, 8, 6] })}>
          <h4>{brief.sheet.title}</h4>
          <ul>
            {rows.map(([part, id]) => {
              const company = behind.specialists.find(({ company }) => company.id === id)?.company;
              return (
                <li key={part} data-seen={company ? "" : undefined} className={company && own.theirs}>
                  {part}
                  {company ? <Name of={company} /> : <b>{you}</b>}
                </li>
              );
            })}
          </ul>
        </div>
        <Told {...brief} at={[9, 7, 6, 2]} phone={[0, 14, 8, 2]} />
        <Notes notes={notes} moving={moving} />
        <Told {...workflow} at={[1, 11, 7, 2]} phone={[0, 21, 8, 2]} />
        <Told {...connect} at={[9, 13, 6, 2]} phone={[0, 28, 8, 2]} />
      </div>
    </section>
  );
}

/** One sheet, torn down the middle, and taped across. On a phone it is torn from side to side. */
function Identity() {
  const { title, text, tone, yours, ours } = identity;
  return (
    <section>
      <div className={own.over}>
        <h2 className={`${css.room} ${own.title}`}>
          {title}
        </h2>
        <p className={`${css.workText} ${css.room}`}>
          <Marked text={text} tone={tone} />
        </p>
      </div>
      <div className={`${css.sheet} ${own.board}`} style={tall(7, 14)}>
        {[yours, ours].map(({ title, list }, i) => (
          <div key={title} className={`${css.spot} ${own.half}`} style={placed({ at: i ? [8, 1, 7, 6] : [1, 0, 7, 6], phone: [0, i * 7, 8, 7] })} data-ours={i ? "" : undefined}>
            <span className={own.tear} aria-hidden />
            <h3>{title}</h3>
            <ul>
              {list.map((one) => (
                <li key={one}>{one}</li>
              ))}
            </ul>
          </div>
        ))}
        {[2, 1].map((nth) => (
          // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed
          <img key={nth} className={own.join} src={`${IMG}/wall/strip-${nth}.webp`} alt="" loading="lazy" decoding="async" />
        ))}
      </div>
    </section>
  );
}

function Enquiry() {
  const { title, text, tone, photo, link } = enquiry;
  return (
    <section id="enquiry" className={own.enquiry}>
      <div className={`${css.sheet} ${own.board}`} style={tall(7, 14)}>
        <div className={`${css.spot} ${css.shown}`} style={placed({ at: [1, 0, 8, 6], phone: [0, 0, 8, 6] })}>
          <div className={css.picture} data-squish="">
            <Img picture={photo} />
          </div>
          <Tapes />
        </div>
        <div className={`${css.spot} ${own.ask}`} style={placed({ at: [10, 1, 6, 5], phone: [0, 7, 8, 7] })}>
          <h2 className={css.room}>{title}</h2>
          <p className={css.room}>
            <Marked text={text} tone={tone} />
          </p>
          <Bar link={link} />
        </div>
      </div>
    </section>
  );
}

/** For founders: on black what we ask, then on the wall how it works, and what it could become. */
function Build() {
  const { id, title, tone, text, link, fish, tanks, keep, lab, wires, street, next, sum } = build;
  return (
    <div id={id}>
      <section className={`${css.black} ${css.bare} ${own.founders}`}>
        <Torn />
        <h2 className={`${css.room} ${own.title}`}>
          <Marked text={title} tone={tone} />
        </h2>
        <p className={`${css.workText} ${css.room}`}>{text}</p>
        <Links links={[link]} middle />
        <div className={`${css.sheet} ${own.board}`} style={tall(5, 5)}>
          {tanks.map(({ ground, at, phone }, i) => (
            <div key={ground} className={`${css.spot} ${css.shown} ${own.tank}`} style={{ ...placed({ at, phone }), background: ground, "--nth": i } as CSSProperties} data-wide={phone ? undefined : ""} data-seen="">
              <Img picture={{ src: fish.src, alt: i ? "" : fish.alt }} />
            </div>
          ))}
        </div>
        <Torn up />
      </section>

      <section>
        <div className={own.over}>
          <h2 className={`${css.room} ${own.title}`}>
            <Marked text={keep.title} tone={keep.tone} />
          </h2>
          <p className={`${css.workText} ${css.room}`}>{keep.text}</p>
        </div>
        <div className={`${css.sheet} ${own.board}`} style={tall(9, 15)}>
          <Drawings drawings={wires} />
          <div className={`${css.spot} ${css.shown} ${own.brain}`} style={{ ...placed(lab), background: lab.ground }}>
            <Img picture={lab} />
          </div>
          {street.map(({ drawn, company, sign: [x, y, w, h], at, phone }) => (
            <div key={drawn} className={`${css.spot} ${own.shop}`} style={placed({ at, phone })}>
              <span className={css.drawn} aria-hidden>
                <Img picture={{ src: `${IMG}/agencies/${drawn}.webp`, alt: "" }} />
              </span>
              <span className={own.sign} style={{ "--x": x, "--y": y, "--w": w, "--h": h } as CSSProperties}>
                {company ? <Name of={company} /> : <b>{next}</b>}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className={own.sum}>
        <div className={`${css.sheet} ${own.board}`} style={tall(5, 14)}>
          <h3 className={`${css.spot} ${css.room}`} style={placed({ at: [0, 0, 11, 1], phone: [0, 0, 8, 1] })}>
            {sum.you}
          </h3>
          {sum.parts.map(({ name, picture }, i) => (
            <div key={name} className={`${css.spot} ${own.part}`} style={placed({ at: [i * 3, 1, 2, 3], phone: [(i % 2) * 5, 1 + (i > 1 ? 4 : 0), 3, 4] })}>
              <span style={{ background: picture.ground }}>
                <Img picture={picture} />
              </span>
              {name}
              <i aria-hidden>+</i>
            </div>
          ))}
          <h3 className={`${css.spot} ${css.room}`} style={placed({ at: [12, 0, 4, 1], phone: [0, 9, 8, 1] })}>
            {sum.we}
          </h3>
          <div className={`${css.spot} ${css.shown} ${own.lab}`} style={placed({ at: [12, 1, 4, 3], phone: [0, 10, 8, 3] })}>
            <p>
              <Lab />
              {sum.lab}
            </p>
          </div>
        </div>
        <h2 className={`${css.room} ${own.title}`}>
          {sum.title}
        </h2>
        <Links links={[link]} middle />
      </section>
    </div>
  );
}
