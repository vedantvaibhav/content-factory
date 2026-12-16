/*
 * "The internet is heading toward infinite content": hand-drawn scribbles of
 * everything competing for his eyes draw themselves around him, one after
 * another, like a pen; sparkles of glitter twinkle among them. They live
 * inside the hero film's box, in a square centred on him, so they shrink with
 * the film. data-on on the wrapper shows them; the parent fades them out.
 */

type Doodle = { x: number; y: number; r?: number; s?: number; lime?: boolean; d: string[]; dots?: [number, number][]; label?: string; sparkle?: boolean };

const STAR = "M0 -8 C1 -2 2 -1 8 0 C2 1 1 2 0 8 C-1 2 -2 1 -8 0 C-2 -1 -1 -2 0 -8Z";
const sparkle = (x: number, y: number, s: number, lime = false): Doodle => ({ x, y, s, lime, d: [STAR], sparkle: true });
// Glitter: four-point stars of a few sizes, kept off his face and phone.
const GLITTER: Doodle[] = [
  sparkle(33, 18, 0.65),
  sparkle(69, 47, 0.5, true),
  sparkle(90, 68, 0.75),
  sparkle(40, 25, 0.45, true),
  sparkle(62, 20, 0.7),
  sparkle(19, 45, 0.5),
  sparkle(72, 33, 0.4),
  sparkle(97, 44, 0.55, true),
  sparkle(4, 52, 0.7),
  sparkle(80, 10, 0.6),
  sparkle(18, 9, 0.5, true),
  sparkle(68, 84, 0.45),
  sparkle(24, 74, 0.6, true),
  sparkle(98, 22, 0.4),
  sparkle(2, 20, 0.55),
];

const DOODLES: Doodle[] = [
  // ∞ on the blank sign board
  { x: 50, y: 13, s: 1.7, lime: true, d: ["M-10 0 C-10 -6 -2 -6 0 0 C2 6 10 6 10 0 C10 -6 2 -6 0 0 C-2 6 -10 6 -10 0Z"] },
  // heart
  { x: 23, y: 31, r: -12, d: ["M0 4 C-2 -3 -10 -1 -7 5 C-5 9 -1 11 0 13 C1 11 5 9 7 5 C10 -1 2 -3 0 4Z"] },
  // like bubble
  { x: 79, y: 27, r: 6, s: 1.05, d: ["M-11 -8 H11 Q14 -8 14 -5 V4 Q14 7 11 7 H3 L0 11 L-3 7 H-11 Q-14 7 -14 4 V-5 Q-14 -8 -11 -8Z", "M-7 -1 C-8 -4 -11 -3 -10 -1 C-9 1 -7 2 -7 3 C-7 2 -5 1 -4 -1 C-3 -3 -6 -4 -7 -1Z"], label: "1.2k" },
  // play tile
  { x: 15, y: 56, r: 7, d: ["M-10 -7 H10 Q13 -7 13 -4 V4 Q13 7 10 7 H-10 Q-13 7 -13 4 V-4 Q-13 -7 -10 -7Z", "M-3 -3.5 L4 0 L-3 3.5Z"] },
  // chat bubble
  { x: 84, y: 49, r: -5, d: ["M-10 -6 Q-10 -9 -7 -9 H7 Q10 -9 10 -6 V2 Q10 5 7 5 H-2 L-7 9 L-6 5 H-7 Q-10 5 -10 2Z"], dots: [[-4, -2], [0, -2], [4, -2]] },
  // signal waves off his phone
  { x: 62, y: 38, r: 35, s: 0.85, lime: true, d: ["M-8 0 A11 11 0 0 1 8 0", "M-5 3 A6.5 6.5 0 0 1 5 3", "M-1.5 6 A2 2 0 0 1 1.5 6"] },
  // loop-de-loop arrow
  { x: 9, y: 88, s: 1.1, d: ["M-12 6 C-6 -8 4 10 6 -2 C7 -8 0 -8 2 -2 C4 4 10 2 12 -4", "M12 -4 L8 -3.5 M12 -4 L12.5 0"] },
  // music note
  { x: 88, y: 93, r: 8, d: ["M-3 6 A3 2.4 0 1 1 -3.01 6", "M0 6 V-8 L8 -10 V3", "M8 3 A3 2.4 0 1 1 7.99 3"] },
  // flame
  { x: 11, y: 36, s: 0.9, d: ["M0 10 C-7 10 -8 2 -4 -3 C-3 1 -1 1 -1 -2 C-1 -6 2 -9 3 -10 C3 -5 8 -2 7 4 C6 8 3 10 0 10Z"] },
  // eyes
  { x: 30, y: 63, r: -6, s: 0.9, d: ["M-9 0 A4 5.5 0 1 1 -1 0 A4 5.5 0 1 1 -9 0", "M1 0 A4 5.5 0 1 1 9 0 A4 5.5 0 1 1 1 0"], dots: [[-4, 1.5], [6, 1.5]] },
  // notification badge
  { x: 76, y: 60, d: ["M0 -8 A8 8 0 1 1 -0.01 -8"], label: "99+" },
  // smiley
  { x: 91, y: 33, s: 0.85, d: ["M0 -9 A9 9 0 1 1 -0.01 -9", "M-4.5 2.5 Q0 6.5 4.5 2.5"], dots: [[-3, -2.5], [3, -2.5]] },
  // hashtag
  { x: 9, y: 72, r: 10, s: 0.8, d: ["M-3 -8 L-5 8", "M4 -8 L2 8", "M-8 -3 H8", "M-9 3 H7"] },
  // cursor tap
  { x: 94, y: 80, r: -10, s: 0.85, d: ["M-4 -9 L-4 7 L0 3 L3 10 L6 9 L3 2 L8 2Z"] },
];

// Drawn in a loose order around him, glitter scattered between the scribbles.
const ALL: Doodle[] = DOODLES.flatMap((d, i) => [d, ...(GLITTER[i] ? [GLITTER[i]] : [])]).concat(GLITTER.slice(DOODLES.length));

export function Doodles({ refEl }: { refEl: (el: HTMLDivElement | null) => void }) {
  return (
    <div
      ref={refEl}
      data-on="false"
      aria-hidden="true"
      className="att-doodles pointer-events-none absolute inset-0 grid place-items-center [container-type:size]"
    >
      <svg
        viewBox="0 0 100 100"
        // --k thickens the pen on small screens, where the square is only a phone wide.
        className="aspect-square w-[min(100cqw,100cqh)] translate-y-[2%] overflow-visible [--k:1] [filter:drop-shadow(0_1px_1.5px_rgba(0,0,0,0.6))] max-sm:[--k:2.1]"
      >
        {ALL.map((g, i) => {
          const scale = (g.s ?? 1) * 0.42;
          return (
            <g
              key={i}
              transform={`translate(${g.x} ${g.y}) rotate(${g.r ?? 0}) scale(${scale})`}
              style={{ "--i": i, "--w": (0.38 / scale).toFixed(3) } as React.CSSProperties}
              className={g.lime ? "text-cf-lime" : "text-white"}
            >
              <g className="att-doodle">
                <g className={g.sparkle ? "att-sparkle" : undefined}>
                  {g.d.map((d, j) => (
                    <path
                      key={j}
                      d={d}
                      pathLength={1}
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="att-stroke"
                      style={{ "--j": j } as React.CSSProperties}
                    />
                  ))}
                  {g.dots?.map(([x, y], j) => <circle key={j} cx={x} cy={y} r={1.4} fill="currentColor" className="att-ink" />)}
                  {g.label && (
                    <text x={g.d.length > 1 ? 3 : 0} y={g.d.length > 1 ? -1 : 2.5} textAnchor="middle" fontSize={g.label.length > 3 ? 6 : 7} fontWeight={700} fill="currentColor" className="att-ink font-sans">
                      {g.label}
                    </text>
                  )}
                </g>
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
