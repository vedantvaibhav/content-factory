import Link from 'next/link';

import content from '../content/glass-home.json';

/**
 * The nav, from the white sheet on (the room has none): one floating pill of
 * clear frosted glass, centred, with the official ShopOS wordmark (its
 * gradient only on the beam), the links and the ask.
 */
export function Nav({ shown }: { shown: boolean }) {
  return (
    <header className="gh-navbar" data-shown={shown} inert={!shown}>
      <Link href="/" className="gh-navbar-logo" aria-label={content.wordmarkAlt}>
        {/* eslint-disable-next-line @next/next/no-img-element -- the brand SVG as drawn */}
        <img src="/images/glass-home/brand/shopos-wordmark-ink.svg" alt="" width={1116} height={261} />
      </Link>
      <nav className="gh-navbar-links" aria-label="Prototype">
        {content.nav.map((item) => (
          <a key={item.href} href={item.href}>
            {item.label}
          </a>
        ))}
      </nav>
      <Link href={content.cta.href} className="gh-navbar-cta">
        {content.cta.label}
        <span aria-hidden="true">→</span>
      </Link>
    </header>
  );
}
