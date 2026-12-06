'use client';

import { useEffect, useRef, type CSSProperties } from 'react';

import content from '../content/glass-home.json';
import { MF_SCREENS, manifestoAt } from '../lib/manifesto';
import { drawPowerDots } from './powerDots';

const m = content.manifesto;

/** The drafts: paper cuts in twelve styles (sliced from two Sloosh sheets), forty in a grid. */
const DRAFTS = Array.from(
  { length: 12 },
  (_, i) => `/images/glass-home/manifesto/drafts/draft-${String(i).padStart(2, '0')}-v1.webp`
);
const PAPERS = 40;
const rand = (i: number, k: number) => {
  const v = Math.sin(i * 91.7 + k * 47.3) * 43758.5453;
  return v - Math.floor(v);
};
const papers = Array.from({ length: PAPERS }, (_, i) => ({
  src: DRAFTS[(i * 5) % DRAFTS.length],
  fall: 0.7 + rand(i, 5) * 0.6,
  spin: (rand(i, 6) - 0.5) * 50,
  delay: rand(i, 7) * 0.35,
}));
/** A draft's shape (its paper cut's): 531 by 629. */
const DRAFT_ASPECT = 629 / 531;

/** The orb's sprite sheet: 6×6 frames, the sphere 76% of a frame (build_orb.py). */
const ORB_SHEET = '/images/glass-home/manifesto/orb-sheet-v1.webp';

/** The hand holding the orb: 110svh tall; it is centred on the orb in its fingers (26.9%, 17.3% of the picture). */
const HAND = {
  src: '/images/glass-home/manifesto/hand-holding-v1.webp',
  h: 110,
  x: 0.2688,
  y: 0.1726,
  aspect: 1000 / 1506,
};

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const set = (el: HTMLElement | null, style: Partial<CSSStyleDeclaration>) => {
  if (el) Object.assign(el.style, style);
};

/**
 * The manifesto as a scroll story, pinned on the white: AI makes a thousand
 * drafts (forty paper cuts in a grid, there as the sheet settles); they clear,
 * and a hand rises holding the orb as taste stays human; the hand takes it
 * away; and what powers the humans, layer by layer, beside dots that burst
 * out and settle.
 */
export function Manifesto({ reduceMotion }: { reduceMotion: boolean }) {
  const section = useRef<HTMLElement>(null);
  const paperRefs = useRef<(HTMLDivElement | null)[]>([]);
  const hand = useRef<HTMLImageElement>(null);
  const drafts = useRef<HTMLParagraphElement>(null);
  const human = useRef<HTMLParagraphElement>(null);
  const humanSub = useRef<HTMLParagraphElement>(null);
  const power = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const orbImage = new Image();
    orbImage.src = ORB_SHEET;
    let raf = 0;
    const t0 = performance.now();
    const frame = () => {
      raf = requestAnimationFrame(frame);
      const el = section.current;
      if (!el) return;
      const box = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const vw = window.innerWidth;
      if (box.bottom < -vh || box.top > vh * 2) return;
      // From a screen before the section reaches the top (the drafts arrive as the sheet settles).
      const s = Math.min(MF_SCREENS, Math.max(-1, -box.top / vh));
      const st = manifestoAt(s);
      const t = reduceMotion ? 0 : (performance.now() - t0) / 1000;

      // The grid: 10 across on a wide screen, 5 on a phone, under the line.
      const cols = vw < 768 ? 5 : 10;
      const rows = Math.ceil(PAPERS / cols);
      const gap = vw < 768 ? 8 : 14;
      const pad = vw < 768 ? 20 : Math.max(40, vw * 0.06);
      const top = vh * (vw < 768 ? 0.3 : 0.32);
      const cellW = Math.min(
        (vw - pad * 2 - gap * (cols - 1)) / cols,
        ((vh - top - vh * 0.06) / rows - gap) / DRAFT_ASPECT
      );
      const cellH = cellW * DRAFT_ASPECT;
      const left0 = (vw - (cellW * cols + gap * (cols - 1))) / 2;
      papers.forEach((p, i) => {
        const node = paperRefs.current[i];
        if (!node) return;
        const col = i % cols;
        const row = Math.floor(i / cols);
        const inT = ease(clamp01((st.papersIn - p.delay * 0.6) / 0.6));
        const out = ease(clamp01((st.papersOut - p.delay * 0.5) / 0.6));
        set(node, {
          width: `${cellW}px`,
          height: `${cellH}px`,
          transform: `translate(${left0 + col * (cellW + gap)}px, ${top + row * (cellH + gap) + (1 - inT) * 40 + out * vh * p.fall}px) rotate(${out * p.spin}deg)`,
          opacity: String(inT * (1 - out)),
        });
      });

      // The hand rises holding the orb (the orb in its fingers lands in the
      // middle of the screen), then sinks away with it.
      const handIn = ease(st.hand);
      const handOut = ease(st.away);
      set(hand.current, {
        opacity: String(clamp01(st.hand * 2.5) * (1 - clamp01(handOut * 1.4))),
        transform: `translate(${(1 - handIn) * 18 + handOut * 10}vw, ${(1 - handIn) * 75 + handOut * 80}vh)`,
      });

      const line = (node: HTMLElement | null, v: number) =>
        set(node, { opacity: String(v), transform: `translateY(${(1 - ease(v)) * 24}px)` });
      line(drafts.current, st.drafts);
      line(human.current, st.human);
      line(humanSub.current, st.humanSub);

      set(power.current, { opacity: String(st.power) });
      layerRefs.current.forEach((layerEl, j) => {
        const v = j === 0 ? 1 : clamp01(st.layer - (j - 1));
        const behind = Math.max(0, st.layer - j);
        // A layer covered by the next keeps its card (the stack) and lets its words go.
        layerEl?.style.setProperty('--gh-behind', Math.min(1, behind * 1.6).toFixed(3));
        set(layerEl, {
          opacity: String(v),
          zIndex: String(j + 1),
          transform: `translateY(${(1 - ease(v)) * 70 - Math.min(2, behind) * 16}px) scale(${1 - Math.min(2, behind) * 0.04})`,
        });
      });

      const c = canvas.current;
      const ctx = c?.getContext('2d');
      if (c && ctx) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.round(c.clientWidth * dpr);
        const h = Math.round(c.clientHeight * dpr);
        if (c.width !== w || c.height !== h) {
          c.width = w;
          c.height = h;
        }
        drawPowerDots(
          ctx,
          w,
          h,
          st.power,
          st.layer,
          t,
          orbImage.complete ? { image: orbImage, frame: Math.floor(t * 10) % 36 } : null
        );
      }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [reduceMotion]);

  const handStyle: CSSProperties = {
    height: `${HAND.h}svh`,
    left: `calc(50vw - ${HAND.h * HAND.aspect * HAND.x}svh)`,
    top: `calc(56svh - ${HAND.h * HAND.y}svh)`,
  };

  return (
    <section
      ref={section}
      id="manifesto"
      className="gh-mf"
      aria-label={m.kicker}
      style={{ height: `${(MF_SCREENS + 1) * 100}svh` }}
    >
      <div className="gh-mf-stage">
        <div className="gh-mf-papers" aria-hidden="true">
          {papers.map((p, i) => (
            <div
              key={i}
              ref={(node) => {
                paperRefs.current[i] = node;
              }}
              className="gh-paper"
              style={{ backgroundImage: `url(${p.src})` }}
            />
          ))}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- a plain picture moved every frame */}
        <img
          ref={hand}
          className="gh-mf-hand"
          src={HAND.src}
          alt=""
          width={1000}
          height={1506}
          style={handStyle}
        />
        <p ref={drafts} className="gh-h gh-mf-line">
          {m.drafts}
        </p>
        <div className="gh-mf-human">
          <p ref={human} className="gh-h gh-mf-human-line">
            {m.human}
          </p>
          <p ref={humanSub} className="gh-mf-human-sub">
            {m.humanSub}
          </p>
        </div>
        <div ref={power} className="gh-mf-power">
          <div className="gh-mf-power-text">
            <h2 className="gh-h gh-mf-power-title">{m.power.title}</h2>
            <div className="gh-mf-layers">
              {m.power.layers.map((layer, j) => (
                <div
                  key={layer.title}
                  ref={(node) => {
                    layerRefs.current[j] = node;
                  }}
                  className="gh-mf-layer"
                >
                  <p className="gh-mono gh-mf-layer-no">{String(j + 1).padStart(2, '0')}</p>
                  <h3 className="gh-h">{layer.title}</h3>
                  <p>{layer.body}</p>
                </div>
              ))}
            </div>
          </div>
          <canvas ref={canvas} className="gh-mf-dots" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
