"use client";

import { useEffect, useRef } from "react";

import css from "./squares.module.css";

/*
 * Loose threads of flat colour down both edges of the page, instead of darkness: they slip a step as the page scrolls,
 * reach out to a pointer that comes near, and rest. The way the tiles are stacked is after Datamosh Transition in
 * RamaHerbin/fancy-ui, MIT License, Copyright (c) 2025 RamaHerbin.
 */

const COLOURS = ["#ff5a00", "#ffcf24", "#ff86bb", "#ff5a00", "#7cbcff", "#2a4bff", "#ffcf24", "#0fae62", "#ff86bb", "#2a4bff", "#7cbcff", "#000", "#ffcf24"];
const TILES = 10;
/** The narrowest edge they still have room in. */
const ROOM = 70;

const hash = (a: number, b: number) => {
  let x = Math.imul(a + 101, 374761393) ^ Math.imul(b + 57, 668265263);
  x = Math.imul(x ^ (x >>> 13), 1274126177);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
};
/** Slivers at both ends, one long tile between. */
const stretch = (u: number) => {
  const [a, b] = [u ** 2.6, (1 - u) ** 2.6];
  return a / (a + b);
};

interface Side {
  right: boolean;
  canvas: HTMLCanvasElement;
  pen: CanvasRenderingContext2D;
  /** How far each thread has slipped. */
  slipped: number[];
  nudge: number;
  /** How near the pointer is, how near it is going to be, and where. */
  near: number;
  to: number;
  y: number;
}

/**
 * `tone` is the page's own colour. A part of it with data-threads has another one there: "all" for every colour, "none"
 * for none.
 */
export function Threads({ tone, moving }: { tone: string; moving: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = box.current!.parentElement!;
    const sides = [...box.current!.querySelectorAll("canvas")].map((canvas, i): Side => ({ right: i === 1, canvas, pen: canvas.getContext("2d")!, slipped: Array<number>(16).fill(0), nudge: 0, near: 0, to: 0, y: 0 }));
    let [dense, high, wide, count, margin, raf, last, speed, was] = [1, 0, 0, 0, 0, 0, 0, 0, window.scrollY];
    let shown = false;

    const strands = ({ right, canvas, pen, slipped, near, y: at }: Side, colour: string) => {
      const page = high / 2;
      const all = colour === "all";
      // More of them, and more colours, while the page goes by fast
      const rush = Math.min(0.45, Math.abs(speed) * 0.00012);
      const from = (i: number) => Math.round(wide * (1 - (1 - i / count) ** 1.65) * dense);
      for (let i = 0; i < count; i++) {
        if (!all && i > 4 + rush * 20) break;
        const x = from(i);
        const w = Math.max(1, (from(i + 1) - x) >> 1);
        const gone = slipped[i] + (right ? 4 : -3) - 0.4 * (i % 2);
        const y = (k: number) => {
          const v = (k + gone) / TILES;
          return page * (Math.floor(v) + stretch(v - Math.floor(v)));
        };
        const start = Math.floor(-gone);
        for (let k = start; k < start + 2 * TILES + 1; k++) {
          const [a, b] = [y(k), y(k + 1)];
          const reach =
            (0.62 - 0.55 * Math.min(1, (b - a) / (0.2 * page))) * (0.25 + 0.75 * hash(k, right ? 8 : 7)) * (all ? 1 : 0.4) +
            0.6 * near * Math.max(0, 1 - Math.abs((a + b) / 2 - at) / (0.24 * high));
          if ((i + hash(i, k) * 2.2 - (all ? 0.6 : 0)) / count > reach + rush) continue;
          const top = Math.round(a * dense);
          pen.fillStyle = all || hash(i, k + 9) < rush * 1.6 ? COLOURS[((k % 13) + 13) % 13] : colour;
          pen.fillRect(right ? canvas.width - x - w : x, top, w, Math.max(1, Math.round(b * dense) - top));
        }
      }
    };
    const paint = (side: Side) => {
      const { canvas, pen, right } = side;
      pen.clearRect(0, 0, canvas.width, canvas.height);
      strands(side, tone);
      for (const part of root.querySelectorAll<HTMLElement>("[data-threads]")) {
        const { top, bottom } = part.getBoundingClientRect();
        if (bottom <= 0 || top >= high) continue;
        const y = Math.max(0, top) * dense;
        pen.save();
        pen.beginPath();
        pen.rect(0, y, canvas.width, Math.min(high, bottom) * dense - y);
        pen.clip();
        pen.clearRect(0, 0, canvas.width, canvas.height);
        if (part.dataset.threads !== "none") strands(side, part.dataset.threads!);
        pen.restore();
      }
      // Clear of the menu's button
      if (right) pen.clearRect(0, 0, canvas.width, 84 * dense);
    };
    const step = (now: number) => {
      const delta = Math.min(0.05, (now - last) / 1000) || 0.016;
      last = now;
      const y = window.scrollY;
      speed += ((y - was) / delta - speed) * 0.2;
      let busy = Math.abs(speed) > 4 || y !== was;
      was = y;
      for (const side of sides) {
        const to = Math.round(y / (high * 0.35)) + side.nudge;
        side.slipped.forEach((at, i) => {
          const far = to - at;
          if (!far) return;
          busy = true;
          side.slipped[i] = Math.abs(far) < 0.01 ? to : at + far * (1 - Math.exp(-delta * (14 - i * 0.5)));
        });
        const far = side.to - side.near;
        if (far) {
          busy = true;
          side.near = Math.abs(far) < 0.01 ? side.to : side.near + far * (1 - Math.exp(-delta * 9));
        }
        paint(side);
      }
      raf = busy ? requestAnimationFrame(step) : 0;
    };
    const wake = () => {
      if (raf || !shown) return;
      last = performance.now();
      raf = requestAnimationFrame(step);
    };
    const fit = () => {
      dense = Math.min(window.devicePixelRatio || 1, 2);
      margin = (document.documentElement.clientWidth - 8 * parseFloat(getComputedStyle(box.current!).width)) / 2;
      shown = margin >= ROOM && !window.matchMedia("(max-width: 768px)").matches;
      box.current!.hidden = !shown;
      if (!shown) return;
      wide = Math.round(Math.min(72, margin * 0.4));
      count = Math.max(3, Math.min(16, Math.round(wide / 4)));
      high = sides[0].canvas.offsetHeight;
      for (const side of sides) {
        side.canvas.style.width = `${wide}px`;
        side.canvas.width = Math.round(wide * dense);
        side.canvas.height = Math.round(high * dense);
        if (!raf) side.slipped.fill(moving ? Math.round(window.scrollY / (high * 0.35)) + side.nudge : 0);
        paint(side);
      }
    };
    const still = () => shown && sides.forEach(paint);
    const feel = (x: number, y: number) => {
      for (const side of sides) {
        const to = Number((side.right ? document.documentElement.clientWidth - x : x) < margin * 0.8);
        if (to) side.y = y;
        if (to && !side.to) side.nudge++;
        if (to || side.to) wake();
        side.to = to;
      }
    };
    const point = (e: PointerEvent) => e.pointerType === "mouse" && feel(e.clientX, e.clientY);
    const leave = () => feel(margin, 0);
    fit();
    window.addEventListener("resize", fit);
    window.addEventListener("scroll", moving ? wake : still, { passive: true });
    if (moving) {
      window.addEventListener("pointermove", point, { passive: true });
      document.documentElement.addEventListener("pointerleave", leave);
    }
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", fit);
      window.removeEventListener("scroll", moving ? wake : still);
      window.removeEventListener("pointermove", point);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [tone, moving]);
  return (
    <div ref={box} className={css.threads} aria-hidden>
      <canvas />
      <canvas />
    </div>
  );
}
