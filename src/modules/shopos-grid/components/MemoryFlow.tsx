"use client";

import { type CSSProperties, useRef, useState } from "react";

import { content } from "../content";
import { Orb } from "./Orb";
import { Silk } from "./Silk";
import { useProgress } from "./useProgress";

const t = content.memory;
const [brand, proof, craft, whole] = t.layers;

/** Where each step of the story starts, as a share of the scroll. */
const STEPS = [0.16, 0.4, 0.62, 0.84];
/** The first act (the model being built) takes this share of the scroll; the second act the rest. */
const ACT = 0.6;
/** Where the two steps of the second act start, as a share of the whole scroll. */
const LATER = [0.63, 0.76];
const AFTER = [
  { name: "One system", line: "Brand, memory, skills and routines stop being separate things. They run as one." },
  { name: "It compounds", line: "Every generation, every studio and every outcome goes back in. The next one starts ahead." },
];
/** What goes back in, and when (as a share of the second act) each sets off. */
const BACK = [
  { name: "A generation", at: 0.3 },
  { name: "A studio", at: 0.45 },
  { name: "An outcome", at: 0.6 },
];
const HUES = ["#6f8cff", "#f7a9c4", "#ffb27a", "#b9a3ff"];

/** One small glass object per pill (made in Sloosh, cut out of white): which file each name gets. */
const THING: Record<string, string> = {
  Language: "language",
  Context: "context",
  Sources: "sources",
  Memory: "memory",
  Skills: "skills",
  Workflows: "workflows",
  Routines: "routines",
  "A generation": "generation",
  "A studio": "studio",
  "An outcome": "outcome",
};
function Icon({ name }: { name: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- small cut-outs, sized by CSS
  return <img src={`/images/shopos-grid/objects/${THING[name] ?? "skills"}.webp`} alt="" width={216} height={216} loading="lazy" decoding="async" draggable={false} />;
}

/**
 * A sheet the story is drawn on: its size, the ring, and where each pill sits. On a wide screen the
 * pills stand to the left of the ring and their wires run across; on a phone they sit over and under
 * it and the wires run down and up.
 */
interface Sheet {
  id: "wide" | "tall";
  w: number;
  h: number;
  ring: { x: number; y: number; r: number };
  heads: [[number, number], [number, number]];
  brand: [number, number][];
  craft: [number, number][];
  /** A pill's width and height, then the width of a craft pill and of a row in the ring. */
  pill: [number, number];
  craftW: number;
  rowW: number;
  /** Where the orb, the name and the first row sit, and the step between rows. */
  orb: number;
  name: number;
  rows: [number, number];
  /** Where each thing that goes back in sets off from, and how far apart the growth rings are. */
  back: [number, number][];
  grow: number;
}

const WIDE: Sheet = {
  id: "wide",
  w: 1200,
  h: 700,
  ring: { x: 850, y: 350, r: 262 },
  heads: [[96, 92], [96, 368]],
  brand: [[96, 142], [96, 204], [96, 266]],
  craft: [[96, 418], [96, 480], [96, 542], [96, 604]],
  pill: [276, 50],
  craftW: 276,
  rowW: 276,
  orb: 186,
  name: 290,
  rows: [348, 58],
  back: [[250, 180], [205, 350], [250, 520]],
  grow: 22,
};
const TALL: Sheet = {
  id: "tall",
  w: 600,
  h: 900,
  ring: { x: 300, y: 428, r: 224 },
  heads: [[24, 36], [24, 712]],
  brand: [[24, 96], [212, 96], [400, 96]],
  // Two rows of two: the lower pair's wires run up behind the upper pair.
  craft: [[24, 774], [306, 774], [24, 842], [306, 842]],
  pill: [176, 56],
  craftW: 270,
  rowW: 264,
  orb: 264,
  name: 352,
  rows: [414, 68],
  back: [[104, 104], [300, 64], [496, 104]],
  grow: 21,
};

/** A soft S from a pill to the nearest side of the ring. */
function wire(sh: Sheet, [x, y]: [number, number], i: number, n: number) {
  const { ring } = sh;
  if (sh.id === "wide") {
    const from = x + sh.pill[0];
    const ty = ring.y + (i - (n - 1) / 2) * 16 + (y < ring.y ? -34 : 34);
    const tx = ring.x - Math.sqrt(ring.r ** 2 - (ty - ring.y) ** 2);
    const mid = (from + tx) / 2;
    return `M${from} ${y} C${mid} ${y} ${mid} ${ty} ${tx} ${ty}`;
  }
  const up = y < ring.y;
  const lower = !up && i > 1;
  const fx = up ? x + sh.pill[0] / 2 : x + sh.craftW / 2 + (lower ? 56 : -56);
  const fy = y + (up ? sh.pill[1] / 2 : -sh.pill[1] / 2);
  const tx = ring.x + (up ? (i - (n - 1) / 2) * 40 : ([-22, 22, -66, 66][i] ?? 0));
  const ty = ring.y + (up ? -1 : 1) * Math.sqrt(ring.r ** 2 - (tx - ring.x) ** 2);
  const mid = (fy + ty) / 2;
  return `M${fx} ${fy} C${fx} ${mid} ${tx} ${mid} ${tx} ${ty}`;
}

const at = (a: number, d = 0.05) => ({ "--a": a, "--d": d }) as CSSProperties;
/** The same for the second act, which reads --q. */
const act = (b: number, e = 0.1) => ({ "--b": b, "--e": e }) as CSSProperties;


/** The drawing itself, on one sheet. Every moving part reads --p from the pinned screen. */
function Stage({ sheet: sh, step }: { sheet: Sheet; step: number }) {
  const { ring } = sh;
  const pos = (x: number, y: number) => ({ left: `${(x / sh.w) * 100}%`, top: `${(y / sh.h) * 100}%` });
  const u = (n: number) => `${(n / sh.w) * 100}cqw`;
  return (
    <div
      className="sgm2-stage"
      data-sheet={sh.id}
      style={
        {
          "--ratio": `${sh.w} / ${sh.h}`,
          "--pw": u(sh.pill[0]),
          "--ph": u(sh.pill[1]),
          "--cw": u(sh.craftW),
          "--rw": u(sh.rowW),
          "--fs": u(sh.id === "wide" ? 19 : 22),
          "--hs": u(sh.id === "wide" ? 30 : 29),
          "--ox": `${(ring.x / sh.w - 0.5) * 100}%`,
          "--oy": `${(sh.orb / sh.h - 0.5) * 100}%`,
          "--o0": u(sh.id === "wide" ? 250 : 260),
          "--o1": u(sh.id === "wide" ? 96 : 84),
          "--rc": `${ring.x}px ${ring.y}px`,
          "--sx": u(sh.w / 2 - ring.x),
        } as CSSProperties
      }
    >
     <div className="sgm2-shift">
      <svg className="sgm2-wires" viewBox={`0 0 ${sh.w} ${sh.h}`} aria-hidden>
        <circle className="sgm2-ring" cx={ring.x} cy={ring.y} r={ring.r} pathLength={1} style={at(0.1, 0.12)} />
        {HUES.map((c, i) => (
          <circle
            key={c}
            className="sgm2-arc"
            cx={ring.x}
            cy={ring.y}
            r={ring.r}
            pathLength={1}
            stroke={c}
            style={{ ...at(0.42 + i * 0.07, 0.06), "--from": 0.06 + i * 0.25 } as CSSProperties}
          />
        ))}
        {sh.brand.map((xy, i) => (
          <g key={i} style={at(0.26 + i * 0.03, 0.1)}>
            <path className="sgm2-wire" d={wire(sh, xy, i, 3)} pathLength={1} />
            <path className="sgm2-pulse" d={wire(sh, xy, i, 3)} pathLength={1} style={{ "--i": i } as CSSProperties} />
          </g>
        ))}
        {sh.craft.map((xy, i) => (
          <g key={i} style={at(0.68 + i * 0.025, 0.1)}>
            <path className="sgm2-wire" d={wire(sh, xy, i, 4)} pathLength={1} />
            <path className="sgm2-pulse" d={wire(sh, xy, i, 4)} pathLength={1} style={{ "--i": i + 3 } as CSSProperties} />
          </g>
        ))}
      </svg>

      <b className="sgm2-head sgm2-in sgm2-out" style={{ ...pos(...sh.heads[0]), ...at(0.17) }}>
        {brand.name}
      </b>
      {brand.keys.map((k, i) => (
        <span key={k.name} className="sgm2-pill sgm2-in sgm2-out" style={{ ...pos(...sh.brand[i]), ...at(0.2 + i * 0.03) }}>
          <i data-k={i}>
            <Icon name={k.name} />
          </i>
          <b>{k.name}</b>
        </span>
      ))}
      <b className="sgm2-head sgm2-in sgm2-out" style={{ ...pos(...sh.heads[1]), ...at(0.62) }}>
        {craft.name}
      </b>
      {craft.keys.map((k, i) => (
        <span
          key={k.name}
          className="sgm2-pill sgm2-in sgm2-out"
          data-craft=""
          style={{ ...pos(...sh.craft[i]), ...at(0.64 + i * 0.025) }}
        >
          <i data-k={i + 1}>
            <Icon name={k.name} />
          </i>
          <b>{k.name}</b>
        </span>
      ))}

      <b className="sgm2-name sgm2-in" style={{ ...pos(ring.x, sh.name), ...at(0.24) }}>
        {step >= 3 ? whole.name : "Brand world model"}
      </b>
      {proof.keys.map((k, i) => (
        <span key={k.name} className="sgm2-row sgm2-in sgm2-out" style={{ ...pos(ring.x, sh.rows[0] + i * sh.rows[1]), ...at(0.41 + i * 0.06) }}>
          {k.name === "RL" ? "RL environment" : k.name}
          <i style={at(0.45 + i * 0.06, 0.03)}>
            <svg viewBox="0 0 16 16" aria-hidden>
              <path d="M4 8.4l2.6 2.6L12 5.6" />
            </svg>
          </i>
        </span>
      ))}

      {/* The second act. The ring fills with soft light; each thing that goes back in adds a band
          of light round it with a bead that keeps circling; then the orb comes forward and the
          night it brings covers the screen. */}
      <span className="sgm2-lens" style={{ ...pos(ring.x, ring.y), "--size": u(ring.r * 2) } as CSSProperties} />
      {BACK.map((b, i) => (
        <span
          key={b.name}
          className="sgm2-band"
          style={
            {
              ...pos(ring.x, ring.y),
              "--size": u((ring.r + sh.grow * (i + 1)) * 2),
              "--hue": HUES[i],
              "--i": i,
              ...act(b.at + 0.12, 0.1),
            } as CSSProperties
          }
        >
          <i />
        </span>
      ))}
      {BACK.map((b, i) => {
        const [x, y] = sh.back[i];
        const far = Math.hypot(x - ring.x, y - ring.y);
        const k = 1 - ring.r / far;
        return (
          <span
            key={b.name}
            className="sgm2-chip"
            style={{ ...pos(x, y), "--dx": u((ring.x - x) * k), "--dy": u((ring.y - y) * k), ...act(b.at, 0.14) } as CSSProperties}
          >
            <i data-k={i + 1}>
              <Icon name={b.name} />
            </i>
            <b>{b.name}</b>
          </span>
        );
      })}

      <span className="sgm2-flood" style={pos(ring.x, sh.orb)} />
      <Orb className="sgm2-orb" />
     </div>
    </div>
  );
}

/**
 * The brand's world model, told by the scroll. It starts as our orb alone. The orb moves aside and
 * a ring is drawn round it; what the brand is flows in along wires from the left; inside the ring
 * the work is measured, a check at a time; what it learns flows in under that; the ring turns, and
 * light runs along every wire. Then the second act: the parts are drawn into the ring and it stands
 * alone as one system, each thing made goes back in and adds a band of light to it, and at the
 * end the orb comes forward and takes the page into the night of the next section. The scroll is the playhead: every part reads one
 * number, --p, so it plays forward and back, frame by frame.
 */
export function MemoryFlow() {
  const [step, setStep] = useState(-1);
  const pin = useRef<HTMLDivElement>(null);
  const ref = useProgress<HTMLElement>((p) => {
    pin.current?.style.setProperty("--p", Math.min(1, p / ACT).toFixed(4));
    pin.current?.style.setProperty("--q", Math.max(0, (p - ACT) / (1 - ACT)).toFixed(4));
    let n = -1;
    for (let i = 0; i < STEPS.length; i++) if (p >= STEPS[i] * ACT) n = i;
    for (let i = 0; i < LATER.length; i++) if (p >= LATER[i]) n = STEPS.length + i;
    setStep(n);
  });
  const said = step < 0 ? null : step < STEPS.length ? t.layers[step] : AFTER[step - STEPS.length];

  return (
    <section className="sgm2" id="memory" ref={ref}>
      <div className="sgm2-pin" ref={pin} data-step={step} data-done={step >= 3 ? "" : undefined}>
        <h2 className="sgm2-title">{t.title}</h2>
        <Stage sheet={WIDE} step={step} />
        <Stage sheet={TALL} step={step} />
        <p className="sgm2-say" aria-live="polite">
          {said && (
            <span key={said.name}>
              <b>{said.name}.</b> {said.line}
            </span>
          )}
        </p>
        {/* The night the orb brings is the same silk the last sheet is made of. */}
        <Silk className="sgm2-silk" />
      </div>
    </section>
  );
}
