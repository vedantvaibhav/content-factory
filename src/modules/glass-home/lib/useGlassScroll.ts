'use client';

import { useEffect, useState, type RefObject } from 'react';
import { useLenis } from 'lenis/react';

import { glassStore } from './store';
import { TITLE, snapTarget, stageAt, stops } from './timeline';

/** How long the scroll must be still before it drifts onto the nearest resting place. */
const SETTLE_MS = 160;
/** Starts moving at once and slows softly into place, like a magnet taking hold. */
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
/** Quicker off the mark and firmer into place: the zip to the title. */
const zipEase = (t: number) => 1 - Math.pow(1 - t, 5);
/** How far the first scroll goes before it zips on to the title, and how long the zip takes (s). */
const ZIP_AT = 0.015;
const ZIP_S = 0.7;

/**
 * Drives the glass home from the page scroll: writes the scroll (in screens) to
 * the store for the canvas and to CSS variables on the track for the layers
 * over it, and returns the two things React has to know: which card is
 * centred, and whether the white sheet is up.
 *
 * The scroll is free. Only once it comes to rest between two resting places
 * (the mark, the title, a card, the white sheet) is it drawn onto one, gently:
 * on to the next the way it was going, or back if it hardly moved, so the
 * card you stop on settles in the middle. The very first scroll down from the
 * mark alone doesn't wait for that: it zips straight on to the title. Past the white it is left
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
    // Where the scroll last rested; the next settle goes on from here.
    let from = snapTarget(read(), read(), cards);
    let zipping = false;

    const zip = () => {
      zipping = true;
      from = TITLE;
      const top = el.offsetTop + TITLE * window.innerHeight;
      if (lenis && !reduceMotion) {
        // Locked for its short length, so a long wheel spin can't carry it past.
        lenis.scrollTo(top, {
          duration: ZIP_S,
          easing: zipEase,
          lock: true,
          onComplete: () => {
            zipping = false;
          },
        });
      } else {
        window.scrollTo({ top });
        zipping = false;
      }
    };

    const settle = () => {
      zipping = false;
      const s = read();
      if (s > whiteTo + 0.002) return;
      const target = snapTarget(s, from, cards);
      from = target;
      if (Math.abs(target - s) < 0.003) return;
      const top = el.offsetTop + target * window.innerHeight;
      if (lenis && !reduceMotion) {
        // Not locked: a new scroll takes over at once.
        const duration = 0.8 + 0.45 * Math.min(2, Math.abs(target - s));
        lenis.scrollTo(top, { duration, easing: easeOut });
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
      set('--gh-cue', st.cue);
      set('--gh-cards', st.cards);
      set('--gh-white', st.white);
      setActive(Math.min(cards - 1, Math.max(0, Math.round(st.index))));
      setSheetUp(st.white > 0.72);
      if (!zipping && from === 0 && s > ZIP_AT && s < TITLE) zip();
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
