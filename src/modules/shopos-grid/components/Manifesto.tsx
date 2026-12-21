"use client";

import {
  type CSSProperties,
  Fragment,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { content, patches } from "../content";
import { Glass } from "./Glass";
import { Rays } from "./Rays";
import { useProgress } from "./useProgress";

/** How far the page scrolls, in screens, for each step. */
const STEP = 0.6;

/** The steps, in order: each reads a line, and the roles line holds for a few. */
const t = content.manifesto;
const ROLES_AT = t.lines.findIndex((l) => l.includes("{role}"));
const ROLES_HOLD = 3;
const STEPS = t.lines.flatMap((_, line) =>
  Array.from({ length: line === ROLES_AT ? ROLES_HOLD : 1 }, () => line),
);
/** How long each role stays, in ms, before the next turns over on its own. */
const TURN = 2600;

/** What pops up round a line while it is read: the studios' patches, work they made, felt objects. */
type Pop = { role?: number; src: string; at: [number, number]; phone: [number, number]; w: number; turn: number; card?: boolean };
const POPS: Record<number, Pop[]> = {
  1: patches.map((p, i) => ({
    src: p.src,
    w: p.wide ? 190 : 120,
    turn: p.turn,
    at: ([[12, 22], [20, 78], [86, 20], [8, 52], [91, 56], [79, 84]] as [number, number][])[i],
    phone: ([[15, 14], [21, 84], [85, 14], [50, 15], [50, 94], [79, 84]] as [number, number][])[i],
  })),
  2: (
    [
      ["cosmix", [13, 24], [15, 12], -6],
      ["petsy", [87, 28], [84, 13], 5],
      ["myavni", [10, 74], [18, 88], 4],
      ["oddgiraffe", [89, 76], [82, 87], -5],
    ] as [string, [number, number], [number, number], number][]
  ).map(([id, at, phone, turn]) => ({
    src: `/images/shopos-grid/manifesto/${id}.jpg`,
    at,
    phone,
    turn,
    w: 190,
    card: true,
  })),
  // Two felt objects for each role, turning in from either side, never in the same spots twice running.
  [ROLES_AT]: t.roles.flatMap(({ art }, role) =>
    art.map((name, i) => {
      const left = i === 0;
      const high = (role + i) % 2 === 0;
      return {
        role,
        src: `/images/shopos-grid/roles/${name}.webp`,
        w: 170,
        turn: left ? -7 : 7,
        at: [left ? 17 : 83, high ? 34 : 64] as [number, number],
        phone: [left ? 26 : 74, left ? 20 : 82] as [number, number],
      };
    }),
  ),
};

/** Where each line's own step starts, and how its words fill in over the scroll, in steps. */
const START = t.lines.map((_, i) => STEPS.indexOf(i));
const FILL = 0.75;
const LEAD = 0.3;

/** Text with each word in its own span, so it can turn from grey to black by itself. */
function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\s+)/).map((w, i) =>
        i % 2 || !w ? (
          w
        ) : (
          <span key={i} className="sgx-w">
            {w}
          </span>
        ),
      )}
    </>
  );
}

/** A line, with its *starred* words under the pen: a marker stroke, or on the last line a circle. */
function Line({ text, circle = false }: { text: string; circle?: boolean }) {
  const parts = text.split(/\*(.+?)\*/);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 ? (
          <span key={i} className="sgx-pen" data-circle={circle ? "" : undefined}>
            <Words text={part} />
            {circle && (
              <svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden>
                <path
                  pathLength={1}
                  d="M150 8C110 -2 30 2 10 22C-4 40 40 58 104 56C170 54 204 40 194 22C186 8 140 4 96 8"
                />
              </svg>
            )}
          </span>
        ) : (
          <Words key={i} text={part} />
        ),
      )}
    </>
  );
}

/** One word of the roles line, its letters flipping in one after another like a station board. */
function Flip({ word, ink }: { word: string; ink: string }) {
  return (
    <span className="sgx-flip" style={{ color: ink }}>
      {[...word].map((ch, i) => (
        <span key={i} style={{ "--i": i } as CSSProperties}>
          {ch}
        </span>
      ))}
    </span>
  );
}

/**
 * The role in the last line. Its box is as wide as the word that is up and glides to the next
 * word's width, so the rest of the sentence slides along instead of jumping.
 */
function Role({ at }: { at: number }) {
  const box = useRef<HTMLSpanElement>(null);
  const sizes = useRef<HTMLSpanElement>(null);
  const fit = useRef(() => {});
  useLayoutEffect(() => {
    fit.current = () => {
      const word = sizes.current?.children[at] as HTMLElement | undefined;
      if (word) box.current?.style.setProperty("width", `${word.offsetWidth}px`);
    };
    fit.current();
  }, [at]);
  // The words change size with the screen, so the box is fitted again when they do.
  useEffect(() => {
    if (!sizes.current) return;
    const ro = new ResizeObserver(() => fit.current());
    ro.observe(sizes.current);
    return () => ro.disconnect();
  }, []);
  const { word, ink } = t.roles[at];
  return (
    <span className="sgx-role sgx-w" ref={box}>
      <span className="sgx-sizes" ref={sizes}>
        {t.roles.map((r) => (
          <span key={r.word}>{r.word}</span>
        ))}
      </span>
      <Flip key={at} word={word} ink={ink} />
    </span>
  );
}

/**
 * The manifesto. Its white comes up after the black as the black came up after the hero, with
 * every line on it already, in grey; then it is held while the page scrolls, and the words turn
 * black one after another as they are read (as the big paragraphs on Apple's product pages do).
 * The same flat felt as the hero's pops up round the line being read, the roles line flips through
 * its words by itself (21st.dev's flip words) with two felt objects for each, and the pen circles
 * "magical" (21st.dev's doodle highlight).
 */
export function Manifesto() {
  const [line, setLine] = useState(0);
  const [role, setRole] = useState(0);
  const track = useRef<HTMLDivElement>(null);

  const ref = useProgress<HTMLElement>((_, into, screen, top) => {
    setLine(STEPS[Math.min(STEPS.length - 1, Math.floor(into / screen / STEP))]);
    // How far along, in steps; below zero while the sheet is still coming up, when the first line fills.
    const at = (top > 0 ? -top : into) / screen / STEP;
    [...(track.current?.children ?? [])].forEach((el, i) => {
      const words = el.querySelectorAll(".sgx-w");
      const from = i ? START[i] - LEAD : -1.1;
      const lit = Math.round(Math.min(1, Math.max(0, (at - from) / FILL)) * words.length);
      words.forEach((w, k) => w.toggleAttribute("data-lit", k < lit));
    });
  });

  // While the last line is read, its role turns over by itself, round and round.
  const turning = line === ROLES_AT;
  useEffect(() => {
    if (!turning) return;
    const id = setInterval(() => setRole((r) => (r + 1) % t.roles.length), TURN);
    return () => {
      clearInterval(id);
      setRole(0);
    };
  }, [turning]);

  // The roles line is one sentence with the role that is up now set into it.
  const said: ReactNode[] = t.lines.map((text, i) => {
    if (i !== ROLES_AT) return <Line key={i} text={text} />;
    const [before, after] = text.split("{role}");
    return (
      <Fragment key={i}>
        <Words text={before} />
        <Role at={role} />
        <Line text={after} circle />
      </Fragment>
    );
  });

  return (
    <section
      className="sgx"
      id="manifesto"
      ref={ref}
      style={{ "--steps": STEPS.length, "--step": STEP } as CSSProperties}
    >
      <p className="sg-sr">
        {t.lines.map((l) => l.replace("{role}", t.roles.map((r) => r.word).join(", ")).replaceAll("*", "")).join(" ")}
      </p>
      <div className="sgx-pin" data-late={turning ? "" : undefined} aria-hidden>
        <Rays className="sgx-light" />
        <span className="sgx-grey" />
        {Object.entries(POPS).map(([k, pops]) =>
          pops.map((p, i) => (
            <span
              key={`${k}-${i}`}
              className="sgx-pop"
              data-card={p.card ? "" : undefined}
              data-role={p.role !== undefined ? "" : undefined}
              data-on={
                (p.role === undefined ? Number(k) === line : turning && p.role === role) ? "" : undefined
              }
              style={
                {
                  "--x": `${p.at[0]}%`,
                  "--y": `${p.at[1]}%`,
                  "--mx": `${p.phone[0]}%`,
                  "--my": `${p.phone[1]}%`,
                  "--pw": `${p.w}px`,
                  "--turn": `${p.turn}deg`,
                  // Each role's two pieces count from the start, so every role comes in as quickly.
                  "--i": p.role === undefined ? i : i % 2,
                } as CSSProperties
              }
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- small art round the text */}
              <img src={p.src} alt="" loading="lazy" decoding="async" />
              {!p.card && <Glass />}
            </span>
          )),
        )}
        <div className="sgx-view">
          <div className="sgx-track" ref={track}>
            {said.map((node, i) => (
              <p
                key={i}
                className="sgx-line"
                data-now={i === line ? "" : undefined}
                data-read={i < line ? "" : undefined}
              >
                {node}
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
