"use client";

import { useEffect, type RefObject } from "react";

/**
 * Liquid glass for one control. The page behind it is bent at the rim the way a thick lens bends it,
 * with red, green and blue bent by slightly different amounts so the rim carries a thin rainbow.
 *
 * How: a small picture the size of the control says, for each point, how far to look sideways (red)
 * and up or down (green). It is flat in the middle and steep at the rim. An SVG filter reads the page
 * through it three times, once per colour, and the control uses that filter as its backdrop.
 *
 * Only Chromium runs an SVG filter as a backdrop. Everywhere else the control keeps the plain blur
 * from `.sg-lq` in the stylesheet, which is why that rule comes first and this one is set inline.
 */

const NS = "http://www.w3.org/2000/svg";
let count = 0;

/** One hidden svg holds every control's filter. */
function shelf(): SVGDefsElement {
  let svg = document.getElementById("sg-liquid") as SVGSVGElement | null;
  if (!svg) {
    svg = document.createElementNS(NS, "svg");
    svg.id = "sg-liquid";
    svg.setAttribute("aria-hidden", "true");
    svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
    svg.appendChild(document.createElementNS(NS, "defs"));
    document.body.appendChild(svg);
  }
  return svg.firstChild as SVGDefsElement;
}

/** The lens as a picture: neutral grey where the glass is flat, pushed toward the middle at the rim. */
function lens(w: number, h: number, r: number, rim: number): string {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  if (!g) return "";
  const img = g.createImageData(w, h);
  const hx = w / 2 - r;
  const hy = h / 2 - r;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const px = x + 0.5 - w / 2;
      const py = y + 0.5 - h / 2;
      const qx = Math.abs(px) - hx;
      const qy = Math.abs(py) - hy;
      // How far inside the rounded edge this point is, and which way the edge faces here.
      let nx = 0;
      let ny = 0;
      let d: number;
      if (qx > 0 && qy > 0) {
        const len = Math.hypot(qx, qy) || 1;
        d = r - len;
        nx = (qx / len) * Math.sign(px);
        ny = (qy / len) * Math.sign(py);
      } else if (qx > qy) {
        d = r - qx;
        nx = Math.sign(px);
      } else {
        d = r - qy;
        ny = Math.sign(py);
      }
      const t = Math.min(1, Math.max(0, 1 - d / rim));
      const bend = t * t * (3 - 2 * t) * t;
      const i = (y * w + x) * 4;
      img.data[i] = 128 - nx * bend * 127;
      img.data[i + 1] = 128 - ny * bend * 127;
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return c.toDataURL("image/png");
}

const ONLY = {
  r: "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0",
  g: "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0",
  b: "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0",
};

export function useLiquid(ref: RefObject<HTMLElement | null>, soften = 2) {
  useEffect(() => {
    const el = ref.current;
    // Chromium only: the others would drop the whole backdrop if handed a filter they cannot run.
    if (!el || !("chrome" in window) || !CSS.supports("backdrop-filter", "url(#a)")) return;
    const id = `sg-lq-${++count}`;
    const defs = shelf();
    let filter: SVGFilterElement | null = null;
    let last = "";

    const build = () => {
      const w = Math.round(el.offsetWidth);
      const h = Math.round(el.offsetHeight);
      if (w < 8 || h < 8 || last === `${w}x${h}`) return;
      last = `${w}x${h}`;
      const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || h / 2, w / 2, h / 2);
      const rim = Math.max(6, Math.min(h * 0.46, 26));
      const map = lens(w, h, r, rim);
      if (!map) return;
      const s = rim * 2.6;
      filter?.remove();
      filter = document.createElementNS(NS, "filter");
      filter.id = id;
      for (const [k, v] of Object.entries({
        x: 0, y: 0, width: w, height: h,
        filterUnits: "userSpaceOnUse", primitiveUnits: "userSpaceOnUse", "color-interpolation-filters": "sRGB",
      })) filter.setAttribute(k, String(v));
      const pass = (k: "r" | "g" | "b", scale: number) =>
        `<feDisplacementMap in="SourceGraphic" in2="m" scale="${scale.toFixed(1)}" xChannelSelector="R" yChannelSelector="G"/>` +
        `<feColorMatrix values="${ONLY[k]}" result="${k}"/>`;
      filter.innerHTML =
        `<feImage href="${map}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/>` +
        pass("r", s) + pass("g", s * 0.9) + pass("b", s * 0.8) +
        `<feBlend in="r" in2="g" mode="screen" result="rg"/><feBlend in="rg" in2="b" mode="screen"/>`;
      defs.appendChild(filter);
      el.style.setProperty("backdrop-filter", `blur(${soften}px) saturate(1.7) url(#${id})`);
    };

    build();
    const watch = new ResizeObserver(build);
    watch.observe(el);
    return () => {
      watch.disconnect();
      filter?.remove();
      el.style.removeProperty("backdrop-filter");
    };
  }, [ref, soften]);
}
