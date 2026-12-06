'use client';

import { useEffect, useRef } from 'react';

import content from '../content/glass-home.json';
import { STORY_SCENES, type StoryGrid } from '../lib/story';
import { PITCH, clamp01, drawStoryDots, edgePad, isNarrow, paperDot, smooth } from '../lib/storyDots';

const PARTS = content.story.parts;
const SCENES = PARTS.map((part) => STORY_SCENES[part.id]);
const N = PARTS.length;
/**
 * Once the white sheet is all the way up the page rests empty: a scroll
 * brings the words up (ENTER), and the next marks "taste" and turns up the
 * good draft (HOLD), before the paragraphs move on.
 */
const ENTER = 0.8;
const HOLD = 0.8;
/** The screen the section starts before the white sheet is all the way up (the sheet's rise: timeline.ts, WHITE_SPAN). */
const LEAD = 1;
/** How much of the hold the reveal takes; the nav's link lands where it ends. */
const REVEAL = 0.6;
/** A little to rest on the last paragraph. */
const REST = 0.6;
/**
 * Screens of scroll the section takes. It starts a screen before the white
 * sheet is all the way up (it lies over the end of the track, see the CSS),
 * then the rest before the words, one screen a paragraph, and a little to
 * rest on the last.
 */
const SPAN = N + LEAD + REST + ENTER + HOLD;

/** Overshoots a little and settles: the pop. */
const backOut = (x: number) => 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2);
const pad2 = (n: number) => String(n).padStart(2, '0');

/** The smallest a grid's cells go: three of the paper's dots. */
const MIN_PITCH = 3 * PITCH;

interface Cell {
  x: number;
  y: number;
  /** How far out from the text: the order it comes up in. */
  order: number;
}

/**
 * Cells filling the room either side of the text, from the text to the edge
 * of the screen and from under the nav to over the foot, every one centred on
 * a dot of the paper (the dots sit 14 px off the middle across, 14 px into
 * each 28 px down). On a phone the room is above and below the text instead.
 * Cells are in order from the text out; the first is on the right, level
 * with the text (on a phone, just under it).
 */
function cellsAt(pitchX: number, g: StoryGrid, vw: number, vh: number, hw: number, hh: number) {
  const narrow = isNarrow(vw);
  const gap = narrow ? 16 : PITCH;
  const w = pitchX - gap;
  const h = w / g.aspect;
  const pitchY = Math.ceil((h + gap) / PITCH) * PITCH;
  // Onto the paper's dots; positions here are from the middle of the screen.
  const snapX = (x: number) => paperDot(vw, x + vw / 2, 0)[0] - vw / 2;
  const snapY = (y: number) => paperDot(vw, 0, y + vh / 2)[1] - vh / 2;
  const pad = edgePad(vw);
  const top = -vh / 2 + (narrow ? 84 : 96);
  const bottom = vh / 2 - (narrow ? 56 : 64);
  const cells: Cell[] = [];

  if (!narrow) {
    // Each side: from just off the text to the edge, rows down the screen.
    const x0 = hw + 48;
    const x1 = vw / 2 - pad;
    const cols = Math.floor((x1 - x0 - w) / pitchX) + 1;
    const rows = Math.floor((bottom - top - h) / pitchY) + 1;
    if (cols < 1 || rows < 1) return { w, h, cells };
    const mid = (rows - 1) / 2;
    const cy = (top + bottom) / 2;
    for (const side of [1, -1]) {
      // The block in the middle of its room, snapped to the dots.
      const inner = snapX(side * ((x0 + x1) / 2 - ((cols - 1) * pitchX) / 2));
      for (let col = 0; col < cols; col++) {
        for (let row = 0; row < rows; row++) {
          cells.push({
            x: inner + side * col * pitchX,
            y: snapY(cy + (row - mid) * pitchY),
            order: col + Math.abs(row - mid) * 0.45 + (side < 0 ? 0.2 : 0),
          });
        }
      }
    }
  } else {
    // A band above the text and one below, lines from the text out.
    const across = Math.floor((vw - 2 * pad - w) / pitchX) + 1;
    const mid = (across - 1) / 2;
    for (const side of [1, -1]) {
      const near = hh + 24 + h / 2;
      const far = side > 0 ? bottom - h / 2 : -top - h / 2;
      const lines = Math.max(0, Math.floor((far - near) / pitchY) + 1);
      for (let line = 0; line < lines; line++) {
        for (let col = 0; col < across; col++) {
          cells.push({
            x: snapX((col - mid) * pitchX),
            y: snapY(side * (near + line * pitchY)),
            order: line + Math.abs(col - mid) * 0.3 + (side < 0 ? 0.2 : 0),
          });
        }
      }
    }
  }
  cells.sort((a, b) => a.order - b.order);
  return { w, h, cells };
}

/**
 * The grid for a scene. "repeat" fills every cell at the pitch asked for;
 * "once" takes the largest pitch (down from the one asked for) at which
 * every item has a cell. Items past the cells are left out.
 */
function layGrid(g: StoryGrid, count: number, vw: number, vh: number, hw: number, hh: number) {
  let pitch = isNarrow(vw) ? Math.min(g.pitch, MIN_PITCH) : g.pitch;
  let laid = cellsAt(pitch, g, vw, vh, hw, hh);
  if (g.fill === 'once') {
    while (laid.cells.length < count && pitch - PITCH >= MIN_PITCH) {
      pitch -= PITCH;
      laid = cellsAt(pitch, g, vw, vh, hw, hh);
    }
  }
  return laid;
}

/**
 * On the white: what ShopOS does, a paragraph at a time, written in the
 * middle of the page. The white rests empty once it is up; a scroll brings
 * the first paragraph up in the middle (it doesn't scroll in from below);
 * then the scroll brings each paragraph to
 * the centre (it rests there a moment), lights it while the others stay dim,
 * marks its key words in violet, and brings up what it talks about around
 * it: the sides filled with drafts, the good one turning up among the slop;
 * the studios' logos as stickers; the memory and the harness in dots drawn
 * out of the paper's own; the sides filled with the models.
 */
export function Story({ reduceMotion }: { reduceMotion: boolean }) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const column = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const counter = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const sec = section.current;
    const col = column.current;
    const stg = stage.current;
    const cnv = canvas.current;
    const ctx = cnv?.getContext('2d');
    if (!sec || !col || !stg || !cnv || !ctx) return;
    const paras = Array.from(col.querySelectorAll<HTMLElement>('.gh-story-p'));
    const scenes = Array.from(sec.querySelectorAll<HTMLElement>('.gh-story-scene'));
    const items = scenes.map((s) => Array.from(s.querySelectorAll<HTMLElement>('.gh-story-item')));
    const hasReveal = SCENES.map((def) => !!def.grid && def.items.some((it) => it.reveal));
    let centres: number[] = [];
    let heights: number[] = [];
    let colHW = 0;
    let grids: (ReturnType<typeof layGrid> | null)[] = [];
    let raf = 0;
    let shown = -1;
    let dpr = 1;
    // What the last frame was drawn for: one is only drawn again when the
    // scroll or the layout has moved, or the dot art on show is moving.
    let lastRaw = NaN;
    let stale = true;
    let timed = false;
    // Whether the canvas has anything on it to clear.
    let inked = false;
    // The mono face, for the labels the dot art writes on the canvas.
    const mono = counter.current ? getComputedStyle(counter.current).fontFamily : 'monospace';
    const start = performance.now();

    const measure = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      heights = paras.map((p) => p.offsetHeight);
      centres = paras.map((p, i) => p.offsetTop + heights[i] / 2);
      colHW = col.offsetWidth / 2;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cnv.width = Math.round(vw * dpr);
      cnv.height = Math.round(vh * dpr);
      inked = false;
      stale = true;
      const hh = Math.max(...heights) / 2;
      grids = SCENES.map((def, i) => {
        if (!def.grid) return null;
        const laid = layGrid(def.grid, items[i].length, vw, vh, colHW, hh);
        items[i].forEach((el, j) => {
          el.style.width = `${laid.w}px`;
          el.style.height = `${laid.h}px`;
          // The tile's own size, for what's inside it to scale off.
          el.style.setProperty('--s', `${laid.h}px`);
          // Only the ones with a cell load their pictures.
          el.style.display = laid.cells[j] ? '' : 'none';
        });
        return laid;
      });
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const narrow = isNarrow(vw);
      const t = reduceMotion ? 0 : (now - start) / 1000;
      // Screens past the sheet being all the way up: -1 as it starts to
      // rise, 0 once it covers the screen.
      const raw = Math.min(N - 1 + ENTER + HOLD, -sec.getBoundingClientRect().top / vh - LEAD);
      if (!stale && !timed && raw === lastRaw) return;
      lastRaw = raw;
      stale = false;
      timed = false;
      // The white rests empty; a scroll on, the words come up in the middle.
      const show = clamp01((raw - 0.12) / 0.5);
      stg.style.opacity = show.toFixed(3);
      stg.style.visibility = show > 0 ? 'visible' : 'hidden';
      if (show <= 0) return;
      // And a scroll on from that, "taste" is circled and the good draft turns up.
      const reveal = smooth(clamp01((raw - ENTER) / REVEAL));
      const q = Math.max(0, raw - ENTER - HOLD);
      // Each paragraph holds the middle for a while before the next comes up.
      const i0 = Math.min(N - 2, Math.floor(q));
      const f = q - i0;
      const qe = i0 + smooth(clamp01((f - 0.18) / 0.64));

      const a = centres[i0];
      const b = centres[i0 + 1];
      // Settling down into place from a little above as it appears.
      const drop = (1 - smooth(show)) * -28;
      col.style.transform = `translate3d(-50%, ${vh / 2 - (a + (b - a) * (qe - i0)) + drop}px, 0)`;

      paras.forEach((p, i) => {
        const lit = clamp01(1 - Math.abs(qe - i) * 1.4);
        // On a phone the art comes close to the lines either side: dimmer still.
        const dim = narrow ? 0.05 : 0.1;
        p.style.opacity = (dim + (1 - dim) * lit).toFixed(3);
        // The key words are marked once the paragraph is nearly in the middle
        // (the first's on the reveal).
        const k = i === 0 ? reveal : clamp01((qe - i + 0.45) / 0.35);
        p.style.setProperty('--k', k.toFixed(3));
      });

      const at = Math.round(qe);
      if (at !== shown && counter.current) {
        shown = at;
        counter.current.textContent = `${pad2(at + 1)} / ${pad2(N)}`;
      }

      // The paragraph being read, for the dots to keep clear of.
      const box = { hw: colHW, hh: heights[at] / 2, mono };
      if (inked) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, vw, vh);
        inked = false;
      }

      scenes.forEach((scene, i) => {
        const v = clamp01(1 - Math.abs(qe - i) * 1.7) * show;
        scene.style.visibility = v > 0 ? 'visible' : 'hidden';
        if (v <= 0) return;
        const def = SCENES[i];
        if (def.dots) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          drawStoryDots(ctx, def.dots, vw, vh, reduceMotion ? Math.min(1, v * 2) : v, t, box);
          inked = true;
          // The dot art moves on its own: keep drawing while it shows.
          timed = !reduceMotion;
        }
        const laid = grids[i];
        if (def.grid && laid) {
          // On the grid: they pop up in place, from the text outwards, and
          // stay still. Those past the cells are not shown at all.
          const count = Math.min(def.items.length, laid.cells.length);
          for (let j = 0; j < count; j++) {
            const el = items[i][j];
            const item = def.items[j];
            const cell = laid.cells[j];
            const vj = clamp01(v * 1.4 - cell.order * 0.07);
            const pop = reduceMotion ? 1 : backOut(vj);
            const y = cell.y + (qe - i) * -24;
            // The good draft, when it turns up, a little larger; the slop round it steps back.
            const picked = item.reveal ? reveal : 0;
            const back = hasReveal[i] && !item.reveal ? 1 - 0.55 * reveal : 1;
            if (item.reveal) el.style.setProperty('--k', reveal.toFixed(3));
            el.style.transform = `translate3d(${cell.x}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${((0.6 + 0.4 * pop) * (1 + 0.14 * picked)).toFixed(3)})`;
            el.style.opacity = (clamp01(vj * 2) * back).toFixed(3);
          }
        } else if (!def.grid) {
          // Stickers: stuck down where they were put, a place of their own on a phone.
          def.items.forEach((item, j) => {
            const el = items[i][j];
            const vj = clamp01(v * 1.35 - j * 0.04);
            const pop = reduceMotion ? 1 : backOut(vj);
            const [px, py] = narrow ? item.phone : [item.x, item.y];
            const s = (0.35 + 0.65 * pop) * (narrow ? 0.62 : 1);
            el.style.transform = `translate3d(${((px * vw) / 2).toFixed(1)}px, ${((py * vh) / 2).toFixed(1)}px, 0) translate(-50%, -50%) rotate(${item.r.toFixed(2)}deg) scale(${s.toFixed(3)})`;
            el.style.opacity = clamp01(vj * 2).toFixed(3);
          });
        }
      });
    };

    // Only while the section is on screen.
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry.isIntersecting) raf = requestAnimationFrame(frame);
    });
    measure();
    io.observe(sec);
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
    };
  }, [reduceMotion]);

  return (
    <section
      ref={section}
      className="gh-story"
      style={{ height: `${SPAN * 100}svh` }}
      aria-labelledby="gh-story-title"
    >
      {/* Where the nav's link lands: the sheet all the way up, the first paragraph in the middle. */}
      <span id="story" className="gh-anchor" style={{ top: `${(LEAD + ENTER + REVEAL) * 100}svh` }} />
      <div ref={stage} className="gh-story-stage">
        <canvas ref={canvas} className="gh-story-dots" aria-hidden="true" />
        <div className="gh-story-props" aria-hidden="true">
          {PARTS.map((part, i) => {
            const scene = SCENES[i];
            return (
              <div key={part.id} className="gh-story-scene">
                {scene.grid
                  ? scene.items.map((item, j) => (
                      <figure
                        key={j}
                        className="gh-story-item"
                        data-grid="true"
                        data-tile={item.label ? 'true' : undefined}
                        data-reveal={item.reveal ? 'true' : undefined}
                      >
                        {item.src ? (
                          // eslint-disable-next-line @next/next/no-img-element -- placed by hand, every frame
                          <img src={item.src} alt="" loading="lazy" decoding="async" />
                        ) : item.label ? (
                          <span className="gh-story-mono">{item.label.slice(0, 1)}</span>
                        ) : null}
                        {item.reveal ? (
                          // eslint-disable-next-line @next/next/no-img-element -- the good draft, over the slop
                          <img className="gh-story-good" src={item.reveal} alt="" loading="lazy" decoding="async" />
                        ) : null}
                        {item.label ? <figcaption className="gh-mono">{item.label}</figcaption> : null}
                      </figure>
                    ))
                  : scene.items.map((item, j) => (
                      <figure
                        key={j}
                        className="gh-story-item"
                        data-sticker="true"
                        style={{ ['--h' as string]: item.h, ['--a' as string]: item.aspect }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element -- placed by hand, every frame */}
                        <img src={item.src} alt="" loading="lazy" decoding="async" />
                      </figure>
                    ))}
              </div>
            );
          })}
        </div>

        <h2 id="gh-story-title" className="gh-sr">
          {content.story.label}
        </h2>
        <div ref={column} className="gh-story-col">
          {PARTS.map((part) => (
            <p key={part.id} className="gh-story-p">
              {part.before}
              <span className="gh-story-key" data-mark={part.mark}>
                {part.key}
                {part.mark === 'circle' ? (
                  <svg viewBox="0 0 200 80" preserveAspectRatio="none" aria-hidden="true">
                    <path
                      pathLength={1}
                      d="M168 15C138 3 62 2 24 16 -2 26 0 56 38 69 86 84 168 78 190 52 204 34 186 12 140 7"
                    />
                  </svg>
                ) : null}
              </span>
              {part.after}
            </p>
          ))}
        </div>

        <div className="gh-story-foot gh-mono" aria-hidden="true">
          <span>{content.story.label}</span>
          <span ref={counter}>01 / {pad2(N)}</span>
        </div>
      </div>
    </section>
  );
}
