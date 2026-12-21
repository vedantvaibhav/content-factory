"use client";

import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { BAR, BARS, BELT, BIN, BOARD, cam, COPIER, PUSHER, SCANNER, SCORES, SHELF, STOPS, STOPS_TALL, WORLD } from "./floor-plan";
import { clamp, lerp, ramp, useFrame } from "./frame";
import { Headline } from "./headline";
import { boxPaths, INK } from "./iso";
import { byId, RATIO } from "./pieces";
import { Slab } from "./slab";
import s from "./factory.module.css";

const STEPS = [
  { name: "Posted", text: "Every piece goes live at the hour people are there." },
  { name: "Measured", text: "We watch what the algorithm pushes, and which posts it leaves behind." },
  { name: "Learned", text: "Every post gets a score. The good ones move on. The rest come off the line." },
  { name: "Made again", text: "The winner goes back in, and comes out as new posts." },
];

/** Posts stand upright on the belt, this tall. */
const TALL = 236;
const sized = (id: string, h = TALL): [number, number] => [Math.round(Math.min(300, h * RATIO[byId[id].ratio])), Math.round(Math.min(300, h * RATIO[byId[id].ratio]) / RATIO[byId[id].ratio])];

/** Along the first stretch: every second post is a winner, and the three of them come round twice, far apart. */
const FIRST = ["hushel-post", "zubbo-pour", "norrow-detail", "zubbo-ad", "blipo-loud", "zubbo-carousel", "ovvie-carousel", "zubbo-pour", "norrow-ad", "zubbo-ad", "hushel-ugc", "zubbo-carousel"];
/** One winner, so that what goes into the copier is what comes out of it. */
const wins = (id: string) => id.startsWith("zubbo");
/** What a winner comes back as: five new posts for the same sauce, none of which went in. */
const AGAIN = ["zubbo-fries", "zubbo-night", "zubbo-ugc", "zubbo-toast", "zubbo-thumb"];
const ON_SHELF = [
  ["ovvie-ugc", "norrow-ad", "hushel-ad", "zubbo-ugc"],
  ["blipo-ugc", "ovvie-ad", "norrow-walk", "ovvie-carousel"],
];

/** Units a second along the belt. */
const SPEED = 70;
/** A stretch of belt and where each post starts on it, with the same space between any two. */
const stretch = (ids: string[], from: number, to: number) => {
  const sizes = ids.map((id) => sized(id));
  const space = (to - from - sizes.reduce((sum, [w]) => sum + w, 0)) / ids.length;
  const at = sizes.map((_, n) => sizes.slice(0, n).reduce((sum, [w]) => sum + w + space, 0));
  return { sizes, left: (n: number, moved: number) => from + ((at[n] + moved) % (to - from)) };
};
// Both ends are inside a machine or off the screen, so nothing is seen to start or stop.
const A = stretch(FIRST, BELT.from, COPIER.x + 10);
const B = stretch(AGAIN, COPIER.x + COPIER.w - 310, BELT.to - 200);
const FACE = cam.basis("front");
const DEEP = BELT.y + BELT.width / 2 + 10;
const REST = DEEP - PUSHER.y;

/** Puts a post's top left corner at x, y, z, and cuts away what is inside a machine or under the floor of the bin. */
const place = (el: HTMLElement, [w, h]: [number, number], x: number, y: number, z: number) => {
  const [px, py] = cam.at(x, y, z);
  el.style.transform = `translate3d(${px}px,${py}px,0) matrix(${FACE},0,0)`;
  let left = 0;
  let right = 0;
  for (const m of [SCANNER, COPIER]) {
    const end = m.x + m.w;
    if (x < end && x + w > end) left = end - x;
    else if (x < m.x && x + w > m.x) right = x + w - m.x;
    else if (x >= m.x && x + w <= end) left = w;
  }
  const under = Math.max(0, 10 - (z - h));
  el.style.visibility = left >= w || under >= h ? "hidden" : "";
  el.style.clipPath = left || right || under ? `inset(-20px ${right || -20}px ${under || -4}px ${left || -4}px)` : "";
};

/** The pusher's rod and pad, reaching `e` units out from its housing. */
const armPaths = (e: number) => [
  ...boxPaths(cam, PUSHER.x + PUSHER.w / 2 - 13, PUSHER.y, PUSHER.z - PUSHER.h / 2 - 13, 26, Math.max(1, e - 22), 26),
  ...boxPaths(cam, PUSHER.x, PUSHER.y + Math.max(0, e - 22), PUSHER.z - PUSHER.h, PUSHER.w, 22, PUSHER.h),
];
const ARM_FILL = ["#ffffff", "#f6f7f1", "#e9ebe1", "#e7ff07", "#e7ff07", "#c4d800"];

const Post = ({ id, ...rest }: { id: string; size: [number, number]; innerRef?: (el: HTMLDivElement | null) => void; style?: CSSProperties }) => (
  <Slab piece={{ ...byId[id], video: undefined }} sizes="(max-width: 767px) 110px, 200px" {...rest} />
);

/** The floor fills the screen while the page scrolls four screens; the camera slides from stop to stop. */
export function Floor({ back, front }: { back: ReactNode; front: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const first = useRef<(HTMLDivElement | null)[]>([]);
  const again = useRef<(HTMLDivElement | null)[]>([]);
  const bars = useRef<(SVGGElement | null)[]>([]);
  const arm = useRef<SVGGElement>(null);
  const scores = useRef<(HTMLElement | null)[]>([]);
  const [step, setStep] = useState(0);

  useFrame(
    ref,
    ({ progress, top, time, width, still }) => {
      const at = progress * STOPS.length - 0.5;
      const i = clamp(Math.floor(at), 0, STOPS.length - 2);
      // Rests a little at each stop, and drifts in between.
      const raw = clamp(at - i);
      const t = lerp(raw, ramp(raw, 0, 1), 0.55);
      const tall = width < 768;
      const stops = tall ? STOPS_TALL : STOPS;
      const look = [0, 1, 2].map((k) => lerp(stops[i][k], stops[i + 1][k], t)) as [number, number, number];
      const k = (tall ? 0.56 : clamp(width / 1440, 0.72, 1.35)) * lerp(stops[i][3], stops[i + 1][3], t);
      const [x, y] = cam.at(...look);
      const screen = window.innerHeight;
      if (world.current) world.current.style.transform = `translate3d(${width * (tall ? 0.5 : 0.48) - x * k}px,${screen * (tall ? 0.44 : 0.46) - y * k}px,0) scale(${k})`;
      const now = Math.min(STEPS.length - 1, Math.floor(progress * STEPS.length));
      setStep((was) => (was === now ? was : now));

      const moved = still ? 260 : time * SPEED + (progress + (1 - top) * 0.02) * 900;
      let reach = 0;
      first.current.forEach((el, n) => {
        if (!el) return;
        const size = A.sizes[n];
        const [w, h] = size;
        const x = A.left(n, moved);
        // What did not work stops at the third stop; the arm comes out, pushes it off, and it drops in the bin.
        const out = wins(FIRST[n]) ? 0 : clamp((x + w / 2 - PUSHER.x + 30) / 200);
        const push = ramp(out, 0.2, 0.55);
        const fall = ramp(out, 0.55, 1);
        reach = Math.max(reach, (ramp(out, 0, 0.2) * REST + push * 115) * (1 - ramp(out, 0.6, 0.95)));
        place(el, size, out > 0 ? lerp(x, PUSHER.x + 35 - w / 2, ramp(out, 0, 0.2)) : x, DEEP + push * 135 + fall * (BIN.y + BIN.d / 2 - DEEP - 135), BELT.z + h - fall * (BELT.z + h - 10));
        el.style.zIndex = out > 0.2 ? "1" : "0";
        // Pushed off the line, it goes back to ink on its way into the bin.
        const state = out > 0.3 ? "stopped" : "post";
        if (el.dataset.state !== state) el.dataset.state = state;
        if (out >= 1) el.style.visibility = "hidden";
      });
      again.current.forEach((el, n) => {
        if (el) place(el, B.sizes[n], B.left(n, moved), DEEP, BELT.z + B.sizes[n][1]);
      });
      const a = arm.current;
      const e = String(Math.round(reach));
      if (a && a.dataset.e !== e) {
        a.dataset.e = e;
        armPaths(+e).forEach((d, f) => a.children[f].setAttribute("d", d));
      }

      const two = still ? 1 : ramp(progress, 0.16, 0.42);
      bars.current.forEach((g, n) => {
        if (!g) return;
        const b = BARS[n];
        const h = Math.round(b.h * (0.08 + 0.92 * ramp(two, (n % 5) * 0.07, (n % 5) * 0.07 + 0.6)));
        if (g.dataset.h === String(h)) return;
        g.dataset.h = String(h);
        boxPaths(cam, b.x, b.y, 20, BAR, BAR, h).forEach((d, f) => g.children[f].setAttribute("d", d));
      });
      const three = still ? 1 : ramp(progress, 0.42, 0.6);
      scores.current.forEach((el, n) => {
        if (el) el.style.transform = `scaleX(${SCORES[n][1] * ramp(three, n * 0.08, n * 0.08 + 0.55)})`;
      });
    },
    { pinned: true },
  );

  const jump = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const span = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + (span * (i + 0.5)) / STEPS.length });
  };

  return (
    <div ref={ref} className={s.floor}>
      <div className={s.floorPin}>
        <div ref={world} className={s.world} style={{ width: WORLD.w, height: WORLD.h }} aria-hidden="true">
          {back}
          {/* The bars behind the scanner grow as you reach them. */}
          <svg viewBox={`0 0 ${WORLD.w} ${WORLD.h}`} width={WORLD.w} height={WORLD.h} className={s.floorArt}>
            <g stroke={INK} strokeWidth={2} strokeLinejoin="round">
              {BARS.map((b, i) => (
                <g key={i} ref={(el) => void (bars.current[i] = el)}>
                  {boxPaths(cam, b.x, b.y, 20, BAR, BAR, b.h).map((d, f) => (
                    <path key={f} d={d} fill={(b.tone === "lime" ? ["#e7ff07", "#dbf200", "#c4d800"] : ["#ffffff", "#f6f7f1", "#e9ebe1"])[f]} />
                  ))}
                </g>
              ))}
              <g ref={arm}>
                {armPaths(0).map((d, f) => (
                  <path key={f} d={d} fill={ARM_FILL[f]} />
                ))}
              </g>
            </g>
          </svg>
          <div className={s.board} style={{ width: BOARD.w, height: BOARD.h, transform: cam.matrix("front", BOARD.x, BOARD.y, BOARD.z) }}>
            {SCORES.map(([name], i) => (
              <div key={name} className={s.score}>
                <b ref={(el) => void (scores.current[i] = el)} />
                <span>{name}</span>
              </div>
            ))}
          </div>
          {ON_SHELF.map((row, r) =>
            row.map((id, i) => {
              const [w, h] = sized(id, 226);
              const x = SHELF.x + 34 + i * 226 + (190 - w) / 2;
              const [px, py] = cam.at(x, SHELF.y + SHELF.d - 34, SHELF.rows[r] + 18 + h);
              return <Post key={id} id={id} size={[w, h]} style={{ transform: `translate3d(${px}px,${py}px,0) matrix(${FACE},0,0)` }} />;
            }),
          )}
          {FIRST.map((id, i) => (
            <Post key={i} id={id} size={A.sizes[i]} innerRef={(el) => void (first.current[i] = el)} />
          ))}
          {AGAIN.map((id, i) => (
            <Post key={id} id={id} size={B.sizes[i]} innerRef={(el) => void (again.current[i] = el)} />
          ))}
          {front}
        </div>

        <div className={s.floorHead}>
          <Headline id="learns-title" parts={[{ tag: "It learns what", tone: "lime" }, { br: true }, { tag: "the algorithm rewards", tone: "white" }]} />
        </div>

        <div className={s.stepCard}>
          <div className={s.stepText}>
            {STEPS.map((x, i) => (
              <div key={x.name} data-on={i === step}>
                <h3>{x.name}</h3>
                <p>{x.text}</p>
              </div>
            ))}
          </div>
          <div className={s.stepDots}>
            {STEPS.map((x, i) => (
              <button key={x.name} type="button" className={s.dot} data-state={i === step ? "on" : i < step ? "done" : "next"} aria-label={`Go to ${x.name}`} aria-current={i === step} onClick={() => jump(i)}>
                <span className={s.dotShape}>{i === step && <span className={s.dotFull} />}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
