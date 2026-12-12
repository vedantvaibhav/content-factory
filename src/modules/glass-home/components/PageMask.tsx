'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';

import content from '../content/glass-home.json';
import '../glass-home.css';

/**
 * Changing pages, the way Herd Unherd does it (its transition-mask.tsx): ten
 * full-height black columns (four on a phone) rise from the bottom one after
 * another, the next page loads behind them, then they drop away. Only between
 * the ShopOS pages, and only on a change of page: a link to a place on the
 * same page scrolls as before, and the first load is the home's own loader.
 *
 * Herd Unherd's eases, a little quicker: 0.55 s a column, 35 ms apart, an
 * exponential ease out on the way up and in on the way down.
 */
const COLUMNS = 10;
const COLUMN_MS = 550;
const STAGGER_MS = 35;
const EASE_UP = 'cubic-bezier(0.16, 1, 0.3, 1)';
const EASE_DOWN = 'cubic-bezier(0.7, 0, 0.84, 0)';
/** Shortest time the screen stays black between pages, so the next has settled before it shows. */
const HOLD_MS = 300;
const DOWN = 'scale(1.05, 0)';
const UP = 'scale(1.05, 1)';

export function PageMask() {
  const router = useRouter();
  const pathname = usePathname();
  const host = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const coveredAt = useRef<number | null>(null);

  const play = useRef((to: 'up' | 'down') => {
    const el = host.current;
    if (!el) return Promise.resolve();
    el.dataset.state = 'active';
    // A phone hides some columns; waiting on those would only stretch it.
    const cols = ([...el.children] as HTMLElement[]).filter((c) => getComputedStyle(c).display !== 'none');
    const [from, end, easing] = to === 'up' ? [DOWN, UP, EASE_UP] : [UP, DOWN, EASE_DOWN];
    const runs = cols.map((c, i) => {
      c.getAnimations().forEach((a) => a.cancel());
      return c.animate([{ transform: from }, { transform: end }], {
        duration: COLUMN_MS,
        delay: i * STAGGER_MS,
        easing,
        fill: 'both',
      }).finished;
    });
    return Promise.all(runs).then(() => {
      if (to === 'down') el.dataset.state = 'idle';
    });
  });

  // A link to another of the ShopOS pages: cover, then go.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (busy.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const a = (e.target as Element | null)?.closest?.('a');
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !url.pathname.startsWith(content.home)) return;
      if (url.pathname === location.pathname) return;
      e.preventDefault();
      busy.current = true;
      play.current('up').then(() => {
        coveredAt.current = performance.now();
        router.push(url.pathname + url.search + url.hash);
      });
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [router]);

  // The next page is in behind the columns: let them drop.
  useEffect(() => {
    if (coveredAt.current === null) return;
    const since = performance.now() - coveredAt.current;
    coveredAt.current = null;
    // Not cleared on unmount: the columns must always come down.
    window.setTimeout(() => {
      play.current('down').then(() => {
        busy.current = false;
      });
    }, Math.max(0, HOLD_MS - since));
  }, [pathname]);

  return (
    <div ref={host} className="gh-tmask" data-state="idle" aria-hidden="true">
      {Array.from({ length: COLUMNS }, (_, i) => (
        <i key={i} />
      ))}
    </div>
  );
}
