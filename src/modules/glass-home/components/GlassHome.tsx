'use client';

import { useRef } from 'react';
import dynamic from 'next/dynamic';
import { useReducedMotion } from '../lib/useReducedMotion';

import content from '../content/glass-home.json';
import { ghFontVariables } from '../lib/fonts';
import { CARD0, stops } from '../lib/timeline';
import { useGlassScroll } from '../lib/useGlassScroll';
import { Loader } from './Loader';
import { Nav } from './Nav';
import { Cursor } from './Cursor';
import { Captions, HeroLine } from './Overlay';
import { Sheet } from './Sheet';
import { Story } from './Story';
import { Contact } from './Contact';
import '../glass-home.css';

// WebGL only in the browser, and out of the first-load script.
const GlassScene = dynamic(() => import('../scene/GlassScene').then((m) => m.GlassScene), {
  ssr: false,
});

const CARDS = content.cards.length;
const T = stops(CARDS);

/**
 * The glass home prototype: one screen pinned over a long scroll. The
 * loader's lens opens on a dark room of dots with the glass mark; each scroll
 * moves one step: off the hero, then one studio card at a time; after the
 * last, a white sheet rises with the nav. From the white the page scrolls
 * freely: the story of what ShopOS does, then the contact on its black sheet.
 */
export function GlassHome() {
  const reduceMotion = useReducedMotion();
  const track = useRef<HTMLDivElement>(null);
  const { active, sheetUp } = useGlassScroll(track, CARDS, reduceMotion);

  return (
    <div className={`gh-root ${ghFontVariables}`}>
      {/* One screen more than the scroll's end, so the pinned stage can reach it. */}
      <div ref={track} className="gh-track" style={{ height: `${(T.end + 1) * 100}svh` }}>
        {/* Where the nav's links land: the first card. */}
        <span id="studios" className="gh-anchor" style={{ top: `${CARD0 * 100}svh` }} />
        <div className="gh-stage">
          <GlassScene reduceMotion={reduceMotion} />
          <HeroLine />
          <Captions active={active} />
          <Sheet />
          <Loader reduceMotion={reduceMotion} />
        </div>
      </div>
      <Story reduceMotion={reduceMotion} />
      <Contact />
      <Nav shown={sheetUp} />
      <Cursor />
    </div>
  );
}
