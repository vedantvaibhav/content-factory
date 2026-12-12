'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

import content from '../content/glass-home.json';
import { RollText } from './RollText';

const { mail: ADDRESS, socials: SOCIALS, legal: LEGAL } = content.contact;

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

/** The address, and a button that copies it (a mail link where the clipboard is shut). */
export function CopyMail({ className = '' }: { className?: string }) {
  const [copied, setCopied] = useState(false);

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
    <div className={`gh-contact-mail ${className}`}>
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
  );
}

export function Socials() {
  return (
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
  );
}

/**
 * The end of a black page: a dotted rule over the small print, then the
 * ShopOS wordmark whole, full width on the bottom edge, a tone off the black.
 * A light sweeps across it once as it comes up, then follows the cursor over
 * it, the way light runs over the glass mark at the top of the page.
 */
export function FootMark() {
  const big = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = big.current;
    if (!el || !window.matchMedia('(hover: hover)').matches) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--gh-mx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
      el.style.setProperty('--gh-my', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
      el.dataset.lit = 'true';
    };
    const leave = () => delete el.dataset.lit;
    // The page's foot as a whole, so the light is already near when the cursor comes onto the letters.
    const foot = el.parentElement ?? el;
    foot.addEventListener('pointermove', move);
    foot.addEventListener('pointerleave', leave);
    return () => {
      foot.removeEventListener('pointermove', move);
      foot.removeEventListener('pointerleave', leave);
    };
  }, []);

  return (
    <>
      <div className="gh-foot-base gh-mono">
        <span>{LEGAL}</span>
      </div>
      <div ref={big} className="gh-foot-big" role="img" aria-label="ShopOS" />
    </>
  );
}
