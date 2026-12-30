"use client";

import { useEffect, useRef, useState } from "react";

import { IMG } from "./content";
import { dots } from "./experiments-list";
import own from "./experiments-page.module.css";
import { Asks, Slider } from "./experiments-parts";
import { Notes } from "./notes";
import { placed } from "./piece";
import css from "./squares.module.css";

/** The prints are this large; and no dot is made from less of one than this, or its own dots would show through. */
const SIDE = 480;
const FINEST = 8;
/** From seventy dots across down to seven. */
const across = (value: number) => Math.round(70 * 0.1 ** (value / 100));
const START = 12;

/** Prints a picture again, on a plain canvas, in as few dots as it is told. */
class Press {
  private readonly ink: CanvasRenderingContext2D;
  /** Up to each point, how much of the picture there is and how light it is: any square of it is four look-ups. */
  private sums?: { there: Float32Array; light: Float32Array };
  private ground = "";
  private count = 70;
  private readonly hand = { x: 0, y: 0, on: 0, want: 0 };
  private raf = 0;
  private growing = 0;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly onCount: (dots: number) => void,
  ) {
    this.ink = canvas.getContext("2d")!;
  }

  load(picture: HTMLImageElement, ground: string) {
    const copy = document.createElement("canvas");
    copy.width = copy.height = SIDE;
    const ink = copy.getContext("2d", { willReadFrequently: true })!;
    ink.drawImage(picture, 0, 0, SIDE, SIDE);
    const { data } = ink.getImageData(0, 0, SIDE, SIDE);
    const wide = SIDE + 1;
    const [there, light] = [new Float32Array(wide * wide), new Float32Array(wide * wide)];
    for (let y = 0; y < SIDE; y++) {
      let [a, l] = [0, 0];
      for (let x = 0; x < SIDE; x++) {
        const from = (y * SIDE + x) * 4;
        a += data[from + 3] / 255;
        l += (data[from] / 255) * (data[from + 3] / 255);
        const to = (y + 1) * wide + x + 1;
        there[to] = there[to - wide] + a;
        light[to] = light[to - wide] + l;
      }
    }
    this.sums = { there, light };
    this.ground = ground;
    this.paint();
  }

  across(count: number) {
    cancelAnimationFrame(this.growing);
    this.count = count;
    this.paint();
  }

  /** From very few dots to as many as there should be. */
  grow(to: number) {
    cancelAnimationFrame(this.growing);
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 1800);
      this.count = Math.round(7 * (to / 7) ** (t * t * (3 - 2 * t)));
      this.paint();
      if (t < 1) this.growing = requestAnimationFrame(step);
    };
    this.growing = requestAnimationFrame(step);
  }

  /** The dots swell round the pointer. */
  point(x: number, y: number) {
    Object.assign(this.hand, { x, y, want: 1 });
    this.run();
  }
  leave() {
    this.hand.want = 0;
    this.run();
  }
  private run() {
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame(() => {
      const { hand } = this;
      hand.on += (hand.want - hand.on) * 0.2;
      const settled = Math.abs(hand.want - hand.on) < 0.01;
      if (settled) hand.on = hand.want;
      this.paint();
      if (!settled) this.run();
    });
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    cancelAnimationFrame(this.growing);
  }

  paint() {
    const { ink, canvas, sums, count, hand } = this;
    if (!sums) return;
    const size = Math.round(canvas.clientWidth * Math.min(2, window.devicePixelRatio));
    if (!size) return;
    if (canvas.width !== size) canvas.width = canvas.height = size;
    ink.fillStyle = this.ground;
    ink.fillRect(0, 0, size, size);
    const cell = size / count;
    const half = Math.max(SIDE / count, FINEST) / 2;
    const paper = new Path2D();
    const black = new Path2D();
    let dots = 0;
    for (let j = 0; j < count; j++)
      for (let i = 0; i < count; i++) {
        const [u, v] = [((i + 0.5) / count) * SIDE, ((j + 0.5) / count) * SIDE];
        const [x0, x1, y0, y1] = [Math.max(0, Math.round(u - half)), Math.min(SIDE, Math.round(u + half)), Math.max(0, Math.round(v - half)), Math.min(SIDE, Math.round(v + half))];
        const sum = (of: Float32Array) => of[y1 * (SIDE + 1) + x1] - of[y0 * (SIDE + 1) + x1] - of[y1 * (SIDE + 1) + x0] + of[y0 * (SIDE + 1) + x0];
        const there = sum(sums.there);
        if (there < 0.45 * (x1 - x0) * (y1 - y0)) continue;
        const dark = Math.min(1, Math.max(0, 1.4 * (1 - sum(sums.light) / there) - 0.3));
        const [x, y] = [(i + 0.5) * cell, (j + 0.5) * cell];
        paper.moveTo(x + 0.74 * cell, y);
        paper.arc(x, y, 0.74 * cell, 0, 7);
        if (dark < 0.03) continue;
        const near = hand.on * Math.exp(-((x / size - hand.x) ** 2 + (y / size - hand.y) ** 2) / 0.012);
        const r = 0.7 * cell * Math.sqrt(dark) * (1 + 0.75 * near);
        black.moveTo(x + r, y);
        black.arc(x, y, r, 0, 7);
        dots++;
      }
    ink.fillStyle = "#fff";
    ink.fill(paper);
    ink.fillStyle = "#000";
    ink.fill(black);
    this.onCount(dots);
  }
}

/** The site's own prints, in fewer and fewer dots. */
export function Dots({ moving }: { moving: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const press = useRef<Press>(null);
  const [nth, setNth] = useState(0);
  const [value, setValue] = useState(START);
  const [count, setCount] = useState(0);
  const { name, ground } = dots.prints[nth];
  const src = `${IMG}/tiles/${name}.webp`;

  useEffect(() => {
    const el = canvas.current!;
    const made = (press.current = new Press(el, setCount));
    made.across(across(START));
    const watch = new ResizeObserver(() => made.paint());
    watch.observe(el);
    return () => {
      watch.disconnect();
      made.dispose();
    };
  }, []);

  useEffect(() => {
    const picture = new Image();
    picture.src = src;
    let gone = false;
    picture.decode().then(
      () => !gone && press.current?.load(picture, ground),
      () => {},
    );
    return () => {
      gone = true;
    };
  }, [src, ground]);

  useEffect(() => {
    if (!moving) return;
    const el = canvas.current!;
    const watch = new IntersectionObserver(
      ([seen]) => {
        if (!seen.isIntersecting) return;
        watch.disconnect();
        press.current?.grow(across(START));
      },
      { threshold: 0.3 },
    );
    watch.observe(el);
    return () => watch.disconnect();
  }, [moving]);

  const says = dots.says(name, across(value));
  return (
    <div className={`${css.sheet} ${own.dots}`}>
      <div className={`${css.spot} ${css.shown} ${own.printed}`} style={{ ...placed({ at: [0, 0, 9, 9], phone: [0, 0, 8, 8] }), background: ground }}>
        {/* Until the canvas has something on it */}
        {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
        <img src={src} alt="" />
        <canvas
          ref={canvas}
          role="img"
          aria-label={`A ${name}, printed in ${count} dots`}
          onPointerMove={(e) => {
            const box = e.currentTarget.getBoundingClientRect();
            press.current?.point((e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height);
          }}
          onPointerLeave={() => press.current?.leave()}
          onPointerCancel={() => press.current?.leave()}
        />
      </div>
      <Asks ask={dots.ask(name)} />
      <div className={`${css.spot} ${own.long}`} style={placed({ at: [10, 4, 6, 1], phone: [0, 13, 8, 1] })}>
        <Slider
          label={dots.label}
          ends={dots.ends}
          value={value}
          colour="#ff5a00"
          spoken={`${count} dots. ${says}`}
          onChange={(to) => {
            setValue(to);
            press.current?.across(across(to));
          }}
        />
      </div>
      <p className={`${css.spot} ${css.room} ${own.count}`} style={placed({ at: [10, 5, 6, 1], phone: [0, 14, 8, 1] })}>
        {says} That’s <b>{count.toLocaleString("en")}</b> dots.
      </p>
      <div className={`${css.spot} ${own.prints}`} style={placed({ at: [10, 6, 6, 1], phone: [0, 15, 8, 2] })} role="group" aria-label="What is printed">
        {dots.prints.map((print, i) => (
          <button key={print.name} type="button" aria-pressed={i === nth} aria-label={`A ${print.name}`} style={{ background: print.ground }} onClick={() => setNth(i)}>
            {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
            <img src={`${IMG}/tiles/${print.name}.webp`} alt="" />
          </button>
        ))}
      </div>
      <Notes notes={dots.notes} moving={moving} />
    </div>
  );
}
