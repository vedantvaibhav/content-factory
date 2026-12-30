"use client";

import Link from "next/link";
import type { CSSProperties } from "react";

// First: what this page has of its own goes over it
import css from "./squares.module.css";
import { work as allWork, IMG, os } from "./content";
import { everyCompany, type Company, type Found } from "./company-pages";
import own from "./company-page.module.css";
import { Marked, type Tone } from "./marked";
import { Notes } from "./notes";
import { Onward } from "./onward";
import { Links } from "./part";
import { Piece, placed } from "./piece";
import { Shell } from "./shell";
import { Break, Torn } from "./torn";

const tall = (high: number, phone: number) => ({ "--tall": high, "--narrow": phone }) as CSSProperties;

/** Its logo, or its mark and its name, or only its name. */
const Logo = ({ company: { slug, title, logo, mark, large }, quiet }: { company: Company; quiet?: boolean }) => (
  <span className={own.logo} data-of={slug}>
    {(logo ?? mark) && (
      // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed
      <img src={large ?? logo ?? mark} alt={logo && !quiet ? title : ""} />
    )}
    {!logo && <b>{title}</b>}
    {logo && quiet && <span className={css.spoken}>{title}</span>}
  </span>
);

const Heading = ({ title, text, tone }: { title: string; text?: string; tone?: Tone }) => (
  <>
    <h2 className={`${css.room} ${own.heading}`}>
      <Marked text={title} tone={tone} />
    </h2>
    {text && <p className={`${css.room} ${own.under}`}>{text}</p>}
  </>
);

/** A flat block in a company's colour. */
const Block = ({ company, text }: { company: Company; text: string }) => (
  <div className={own.block} style={{ background: company.colour }}>
    <Logo company={company} quiet />
    <span>{text}</span>
  </div>
);

/** All about one of the companies: who it is, what it does, what it made, and what it does with the others. */
export const CompanyPage = ({ page: { company, title, text, tone, opening, does, work, effect, others } }: { page: Found }) => (
  <Shell tone={company.colour}>
    {({ moving, onPlay }) => (
      <div className={own.company}>
        <header className={`${css.sheet} ${own.stretch}`} style={tall(opening.high, opening.tall)} data-middle={opening.middle ? "" : undefined}>
          <div className={`${css.spot} ${css.room} ${own.mast}`} style={placed(opening.logo)}>
            <Logo company={company} />
          </div>
          <h1 className={`${css.spot} ${css.room} ${own.title}`} style={placed(opening.title)}>
            {title}
          </h1>
          <p className={`${css.spot} ${css.room} ${own.lead}`} style={placed(opening.text)}>
            <Marked text={text} tone={tone} />
          </p>
          {opening.pieces.map((piece) => (
            <Piece key={piece.src} piece={piece} moving={moving} />
          ))}
          {opening.notes && <Notes notes={opening.notes} moving={moving} />}
        </header>

        <Break />
        <section className={own.part}>
          <Heading {...does} />
          <div className={`${css.sheet} ${own.stretch}`} style={tall(does.high, does.tall)}>
            {does.services.map((service) => (
              <article key={service.title}>
                {service.pieces.map((piece) => (
                  <Piece key={piece.src} piece={piece} moving={moving} />
                ))}
                <div className={`${css.spot} ${css.room} ${own.service}`} style={placed(service.words)}>
                  <h3>{service.title}</h3>
                  <p>
                    <Marked text={service.text} tone="green" />
                  </p>
                </div>
                {service.notes && <Notes notes={service.notes} moving={moving} />}
              </article>
            ))}
          </div>
        </section>

        {work && (
          <>
            <Break other />
            <section className={own.part}>
              <Heading {...work} />
              <div className={`${css.sheet} ${own.stretch}`} style={tall(work.high, work.tall)}>
                {work.pieces.map(({ href, ...piece }) => (
                  <Piece key={piece.src} piece={piece} href={href} read={piece.read ? allWork.read : undefined} moving={moving} onPlay={onPlay} />
                ))}
                {work.figures?.map(({ big, text: counted, colour, at, phone }) => (
                  <p key={big} className={`${css.spot} ${css.shown} ${css.figure}`} style={{ ...placed({ at, phone }), background: colour }}>
                    <b>{big}</b>
                    <span>{counted}</span>
                  </p>
                ))}
                {work.words?.map(({ text: words, tone: its, ...where }) => (
                  <p key={words} className={`${css.spot} ${css.room} ${own.lead}`} style={placed(where)}>
                    <Marked text={words} tone={its} />
                  </p>
                ))}
                {work.notes && <Notes notes={work.notes} moving={moving} />}
              </div>
            </section>
          </>
        )}

        <div className={`${css.black} ${css.bare} ${own.effect}`}>
          <Torn />
          <Heading title="The *acceleration effect.*" tone={effect.tone} />
          <div className={`${css.sheet} ${own.blocks}`}>
            <svg className={own.thread} viewBox="0 0 16 6" aria-hidden>
              <path d="M4 1.6C5.2 1.2 4.8 3 6 2.9M10 3.6C11.2 3.9 10.8 2 12 2.1" />
            </svg>
            <Link className={`${own.block} ${own.lab}`} href={os}>
              <b>The OS</b>
              {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
              <img src={`${IMG}/tiles/${effect.print}.webp`} alt="" loading="lazy" decoding="async" />
              <span>
                {effect.lab}
                <Onward />
              </span>
            </Link>
            {others.map((other) => (
              <Block key={other.slug} {...other} />
            ))}
          </div>
          <Torn up />
        </div>

        <div className={own.next}>
          <Links links={[everyCompany]} middle />
        </div>
      </div>
    )}
  </Shell>
);
