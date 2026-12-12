'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';
import { useLenis } from 'lenis/react';

import { glassStore } from './store';
import { CARD0, TITLE, snapTarget, stageAt, stops } from './timeline';

/** How long the scroll must be still before it drifts onto the nearest resting place. */
const SETTLE_MS = 160;
/** Starts moving at once and slows softly into place, like a magnet taking hold. */
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
/** Quicker off the mark and firmer into place: the zip to the title. */
const zipEase = (t: number) => 1 - Math.pow(1 - t, 5);
/** How far the first scroll goes before it zips on to the title, and how long the zip takes (s). */
const ZIP_AT = 0.015;
const ZIP_S = 0.7;
/** How far a sideways swipe must go (px) to step a card, and how long it must stop before the next can. */
const SWIPE_PX = 36;
const SWIPE_GAP_MS = 220;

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
 * alone: the story and contact scroll like any page. Among the cards a
 * sideways swipe (a trackpad's, or a finger's) steps one card along.
 */
export function useGlassScroll(
  track: RefObject<HTMLElement | null>,
  cards: number,
  reduceMotion: boolean
): { active: number; sheetUp: boolean } {
  const lenis = useLenis();
  const [active, setActive] = useState(0);
  const [sheetUp, setSheetUp] = useState(false);
  const arrived = useRef(false);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const { whiteTo } = stops(cards);
    let timer = 0;

    const read = () => (window.scrollY - el.offsetTop) / window.innerHeight;

    // Opened on an anchor (a link from the contact page): straight there. Left
    // to the page's smooth scroll it would glide down from the mark, and the
    // first scroll's zip would catch it at the title on the way.
    const anchor = window.location.hash ? document.getElementById(window.location.hash.slice(1)) : null;
    if (anchor && !arrived.current) {
      const top = anchor.getBoundingClientRect().top + window.scrollY;
      if (lenis) lenis.scrollTo(top, { immediate: true, force: true });
      else window.scrollTo({ top, behavior: 'instant' });
    }
    arrived.current = true;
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

    // Sideways among the cards (and from the title onto the first): one card a swipe.
    const { last } = stops(cards);
    const among = () => {
      const s = read();
      return s > TITLE - 0.05 && s < last + 0.3;
    };
    const step = (dir: number) => {
      const at = read() < CARD0 - 0.5 ? -1 : Math.round(read() - CARD0);
      const to = Math.min(cards - 1, Math.max(-1, at + dir));
      if (to === at) return;
      const target = to < 0 ? TITLE : CARD0 + to;
      from = target;
      const top = el.offsetTop + target * window.innerHeight;
      if (lenis && !reduceMotion) lenis.scrollTo(top, { duration: 0.9, easing: easeOut, lock: true });
      else window.scrollTo({ top });
    };
    let swept = 0;
    let spent = false;
    let quiet = 0;
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || !among()) return;
      // Not the browser's back and forward swipe.
      e.preventDefault();
      window.clearTimeout(quiet);
      quiet = window.setTimeout(() => {
        swept = 0;
        spent = false;
      }, SWIPE_GAP_MS);
      // A trackpad flick keeps sending deltas as it coasts: one step a gesture.
      if (spent) return;
      swept += e.deltaX;
      if (Math.abs(swept) < SWIPE_PX) return;
      spent = true;
      step(Math.sign(swept));
    };
    let touch: { x: number; y: number } | null = null;
    const touchStart = (e: TouchEvent) => {
      touch = among() ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
    };
    const touchEnd = (e: TouchEvent) => {
      if (!touch) return;
      const dx = e.changedTouches[0].clientX - touch.x;
      const dy = e.changedTouches[0].clientY - touch.y;
      touch = null;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) step(-Math.sign(dx));
    };

    const pointer = (e: PointerEvent) => {
      glassStore.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      glassStore.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('pointermove', pointer, { passive: true });
    window.addEventListener('wheel', wheel, { passive: false });
    window.addEventListener('touchstart', touchStart, { passive: true });
    window.addEventListener('touchend', touchEnd, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(quiet);
      window.removeEventListener('wheel', wheel);
      window.removeEventListener('touchstart', touchStart);
      window.removeEventListener('touchend', touchEnd);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      window.removeEventListener('pointermove', pointer);
    };
  }, [track, cards, lenis, reduceMotion]);

  return { active, sheetUp };
}
