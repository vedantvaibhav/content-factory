'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

import content from '../content/glass-home.json';
import { RollText } from './RollText';

/**
 * The nav, from the white sheet on (the room has none): one floating pill of
 * clear frosted glass, centred, with the official ShopOS wordmark (its
 * gradient only on the beam), the links and the ask. Over the black contact
 * it turns to dark glass with the white wordmark; on a page that's black
 * throughout (`night`), it is dark glass from the start.
 */
export function Nav({ shown, night: alwaysNight = false }: { shown: boolean; night?: boolean }) {
  const [overContact, setOverContact] = useState(false);
  const night = alwaysNight || overContact;

  useEffect(() => {
    const contact = document.getElementById('contact');
    if (!contact) return;
    // The contact is under the nav once its top is in the top 90 px or so.
    const io = new IntersectionObserver(([entry]) => setOverContact(entry.isIntersecting), {
      rootMargin: '0px 0px -88% 0px',
    });
    io.observe(contact);
    return () => io.disconnect();
  }, []);

  return (
    <header className="gh-navbar" data-shown={shown} data-night={night} inert={!shown}>
      <Link href={content.home} className="gh-navbar-logo" aria-label={content.wordmarkAlt}>
        {/* eslint-disable-next-line @next/next/no-img-element -- the brand SVG as drawn */}
        <img
          className="gh-navbar-ink"
          src="/images/glass-home/brand/shopos-wordmark-ink.svg"
          alt=""
          width={1116}
          height={261}
        />
        {/* eslint-disable-next-line @next/next/no-img-element -- the brand SVG as drawn */}
        <img
          className="gh-navbar-white"
          src="/images/glass-home/brand/shopos-wordmark-white.svg"
          alt=""
          width={1116}
          height={261}
        />
      </Link>
      <nav className="gh-navbar-links" aria-label="Prototype">
        {content.nav.map((item) => (
          <Link key={item.href} href={item.href}>
            <RollText text={item.label} />
          </Link>
        ))}
      </nav>
      <Link href={content.cta.href} className="gh-navbar-cta">
        <RollText text={content.cta.label} />
        <span className="gh-cta-arrow" aria-hidden="true">→</span>
      </Link>
    </header>
  );
}
