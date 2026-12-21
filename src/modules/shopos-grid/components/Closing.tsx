import { content } from "../content";
import { FootFilm } from "./FootFilm";
import { Orb } from "./Orb";

/**
 * The foot. It waits under the page and is uncovered as the last sheet scrolls away: our film of a
 * wing filling the screen, five ways on set large down the left, our orb in place of a name, and
 * one quiet row along the bottom.
 */
export function Closing() {
  const t = content.closing;
  return (
    <footer className="sgf">
      <FootFilm />
      <nav className="sgf-links" aria-label="ShopOS">
        {t.links.map((l) => (
          <a key={l.label} href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">
            <span>{l.label}</span>
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M5 19L19 5M8 5h11v11" />
            </svg>
          </a>
        ))}
      </nav>
      <Orb className="sgf-orb" label="ShopOS" />
      <p className="sgf-end">
        <span>{t.end}</span>
        <span className="sgf-social">
          {t.social.map((l) => (
            <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer">
              {l.label}
            </a>
          ))}
        </span>
      </p>
    </footer>
  );
}
