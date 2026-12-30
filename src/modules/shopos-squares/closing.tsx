import Link from "next/link";

import { closing, contact, ending, menu, type Choice } from "./content";
import { Onward } from "./onward";
import css from "./squares.module.css";
import { Torn } from "./torn";

/** What every page ends on, on black: the question, a block for each of the two we write to, and the foot. `over`: it comes up over a photograph, and not under paper. Without any `choice` it is the foot alone. */
export const Closing = ({ choice = closing.choice, over, inert }: { choice?: readonly Choice[]; over?: boolean; inert?: boolean }) => (
  <footer className={`${css.black} ${css.last}`} data-over={over ? "" : undefined} data-short={choice.length ? undefined : ""} data-threads="#7cbcff" inert={inert}>
    <Torn up={over} black={over} />
    {choice.length > 0 && (
      <>
        <h2 className={css.room}>{closing.title}</h2>
        <div className={`${css.sheet} ${css.choices}`}>
          {choice.map(({ label, text, href, colour }) => (
            <Link key={href} className={css.choice} style={{ background: colour }} href={href}>
              <b>{label}</b>
              <span>
                {text}
                <Onward />
              </span>
            </Link>
          ))}
        </div>
      </>
    )}
    <div className={`${css.sheet} ${css.foot}`}>
      <p>
        {closing.says.map((line) => (
          <span key={line}>{line}</span>
        ))}
      </p>
      <nav aria-label="Foot of the page">
        {menu.links.slice(1).map(({ label, href }) => (
          <Link key={href} href={href}>
            {label}
          </Link>
        ))}
      </nav>
      <small>
        <span>{ending.copyright}</span>
        <a href={`mailto:${contact.mail}`}>{contact.mail}</a>
        {menu.social.map(({ label, href }) => (
          <a key={label} href={href} target="_blank" rel="noreferrer">
            {label}
          </a>
        ))}
      </small>
    </div>
  </footer>
);
