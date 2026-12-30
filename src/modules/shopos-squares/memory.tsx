"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

import { Bar } from "./bar";
import { memory } from "./content";
import { drawGround, paperAt, type Look } from "./ground";
import { Marked } from "./marked";
import { NotePicture } from "./notes";
import css from "./squares.module.css";

const LAST = memory.steps.length - 1;
/** Each step has this many screens of scroll: the view stands still for the first part of them, and flies on in the rest. */
const SCREENS = 0.85;
const STILL = 0.55;
/** The last step stays on screen this much longer, for looking at. */
const REST = 0.45;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const part = (t: number, from: number, to: number) => clamp((t - from) / (to - from));
const smooth = (t: number) => t * t * (3 - 2 * t);
const RAD = Math.PI / 180;

/** A place, in squares: x to the right, y down, z towards the visitor. */
interface Place {
  x: number;
  y: number;
  z: number;
}
/** A place, and the way it is looked at, in degrees: turned round the upright, tipped back, and rolled. */
interface Pose extends Place {
  turn: number;
  tip: number;
  roll: number;
}
/** The picture of the brain, and the five cards hung round it in the air, all level with the paper under them. */
const PLACES: readonly Place[] = [
  { x: 0, y: 0, z: 0 },
  { x: -11.8, y: -4.6, z: 4 },
  { x: -11, y: 5.8, z: 7 },
  { x: 12.4, y: -4.8, z: 3 },
  { x: 11.6, y: 5.4, z: 5 },
  { x: 0.4, y: 9.8, z: 9 },
];
/** Where they come to rest in the last step: flat on the paper, in rows. A phone has two columns under the brain. */
const ROWS: readonly Place[] = [
  { x: 0, y: -3.7, z: 0 },
  { x: -11.2, y: -4.55, z: 0 },
  { x: -11.35, y: 4.7, z: 0 },
  { x: 11.2, y: -4.6, z: 0 },
  { x: 11.05, y: 5.1, z: 0 },
  { x: 0, y: 4.95, z: 0 },
];
const COLUMNS: readonly Place[] = [
  { x: 0, y: -11.4, z: 0 },
  { x: -4.6, y: -2.9, z: 0 },
  { x: -4.75, y: 4.6, z: 0 },
  { x: 4.6, y: -3.1, z: 0 },
  { x: 4.5, y: 4.7, z: 0 },
  { x: 0, y: 12.2, z: 0 },
];
/** How far the eye is from something it sees at its own size. */
const EYE = 24;

/** What the view looks at in each step, how wide and high that is, in squares, and where on the screen it is seen. */
interface View extends Pose {
  wide: number;
  high: number;
  /** The largest it is seen. */
  size: number;
  /** Right of the screen's middle, in squares, and down from it, in screens. Without them it fills what the words leave. */
  side?: number;
  down?: number;
  /** Cards that would hang behind the words, and are left out while the view stands here. */
  without: readonly number[];
}
/** The first and the last look straight at the paper, so that its grid is the page's own there. */
const VIEWS: readonly View[] = [
  { ...PLACES[0], turn: 0, tip: 0, roll: 0, wide: 13, high: 8.6, size: 0.86, without: [] },
  { ...PLACES[1], turn: 11, tip: -4, roll: -1.5, wide: 7.6, high: 10.4, size: 0.92, side: 3.7, down: 0, without: [0] },
  { ...PLACES[2], turn: 9, tip: 6, roll: 1.5, wide: 8.4, high: 6.8, size: 1, side: 3.7, down: 0, without: [5] },
  { ...PLACES[3], turn: -9, tip: -4, roll: 1.5, wide: 9.4, high: 9.6, size: 0.92, side: 3.7, down: 0, without: [0, 4] },
  { ...PLACES[4], turn: -9, tip: 6, roll: -1.5, wide: 9.2, high: 7.2, size: 1, side: 3.7, down: 0, without: [0, 3] },
  { ...PLACES[5], turn: 5, tip: 9, roll: -1, wide: 7.8, high: 6.8, size: 1, side: 3.7, down: 0, without: [] },
  { x: 0, y: 0, z: 0, turn: 0, tip: 0, roll: 0, wide: 31, high: 16.6, size: 0.62, without: [] },
];
/** On a phone the view turns less: the words are as wide as it is. */
const GENTLE = 0.6;
/** The words of the first step and the last stand over the middle; those in between all at one place, on the left. */
const WORDS = memory.steps.map((_, i) => (i > 0 && i < LAST ? { from: 0, wide: 6, down: 36 } : { from: 1, wide: 14, down: 11 }));
const POSE = ["x", "y", "z", "turn", "tip", "roll"] as const;

/** Safari draws such a filter slowly, on a phone too slowly. */
const quick = () => !/^((?!chrome|android).)*safari/i.test(navigator.userAgent);

/** Some browsers, and some windows inside other programs, draw without the graphics chip. There every filter costs too much. */
const strong = () => {
  const context = document.createElement("canvas").getContext("webgl", { failIfMajorPerformanceCaveat: true });
  context?.getExtension("WEBGL_lose_context")?.loseContext();
  return !!context;
};

/** One thing on a card: where its middle is, in squares from the card's. */
function Piece({ x, y, turn = 0, className, children }: { x: number; y: number; turn?: number; className?: string; children: ReactNode }) {
  return (
    <div className={`${css.piece} ${className ?? ""}`} style={{ "--x": x, "--y": y, "--turn": `${turn}deg` } as CSSProperties}>
      {children}
    </div>
  );
}
const Still = ({ src }: { src: string }) => (
  // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed
  <img src={src} alt="" loading="lazy" decoding="async" />
);

/** A picture printed in dots, on its colour. */
const Print = ({ of }: { of: { print: string; ground: string } }) => (
  <span className={css.print} style={{ background: of.ground }}>
    <Still src={of.print} />
  </span>
);

/** In pencil on and beside a card, as many squares wide and high as it was drawn, written as the view gets there, and
    gone when the cards lie in their rows. */
const Note = ({ name, x, y, wide = 4, high = 2, out }: { name: string; x: number; y: number; wide?: number; high?: number; out?: boolean }) => (
  <div className={`${css.piece} ${css.margin}`} style={{ "--x": x, "--y": y, "--turn": "0deg", "--wide": wide, "--tall": high } as CSSProperties} data-out={out ? "" : undefined}>
    <NotePicture name={name} />
  </div>
);

const { brain, brand, brief, running, versions, evals, decisions } = memory;

const Brain = () => (
  <div className={css.brain}>
    <Print of={brain} />
  </div>
);

const Brand = () => (
  <>
    <Piece x={-1.25} y={0} className={css.brandFile}>
      <b>{brand.file}</b>
      <span>Aa</span>
      <small>{brand.type}</small>
      <div>
        {brand.colours.map((colour) => (
          <i key={colour} style={{ background: colour }} />
        ))}
      </div>
      {brand.rows.map(([label, text]) => (
        <p key={label}>
          <small>{label}</small>
          {text}
        </p>
      ))}
    </Piece>
    <Piece x={2.45} y={-1.75} className={css.brandThing}>
      <Print of={brand.thing} />
    </Piece>
    <Piece x={2.45} y={1.75} className={css.brandThing}>
      <Print of={brand.voice} />
    </Piece>
    <Note name="who" x={-2} y={-4.45} high={1.5} />
    <Note name="voice" x={3.1} y={4.35} high={1.7} out />
    <Note name="circles" x={-4.95} y={1.7} wide={1.9} high={1.9} out />
    <Note name="blue" x={-1.6} y={4.35} wide={4.6} high={1.6} />
  </>
);

const Brief = () => (
  <>
    <Note name="sunday" x={0.4} y={4.5} />
    <Piece x={-1.5} y={0} className={css.briefPaper}>
      <b>{brief.title}</b>
      {brief.rows.map(([label, text], i) => (
        <p key={label}>
          <small>{label}</small>
          <mark data-mark={i}>{text}</mark>
        </p>
      ))}
    </Piece>
    {brief.notes.map((note, i) => (
      <Piece key={note.text} x={2.55} y={i ? 1.72 : -1.72} turn={i ? -1.5 : 2} className={css.briefNote}>
        <Print of={note} />
        <p>{note.text}</p>
      </Piece>
    ))}
  </>
);

/** By hand: a tick, or a cross. */
const Sign = ({ yes, nth = 0 }: { yes: boolean; nth?: number }) => (
  <svg className={css.sign} data-yes={yes ? "" : undefined} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ rotate: `${[-4, 5, -9, 2][nth % 4]}deg` }}>
    <path d={yes ? "M2.6 10.9C4.2 12.4 5.7 14.3 7 16.7 9.3 11.6 13 6.4 18.4 2.4" : "M4 3.6C7.6 7.8 11.6 12.2 16.4 16.6M16 3.2C12.2 7.4 8 12 3.6 17"} />
  </svg>
);

/** What runs, and how it is doing; under it, one of them in two versions, and which of those does better. */
const Running = () => (
  <>
    {running.map((one, i) => (
      <Piece key={one.state} x={(i - 1) * 2.85} y={-1.6} className={css.running}>
        <Print of={one} />
        <p>{one.state}</p>
        <svg viewBox="0 0 100 40" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round">
          <path d={one.line} pathLength={1} />
        </svg>
      </Piece>
    ))}
    {versions.map((one, i) => (
      <Piece key={one.letter} x={i ? 2.14 : -2.14} y={2.1} className={`${css.version} ${"best" in one ? css.better : ""}`}>
        <Print of={one} />
        <b>{one.letter}</b>
        <p>{one.line}</p>
        <i style={{ "--far": one.far } as CSSProperties} />
        {"best" in one && <Sign yes />}
      </Piece>
    ))}
    <Note name="round" x={-2.85} y={-1.6} wide={3.4} high={4.4} />
    <Note name="cross" x={2.85} y={-1.75} wide={2.4} high={2.4} />
    <Note name="works" x={-2.7} y={-4.35} wide={4} high={1.5} />
    <Note name="doesnt" x={2.75} y={-4.35} wide={4} high={1.5} />
    <Note name="best" x={3.3} y={4.55} wide={3.6} high={2} />
  </>
);

const Evals = () => (
  <>
    <Piece x={-1.85} y={-0.1} className={css.evalsPicture}>
      <Print of={evals.picture} />
      <b>{evals.line}</b>
    </Piece>
    <Piece x={2.3} y={-0.1} className={css.evalsList}>
      {evals.checks.map(({ text, ok }, i) => (
        <p key={text} data-out={ok ? undefined : ""} style={{ "--row": i, "--lean": `${[-1.5, 1, -0.6, 1.6][i % 4]}deg` } as CSSProperties}>
          {ok ? <Sign yes nth={i} /> : <i className={css.sign} />}
          <span>{text}</span>
        </p>
      ))}
    </Piece>
    <Piece x={2.3} y={2.98} className={css.evalsVerdict}>
      {evals.verdict}
    </Piece>
    <Note name="shouty" x={-0.9} y={4.05} />
  </>
);

const Decisions = () => [
  <Note key="more" name="more" x={0.5} y={4.3} />,
  ...decisions.map((one, i) => (
    <Piece key={one.text} x={[-0.7, 0.75, -0.35][i]} y={(i - 1) * 2.15} turn={[-1.5, 1.2, -0.6][i]} className={css.decision}>
      <Print of={one} />
      <b>{one.text}</b>
      <small>{one.why}</small>
      <Sign yes={one.yes} />
    </Piece>
  )),
];

const CARDS = [Brain, Brand, Brief, Running, Evals, Decisions];

/**
 * The OS: a picture of the brain with everything it knows hung round it as cards, over the page's own grid, and a
 * camera that the scroll flies through it. It starts at the brain, straight on; goes to one card after another, each a
 * little aslant and always on the right, with its words on the left and the names of all five under them; and in the end pulls back, straight on again, while the cards come down into rows. What it is not looking at is out of
 * focus, and in flight the cards are seen through a lens that parts their colours. The paper stays as it is.
 */
export function Memory({ moving }: { moving: boolean }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current!;
    const all = (name: string) => [...el.querySelectorAll<HTMLElement>(`[data-memory="${name}"]`)];
    const [stage] = all("stage");
    const [world] = all("world");
    const words = all("words");
    const cards = all("card");
    const [lens] = all("lens");
    const [red, blue] = ["red", "blue"].map((way) => [...el.querySelectorAll<SVGElement>(`feOffset[data-way="${way}"]`)]);
    const fade = el.querySelector("[data-way=fade]")!;
    let leg = -1;
    let parted = "";
    const canvas = el.querySelector("canvas")!;
    const pen = canvas.getContext("2d")!;
    const phone = window.matchMedia("(max-width: 768px)");
    const sharp = !strong();
    const parts = moving && !sharp && quick();
    let square = 1;
    /** The page's, which the grid is drawn in, and how wide the sheet of them is. */
    let ruled = 1;
    let across = 1;
    let height = 1;
    /** VIEWS, each fitted into what this screen has left beside its words, and the paper seen in each. */
    let fitted: (Pose & { size: number; side: number; down: number; without: readonly number[]; paper: { x: number; y: number; behind: number } })[] = [];
    /** Where the words lie on the paper, in its squares, and where they would be on the flat page, in pixels. */
    let laid: { u: number; v: number; left: number; top: number }[] = [];
    let rest = ROWS;
    const names = all("name");
    let named = -1;
    let near = -1;
    let shown = -1;
    const lit = new Set<number>();
    let raf = 0;
    let last = 0;

    /** `p` counts the steps: 0 is the brain, LAST is everything at once. */
    const show = (p: number) => {
      const said: boolean[] = [];
      words.forEach((word, i) => {
        const d = p - i;
        const here = Math.min(i ? part(d, -0.36, -0.06) : 1, i === LAST ? 1 : 1 - part(d, 0.05, 0.34));
        word.style.opacity = `${here}`;
        word.style.visibility = here > 0 ? "visible" : "hidden";
        said[i] = here > 0;
        // What is picked out in it waits until the view has come to rest there; the first is in home.tsx, with the page's own
        if (i && d > -0.05 && !lit.has(i)) {
          lit.add(i);
          for (const mark of word.querySelectorAll("mark")) mark.dataset.on = "yes";
        }
      });

      const nearest = Math.round(p);
      if (nearest !== named) {
        named = nearest;
        names.forEach((name, i) => (i + 1 === nearest ? name.setAttribute("aria-current", "step") : name.removeAttribute("aria-current")));
        names[0].parentElement!.dataset.on = nearest > 0 && nearest < LAST ? "yes" : "no";
      }

      const step = Math.min(LAST - 1, Math.floor(p));
      const t = p - step;
      const [from, to] = [fitted[step], fitted[step + 1]];
      const eye = Object.fromEntries(POSE.map((key) => [key, mix(from[key], to[key], t)])) as unknown as Pose;
      // It draws back a little on the way from one card to the next, and comes in again
      const flight = Math.sin(Math.PI * t) ** 2;
      const size = Math.exp(mix(Math.log(from.size), Math.log(to.size), t) - 0.62 * flight);
      const back = EYE - EYE / size;
      const px = (v: number) => `${(v * square).toFixed(2)}px`;
      const [side, down] = [mix(from.side, to.side, t) * ruled, mix(from.down, to.down, t) * height];
      world.style.transform = `translateZ(${px(back)}) rotateZ(${-eye.roll}deg) rotateX(${-eye.tip}deg) rotateY(${-eye.turn}deg) translate3d(${px(-eye.x)}, ${px(-eye.y)}, ${px(-eye.z)})`;
      stage.style.transform = `translate(${side.toFixed(2)}px, ${down.toFixed(2)}px)`;
      if (moving) {
        const paper = (key: "x" | "y" | "behind") => mix(from.paper[key], to.paper[key], t);
        const look: Look = { turn: eye.turn, tip: eye.tip, roll: eye.roll, x: paper("x"), y: paper("y"), behind: paper("behind"), near: Math.exp(-0.3 * flight) };
        drawGround(pen, look, EYE, canvas.clientWidth / 2 + side, height / 2 + down, ruled);
        // The words lie on the paper, and go with it
        const at = (v: number) => `${(v * ruled).toFixed(2)}px`;
        const seen = `perspective(${at(EYE)}) translateZ(${at(EYE - EYE / look.near)}) rotateZ(${-look.roll}deg) rotateX(${-look.tip}deg) rotateY(${-look.turn}deg)`;
        words.forEach((word, i) => {
          if (!said[i]) return;
          const { u, v, left, top } = laid[i];
          word.style.transform = `translate(${(across / 2 + side - left).toFixed(2)}px, ${(height / 2 + down - top).toFixed(2)}px) ${seen} translate3d(${at(u - look.x)}, ${at(v - look.y)}, ${at(-look.behind)})`;
        });
      }
      // Along the way it flies. A browser moves the colours by whole pixels only: so they are as far apart all the way,
      // and come and go by fading
      if (moving && step !== leg) {
        leg = step;
        const [ways, updown] = [to.x - from.x, to.y - from.y];
        const far = (0.085 * ruled) / Math.hypot(ways, updown);
        const [dx, dy] = [Math.round(far * ways), Math.round(far * updown)];
        if (!parts) {
          // Without the lens: a flat edge of each colour, a little larger, as the cards are seen smaller then
          world.style.setProperty("--dx", `${1.5 * dx}px`);
          world.style.setProperty("--dy", `${1.5 * dy}px`);
        } else {
          [red, blue].forEach((offsets, i) => {
            for (const offset of offsets) {
              offset.setAttribute("dx", `${i ? -dx : dx}`);
              offset.setAttribute("dy", `${i ? -dy : dy}`);
            }
          });
        }
      }
      if (!parts) {
        // In a few steps, because each one draws the cards anew
        const split = `${Math.round(flight * 4) / 4}`;
        if (moving && split !== parted) world.style.setProperty("--split", (parted = split));
      } else {
        fade.setAttribute("k2", flight.toFixed(3));
        fade.setAttribute("k3", (1 - flight).toFixed(3));
        lens.style.filter = flight > 0.002 ? "url(#squares-lens)" : "";
      }

      // On the last leg they come down into their rows
      const settled = step === LAST - 1 ? smooth(t) : 0;
      world.style.setProperty("--loose", `${1 - settled}`);
      const [sinY, cosY] = [Math.sin(-eye.turn * RAD), Math.cos(-eye.turn * RAD)];
      const [sinX, cosX] = [Math.sin(-eye.tip * RAD), Math.cos(-eye.tip * RAD)];
      cards.forEach((card, i) => {
        // How near the eye it is, and so how large it is seen
        const place = (key: "x" | "y" | "z") => mix(PLACES[i][key], rest[i][key], settled);
        card.parentElement!.style.transform = `translate3d(${px(place("x"))}, ${px(place("y"))}, ${px(place("z"))})`;
        const [x, y, z] = [place("x") - eye.x, place("y") - eye.y, place("z") - eye.z];
        const depth = y * sinX + (z * cosY - x * sinY) * cosX + back;
        const seen = EYE / Math.max(1, EYE - depth);
        const looked = (k: number) => (k === i || k === LAST ? 1 : 0);
        const focus = mix(looked(step), looked(step + 1), smooth(t));
        // In flight nothing is quite sharp: the dots of a picture would flicker as they change size
        const blur = Math.min(26, ((1 - focus) * 0.13 * square + 0.03 * square * flight) / seen);
        const kept = mix(from.without.includes(i) ? 0 : 1, to.without.includes(i) ? 0 : 1, smooth(t));
        const there = mix(sharp ? 0.42 : 0.62, 1, focus) * kept * (1 - part(seen, 1.5, 2.3));
        card.style.filter = blur > 0.02 && !sharp ? `blur(${blur.toFixed(2)}px)` : "";
        card.style.opacity = `${there}`;
        card.style.visibility = there > 0.01 ? "visible" : "hidden";
        card.style.setProperty("--told", `${part(p - i, -0.3, 0)}`);
      });
    };

    const fit = () => {
      square = parseFloat(getComputedStyle(stage).width);
      across = words[0].parentElement!.clientWidth;
      ruled = across / (phone.matches ? 8 : 16);
      rest = phone.matches ? COLUMNS : ROWS;
      const pin = stage.closest<HTMLElement>("[data-memory=pin]")!;
      height = pin.clientHeight;
      leg = -1;
      const ratio = Math.min(2, window.devicePixelRatio);
      canvas.width = canvas.clientWidth * ratio;
      canvas.height = canvas.clientHeight * ratio;
      // Half a pixel along, where the page has its lines
      pen.setTransform(ratio, 0, 0, ratio, ratio / 2, ratio / 2);
      fitted = VIEWS.map((wanted, i) => {
        const less = phone.matches ? GENTLE : 1;
        const view = { ...wanted, turn: wanted.turn * less, tip: wanted.tip * less, roll: wanted.roll * less, ...(phone.matches && i === LAST ? { wide: 18, high: 31.6 } : {}) };
        // Standing still: all of it, beside the words or on a phone under them
        if (!moving) return { ...view, size: phone.matches ? 0.38 : 0.29, side: phone.matches ? 0 : 3.6, down: 0, paper: { x: 0, y: 0, behind: 0 } };
        // On a phone, either way up, there is only room for what it looks at
        const without = (phone.matches || height < 480) && i < LAST ? VIEWS.map((_, card) => card).filter((card) => card !== i) : view.without;
        const { offsetTop: over, offsetHeight: tall } = words[i];
        const free = view.side === undefined || phone.matches;
        // What the words leave free, above or below them
        const [top, bottom] = !free ? [0, height] : over + tall / 2 < height / 2 ? [over + tall + 0.3 * ruled, height - 0.4 * ruled] : [0.8 * ruled, over - 0.3 * ruled];
        const size = Math.min(view.size, (0.97 * (bottom - top)) / (view.high * square), (0.95 * pin.clientWidth) / (view.wide * square));
        const down = free ? (top + bottom) / 2 / height - 0.5 : view.down!;
        // Looked at straight on, its lines are where the page's are: from the top at first, and from the foot at last
        const middle = (0.5 + down) * height;
        const y = i === 0 ? middle / ruled : i === LAST ? (middle - height) / ruled + 18 : view.y + 6;
        return { ...view, without, size, down, side: free ? 0 : view.side!, paper: { x: i === LAST ? 0 : view.x, y, behind: i === 0 || i === LAST ? 0 : 1 } };
      });
      laid = fitted.map((view, i) => {
        const word = words[i];
        const [left, top, wide, high] = [word.offsetLeft, word.offsetTop, word.offsetWidth / ruled, word.offsetHeight / ruled];
        const find = () => paperAt({ ...view, ...view.paper, near: 1 }, EYE, (left - across / 2 - view.side * ruled) / ruled + wide / 2, (top - (0.5 + view.down) * height) / ruled + high / 2);
        // The paper comes as near, or as far, as it takes to read them at their own size; a little less where they fill the screen
        const small = phone.matches || height < 480 ? 2 : 0;
        if (i > 0 && i < LAST) for (let k = 0; k < 8; k++) view.paper.behind += find()[2] + small;
        const [u, v] = find();
        // On whole squares of it
        return { u: Math.round(u - wide / 2), v: Math.round(v - high / 2), left, top };
      });
      show(moving ? Math.max(0, near) : LAST);
      if (!moving) words.forEach((word) => word.removeAttribute("style"));
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(stage.parentElement!);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const delta = Math.min(0.1, (now - last) / 1000);
      last = now;
      const { top, height: tall } = el.getBoundingClientRect();
      const along = Math.min(LAST, Math.max(0, -top / (SCREENS * height)));
      const step = Math.floor(along);
      const want = Math.min(LAST, step + smooth(part(along - step, STILL, 1)));
      // A beat behind the scroll, unless the visitor has jumped
      near = near < 0 || Math.abs(want - near) > 1.6 || top > height || top + tall < 0 ? want : near + (want - near) * (1 - Math.exp(-delta * 8));
      if (Math.abs(near - want) < 0.0005) near = want;
      if (near !== shown) show((shown = near));
    };
    const seen = new IntersectionObserver(
      ([{ isIntersecting }]) => {
        cancelAnimationFrame(raf);
        last = performance.now();
        if (isIntersecting && moving) raf = requestAnimationFrame(frame);
      },
      { rootMargin: "20% 0px" },
    );
    seen.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      watch.disconnect();
      seen.disconnect();
    };
  }, [moving]);

  /** To where the view stands still in that step. */
  const goTo = (step: number) => {
    const el = root.current!;
    const { clientHeight } = el.querySelector("[data-memory=pin]")!;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + (step + 0.2) * SCREENS * clientHeight, behavior: "smooth" });
  };

  return (
    <section ref={root} id={memory.id} tabIndex={-1} className={css.memory} aria-label="The OS" data-threads="#2a4bff" style={{ "--steps": LAST * SCREENS + 1 + REST } as CSSProperties}>
      <div className={css.memoryPin} data-memory="pin">
        <canvas className={css.ground} aria-hidden />
        <div className={css.lens} data-memory="lens" aria-hidden>
          <div className={css.stage} data-memory="stage">
            <div className={css.world} data-memory="world">
              {CARDS.map((Card, i) => {
                const { x, y, z } = PLACES[i];
                return (
                  <div key={i} className={css.hung} style={{ transform: `translate3d(calc(${x} * var(--q)), calc(${y} * var(--q)), calc(${z} * var(--q)))` }}>
                    <div className={css.table} data-memory="card">
                      <Card />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <div className={css.sheet}>
          {memory.steps.map(({ title, text, lines = 1 }, i) => {
            const { from, wide, down } = WORDS[i];
            return (
              <div key={title} className={`${css.words} ${css.room}`} data-memory="words" data-middle={wide > 6 ? "" : undefined} data-lines={lines} data-first={i ? undefined : ""} data-last={i === LAST ? "" : undefined} style={{ "--from": from, "--cols": wide, "--down": down } as CSSProperties}>
                <h2>
                  <Marked text={title} tone="green" />
                </h2>
                <p>
                  <Marked text={text} tone={i === 1 ? "yellow" : "pink"} />
                </p>
                {(i === 0 || i === LAST) && <Bar link={memory.more} wide={4} phone={5} />}
              </div>
            );
          })}
          <div className={css.names} data-on="no">
            {memory.steps.map(
              ({ name }, i) =>
                name && (
                  <button key={name} type="button" data-memory="name" onClick={() => goTo(i)}>
                    {name}
                  </button>
                ),
            )}
          </div>
        </div>
        {/* Red a little one way, blue the other */}
        <svg className={css.spoken} aria-hidden>
          <filter id="squares-lens" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
            {/* On the colour of the paper, so that what parts from it is the difference; then only where a card is */}
            <feFlood floodColor="#ffffff" result="paper" />
            <feComposite in="SourceGraphic" in2="paper" operator="over" result="laid" />
            <feColorMatrix in="laid" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" />
            <feOffset data-way="red" result="red" />
            <feColorMatrix in="laid" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" />
            <feOffset data-way="blue" result="blue" />
            <feColorMatrix in="laid" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" />
            <feBlend in2="red" mode="screen" />
            <feBlend in2="blue" mode="screen" result="parted" />
            <feOffset in="SourceAlpha" data-way="red" result="one" />
            <feOffset in="SourceAlpha" data-way="blue" result="other" />
            <feMerge result="where">
              <feMergeNode in="one" />
              <feMergeNode in="other" />
              <feMergeNode in="SourceAlpha" />
            </feMerge>
            <feComposite in="parted" in2="where" operator="in" result="there" />
            <feComposite data-way="fade" in="there" in2="SourceGraphic" operator="arithmetic" k1="0" k2="0" k3="1" k4="0" />
          </filter>
        </svg>
      </div>
    </section>
  );
}
