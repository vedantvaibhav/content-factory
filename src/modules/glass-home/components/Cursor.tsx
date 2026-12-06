'use client';

import { useEffect, useRef } from 'react';

import content from '../content/glass-home.json';
import { glassStore } from '../lib/store';

/**
 * Over the centred card, a disc follows the pointer: "Visit ↗" where the
 * studio has a site (a click opens it), "Soon" where it doesn't. It grows in
 * from the pointer and shrinks away when the pointer leaves. Fine pointers only.
 */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let x = 0;
    let y = 0;
    let shown = -2;
    let raf = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
    };
    const tick = () => {
      el.style.transform = `translate(${x}px, ${y}px)`;
      const hover = glassStore.hover;
      if (hover !== shown) {
        shown = hover;
        const card = content.cards[hover];
        el.dataset.on = String(hover >= 0);
        document.documentElement.style.cursor = hover >= 0 ? 'none' : '';
        if (card && label.current) {
          label.current.textContent = card.link ? `${content.cursor.visit} ↗` : content.cursor.soon;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener('pointermove', move, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
      document.documentElement.style.cursor = '';
    };
  }, []);

  return (
    <div ref={ref} className="gh-cursor" data-on="false" aria-hidden="true">
      <span ref={label} className="gh-mono" />
    </div>
  );
}
