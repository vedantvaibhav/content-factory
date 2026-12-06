'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

import content from '../content/glass-home.json';
import { RollText } from './RollText';

const ICONS: Record<string, ReactNode> = {
  linkedin: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="M8 10.5V17M8 7.2v.1M12 17v-6.5M12 13.5c0-1.8 1-3 2.5-3s2.5 1 2.5 3V17" />
    </>
  ),
  instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5.5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="0.4" />
    </>
  ),
  x: <path d="m4.5 4 15 16M19.5 4 4.5 20" />,
};

const { title: TITLE, mail: ADDRESS, demo: DEMO, socials: SOCIALS } = content.contact;

/**
 * The end of the page, after littleplains.com's, on a black sheet that rises
 * over the white: the ShopOS wordmark, plain and whole, one line asking what
 * you're building, the address to write to (copied with a click), the socials, and the demo.
 */
export function Contact() {
  const ref = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);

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

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(id);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(ADDRESS);
      setCopied(true);
    } catch {
      window.location.href = `mailto:${ADDRESS}`;
    }
  };

  return (
    <section id="contact" ref={ref} className="gh-contact" aria-labelledby="gh-contact-title">
      {/* eslint-disable-next-line @next/next/no-img-element -- the brand SVG as drawn */}
      <img
        className="gh-contact-mark"
        src="/images/glass-home/brand/shopos-wordmark-white.svg"
        alt="ShopOS"
        width={1116}
        height={261}
        decoding="async"
      />
      <h2 id="gh-contact-title" className="gh-h gh-contact-title">
        {TITLE}
      </h2>

      <div className="gh-contact-mail">
        <a href={`mailto:${ADDRESS}`}>
          <RollText text={ADDRESS} />
        </a>
        <button type="button" className="gh-copy" onClick={copy} aria-label={`Copy ${ADDRESS}`}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {copied ? (
              <path d="m5 12.5 4.5 4.5L19 7.5" />
            ) : (
              <>
                <rect x="8" y="8" width="12" height="12" rx="2.5" />
                <path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8" />
              </>
            )}
          </svg>
        </button>
        <span className="gh-copy-note gh-mono" role="status">
          {copied ? 'Copied' : ''}
        </span>
      </div>

      <ul className="gh-socials" aria-label="ShopOS elsewhere">
        {SOCIALS.map((s) => (
          <li key={s.id}>
            <a href={s.href} target="_blank" rel="noreferrer" aria-label={s.label}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                {ICONS[s.id]}
              </svg>
            </a>
          </li>
        ))}
      </ul>

      <a className="gh-contact-cta" href={DEMO.href} target="_blank" rel="noreferrer">
        <RollText text={DEMO.label} />
        <span className="gh-cta-arrow" aria-hidden="true">
          →
        </span>
      </a>
    </section>
  );
}
