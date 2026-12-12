'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';

import content from '../content/glass-home.json';
import { CopyMail, FootMark, Socials } from './ContactBits';
import { RollText } from './RollText';

const { title: TITLE, cta: CTA, about: ABOUT, links: LINKS } = content.contact;

/**
 * The end of the page, laid out as Content Factory's and Herd Unherd's
 * footers are, on a black sheet that rises over the white: the ask and what
 * ShopOS is on the left with the address (copied with a click), the way to
 * get in touch and the socials; the pages on the right in large type; and
 * under it all the ShopOS wordmark full width.
 */
export function Contact() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.dataset.in = 'true';
          io.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section id="contact" ref={ref} className="gh-contact" aria-labelledby="gh-contact-title">
      <div className="gh-foot-top">
        <div className="gh-foot-main">
          <h2 id="gh-contact-title" className="gh-h gh-contact-title gh-silver gh-foot-rise">
            {TITLE}
          </h2>
          <p className="gh-foot-about gh-foot-rise">{ABOUT}</p>
          <CopyMail className="gh-foot-rise" />
          <div className="gh-foot-actions gh-foot-rise">
            <Link className="gh-contact-cta" href={CTA.href}>
              <RollText text={CTA.label} />
              <span className="gh-cta-arrow" aria-hidden="true">
                →
              </span>
            </Link>
            <Socials />
          </div>
        </div>

        <nav className="gh-foot-links" aria-label="Footer">
          <ul>
            {LINKS.map((l) => (
              <li key={l.label} className="gh-foot-rise">
                <Link href={l.href}>
                  <RollText text={l.label} />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <FootMark />
    </section>
  );
}
