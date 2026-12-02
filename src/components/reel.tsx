import type { Reel as ReelData, ReelStyle } from "@/content/home";
import s from "./reel.module.css";

const COIN = [
  "....oooo....",
  "..ooyyyyoo..",
  ".oyhyyyyydo.",
  ".ohyyyyyydo.",
  "ohyyydyyyydo",
  "ohyyydyyyydo",
  "ohyyydyyyydo",
  "ohyyydyyyydo",
  ".ohyyyyyydo.",
  ".oyyyyyyddo.",
  "..oodddddo..",
  "....oooo....",
];
const COIN_COLORS: Record<string, string> = {
  o: "#5c3a00",
  y: "#ffcc33",
  h: "#fff3b0",
  d: "#d98e10",
};

function Art({ style }: { style: ReelStyle }) {
  switch (style) {
    case "moon":
      return (
        <div className={`${s.art} ${s.moonBg}`}>
          <div className={s.stars} />
          <div className={s.moon} />
          <div className={s.city} />
        </div>
      );
    case "paper":
      return (
        <div className={`${s.art} ${s.paperBg}`}>
          <div className={s.paperSun} />
          <div className={`${s.wave} ${s.wave1}`} />
          <div className={`${s.wave} ${s.wave2}`} />
          <div className={`${s.wave} ${s.wave3}`} />
        </div>
      );
    case "pixel":
      return (
        <div className={`${s.art} ${s.pixelBg}`}>
          <svg viewBox="0 0 12 12" className={s.pixelCoin}>
            {COIN.flatMap((row, y) =>
              [...row].map((c, x) =>
                c === "." ? null : (
                  <rect
                    key={`${x}-${y}`}
                    x={x}
                    y={y}
                    width="1"
                    height="1"
                    fill={COIN_COLORS[c]}
                  />
                ),
              ),
            )}
          </svg>
          <div className={s.pixelGround} />
        </div>
      );
    case "hud":
      return (
        <div className={`${s.art} ${s.hudBg}`}>
          <div className={s.readout}>
            Line speed 240/min
            <br />
            Temp 21.4°C
            <br />
            Shift 03
          </div>
          <div className={s.reticle} />
          <div className={s.hudGrid} />
          <div className={s.scan} />
        </div>
      );
    case "clay":
      return (
        <div className={`${s.art} ${s.clayBg}`}>
          <div className={s.blob} />
          <div className={s.glass}>
            <div className={s.water} />
            <div className={`${s.cube} ${s.cube1}`} />
            <div className={`${s.cube} ${s.cube2}`} />
          </div>
        </div>
      );
    case "type":
      return (
        <div className={`${s.art} ${s.typeBg}`}>
          <span className={s.word}>Stop</span>
          <span className={`${s.word} ${s.wordOutline}`}>Scroll</span>
          <span className={s.word}>Stop</span>
          <span
            className={`${s.word} ${s.wordOutline}`}
            style={{ animationDelay: "-0.9s" }}
          >
            Scroll
          </span>
        </div>
      );
    case "spotlight":
      return (
        <div className={`${s.art} ${s.spotBg}`}>
          <div className={s.cone} />
          <div className={s.plinth} />
          <div className={s.bottle} />
          <div className={s.dust} />
        </div>
      );
    case "data":
      return (
        <div className={`${s.art} ${s.dataBg}`}>
          <div className={s.bigNum}>1%</div>
          <div className={s.bars}>
            {[40, 65, 50, 80, 100].map((h, i) => (
              <div
                key={i}
                className={s.bar}
                style={{ height: `${h}%`, animationDelay: `${i * -0.4}s` }}
              />
            ))}
          </div>
        </div>
      );
  }
}

function Caption({ hook, highlight }: { hook: string; highlight: string }) {
  const i = hook.indexOf(highlight);
  if (i === -1) return <>{hook}</>;
  return (
    <>
      {hook.slice(0, i)}
      <span className={s.hl}>{highlight}</span>
      {hook.slice(i + highlight.length)}
    </>
  );
}

export function Reel({
  reel,
  className = "",
  showMeta = true,
}: {
  reel: ReelData;
  className?: string;
  showMeta?: boolean;
}) {
  return (
    <div
      role="img"
      aria-label={`${reel.styleName} example: ${reel.hook}`}
      className={`${s.frame} ${className}`}
    >
      <Art style={reel.style} />
      <div className={s.shade} />
      <span className={s.chip}>{reel.styleName}</span>
      <p className={s.caption}>
        <Caption hook={reel.hook} highlight={reel.highlight} />
      </p>
      {showMeta && (
        <div className={s.meta}>
          <span>▶ {reel.views}</span>
          <span>♥ {reel.likes}</span>
        </div>
      )}
    </div>
  );
}
