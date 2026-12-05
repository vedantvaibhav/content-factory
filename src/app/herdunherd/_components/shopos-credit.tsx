import type { CSSProperties } from "react";

/**
 * "A product of ShopOS Labs": the ShopOS logo over a pixel loading bar. The blocky segments fill
 * one by one each time the footer opens (.site-footer.is-open), then the caption signs off with
 * the logo.
 * All the motion is CSS.
 */

const SHOPOS_URL = "https://shopos.ai";
const SEGMENTS = 18;

export function ShopOSCredit() {
  return (
    <a className="labs-credit" href={SHOPOS_URL} aria-label="A product of ShopOS Labs">
      <span className="head" aria-hidden="true">
        <span className="shopos" />
        <b>Labs</b>
        <span className="pct">100%</span>
      </span>
      <span className="bar" aria-hidden="true">
        {Array.from({ length: SEGMENTS }, (_, i) => (
          <i key={i} style={{ "--i": i } as CSSProperties} />
        ))}
      </span>
      <span className="state" aria-hidden="true">
        <span className="busy">Building at ShopOS Labs…</span>
        <span className="done">A product of <span className="shopos" /> Labs</span>
      </span>
    </a>
  );
}
