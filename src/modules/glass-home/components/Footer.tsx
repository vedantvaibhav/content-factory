import Link from 'next/link';

import content from '../content/glass-home.json';

const f = content.footer;

/**
 * The footer, on black: the close in two lines, the asks, the studios, where
 * to follow, then the ShopOS wordmark across the width and the small print.
 */
export function Footer() {
  return (
    <footer className="gh-footer">
      <h2 className="gh-h gh-footer-title">
        <span>{f.title[0]}</span>
        <span>{f.title[1]}</span>
      </h2>
      <div className="gh-footer-grid">
        <div>
          <p className="gh-mono gh-footer-label">{f.ask}</p>
          <ul className="gh-footer-asks">
            {f.links.map((l) => (
              <li key={l.label}>
                <Link href={l.href}>
                  {l.label} <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="gh-mono gh-footer-label">{f.studiosLabel}</p>
          <ul className="gh-footer-list">
            {content.cards.map((c) => (
              <li key={c.id}>
                {c.link ? (
                  <a href={c.link} target="_blank" rel="noopener noreferrer">
                    {c.studio}
                  </a>
                ) : (
                  <span>{c.studio}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="gh-mono gh-footer-label">{f.followLabel}</p>
          <ul className="gh-footer-list">
            {f.social.map((l) => (
              <li key={l.label}>
                <a href={l.href} target="_blank" rel="noopener noreferrer">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- the brand SVG as drawn */}
      <img
        className="gh-footer-wordmark"
        src="/images/glass-home/brand/shopos-wordmark-white.svg"
        alt={content.wordmarkAlt}
        width={1116}
        height={261}
      />
      <div className="gh-footer-legal gh-mono">
        <span>{f.copyright}</span>
        <span className="gh-footer-legal-links">
          {f.legal.map((l) => (
            <Link key={l.label} href={l.href}>
              {l.label}
            </Link>
          ))}
        </span>
      </div>
    </footer>
  );
}
