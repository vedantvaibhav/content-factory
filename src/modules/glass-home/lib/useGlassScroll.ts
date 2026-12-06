'use client';

import { useEffect, useState, type RefObject } from 'react';
import { useLenis } from 'lenis/react';

import { glassStore } from './store';
import { snapTarget, stageAt } from './timeline';

/** How long the scroll must be still before it is eased to its resting place. */
const SETTLE_MS = 170;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Drives the glass home from the page scroll: writes the scroll (in screens) to
 * the store for the canvas and to CSS variables on the track for the layers
 * over it, eases a stopped scroll onto the nearest card or the end of the
 * sheet, and returns the two things React has to know: which card is centred,
 * and whether the white sheet is up.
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
    let timer = 0;
    let prev = 0;
    let dir = 0;

    const read = () => (window.scrollY - el.offsetTop) / window.innerHeight;

    const settle = () => {
      const s = read();
      const target = snapTarget(s, cards, dir);
      if (target === null || Math.abs(target - s) < 0.004) return;
      const top = el.offsetTop + target * window.innerHeight;
      if (lenis && !reduceMotion) {
        lenis.scrollTo(top, {
          duration: 0.6 + 0.5 * Math.min(1, Math.abs(target - s)),
          easing: ease,
        });
      } else {
        window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
      }
    };

    const update = () => {
      const s = read();
      if (Math.abs(s - prev) > 0.0005) dir = Math.sign(s - prev);
      prev = s;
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
