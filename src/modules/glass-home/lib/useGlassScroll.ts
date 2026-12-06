'use client';

import { useEffect, useState, type RefObject } from 'react';
import { useLenis } from 'lenis/react';

import { glassStore } from './store';
import { snapTarget, stageAt, stops } from './timeline';

/** How long the scroll must be still before it drifts onto the nearest resting place. */
const SETTLE_MS = 160;
/** Starts moving at once and slows into place, like a magnet taking hold. */
const easeOut = (t: number) => 1 - Math.pow(1 - t, 4);

/**
 * Drives the glass home from the page scroll: writes the scroll (in screens) to
 * the store for the canvas and to CSS variables on the track for the layers
 * over it, and returns the two things React has to know: which card is
 * centred, and whether the white sheet is up.
 *
 * The scroll is free. Only once it comes to rest between two resting places
 * (the hero, a card, the white sheet) is it drawn onto the nearer one, gently,
 * so the card you stop on settles in the middle. Past the white it is left
 * alone: the story and contact scroll like any page.
 */
export function useGlassScroll(
  track: RefObject<HTMLElement | null>,
  cards: number,
  reduceMotion: boolean
): { active: number; sheetUp: boolean } {
  const lenis = useLenis();
  const [active, setActive] = useState(0);
  const [sheetUp, setSheetUp] = useState(false);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const { whiteTo } = stops(cards);
    let timer = 0;

    const read = () => (window.scrollY - el.offsetTop) / window.innerHeight;

    const settle = () => {
      const s = read();
      if (s > whiteTo + 0.002) return;
      const target = snapTarget(s, cards);
      if (Math.abs(target - s) < 0.003) return;
      const top = el.offsetTop + target * window.innerHeight;
      if (lenis && !reduceMotion) {
        // Not locked: a new scroll takes over at once.
        lenis.scrollTo(top, { duration: 0.7 + 0.5 * Math.min(1, Math.abs(target - s)), easing: easeOut });
      } else {
        window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
      }
    };

    const update = () => {
      const s = read();
      glassStore.s = s;
      const st = stageAt(s, cards);
      const set = (name: string, value: number) => el.style.setProperty(name, value.toFixed(4));
      set('--gh-hero', st.hero);
      set('--gh-cards', st.cards);
      set('--gh-white', st.white);
      setActive(Math.min(cards - 1, Math.max(0, Math.round(st.index))));
      setSheetUp(st.white > 0.72);
      window.clearTimeout(timer);
      timer = window.setTimeout(settle, SETTLE_MS);
    };

    const pointer = (e: PointerEvent) => {
      glassStore.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      glassStore.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('pointermove', pointer, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      window.removeEventListener('pointermove', pointer);
    };
  }, [track, cards, lenis, reduceMotion]);

  return { active, sheetUp };
}
