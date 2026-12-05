"use client";

import { useEffect, useRef } from "react";
import type { Sticker } from "../_content/site";
import { PixelArt } from "./pixel-art";

/**
 * A pile of stickers that drops in when it scrolls into view. Real physics (matter-js), drawn as DOM
 * elements so the text stays crisp. You can pick them up and throw them. Static for reduced motion.
 */
export function StickerPile({ items }: { items: Sticker[] }) {
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const nodes = [...el.querySelectorAll<HTMLElement>(".sticker")];
    let stop = () => {};
    let started = false;

    const start = async () => {
      if (started) return;
      started = true;
      const { Engine, Bodies, Composite, Mouse, MouseConstraint, Body } = await import("matter-js");
      const W = el.clientWidth;
      const H = el.clientHeight;
      const scale = Math.min(1, W / 1100);
      const engine = Engine.create({ gravity: { x: 0, y: 1.1 } });
      const wall = { isStatic: true, render: { visible: false } };
      Composite.add(engine.world, [
        Bodies.rectangle(W / 2, H + 50, W * 2, 100, wall),
        Bodies.rectangle(-50, H / 2, 100, H * 4, wall),
        Bodies.rectangle(W + 50, H / 2, 100, H * 4, wall),
      ]);

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const bodies = items.map((s, i) => {
        const w = s.w * scale;
        const h = s.h * scale;
        const x = W * 0.22 + ((i * 137) % Math.max(1, W * 0.62));
        const y = -120 - i * 70;
        const opts = { restitution: 0.25, friction: 0.5, angle: ((i * 53) % 90 - 45) * (Math.PI / 180), chamfer: { radius: Math.min(w, h) / 2 - 1 } };
        const b = s.shape === "circle" ? Bodies.circle(x, y, w / 2, opts) : Bodies.rectangle(x, y, w, h, s.shape === "rect" ? { ...opts, chamfer: { radius: 14 * scale } } : opts);
        const n = nodes[i];
        n.style.width = `${w}px`;
        n.style.height = `${h}px`;
        n.style.fontSize = `${(s.size ?? 22) * scale}px`;
        return b;
      });

      // Drop them a few at a time, so they tumble rather than fall as one block.
      bodies.forEach((b, i) => window.setTimeout(() => Composite.add(engine.world, b), reduced ? 0 : i * 70));
      if (reduced) for (let k = 0; k < 600; k++) Engine.update(engine, 1000 / 60);

      const mouse = Mouse.create(el);
      // Let the page scroll over the stage; only grabbing a sticker captures the wheel.
      const m = mouse as unknown as { element: HTMLElement; mousewheel: EventListener };
      m.element.removeEventListener("wheel", m.mousewheel);
      m.element.removeEventListener("mousewheel", m.mousewheel);
      m.element.removeEventListener("DOMMouseScroll", m.mousewheel);
      const grab = MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.2, render: { visible: false } } });
      Composite.add(engine.world, grab);

      let raf = 0;
      let last = performance.now();
      const tick = (now: number) => {
        Engine.update(engine, Math.min(32, now - last));
        last = now;
        bodies.forEach((b, i) => {
          const n = nodes[i];
          const w = parseFloat(n.style.width);
          const h = parseFloat(n.style.height);
          n.style.transform = `translate(${b.position.x - w / 2}px, ${b.position.y - h / 2}px) rotate(${b.angle}rad)`;
          if (b.position.y > -200) n.classList.add("is-live");
          if (b.position.y > H + 400) Body.setPosition(b, { x: W / 2, y: -100 });
        });
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      stop = () => {
        cancelAnimationFrame(raf);
        Engine.clear(engine);
      };
    };

    const io = new IntersectionObserver((e) => e[0].isIntersecting && (io.disconnect(), start()), { threshold: 0.25 });
    io.observe(el);
    return () => {
      io.disconnect();
      stop();
    };
  }, [items]);

  return (
    <div className="sticker-stage" ref={stage} aria-hidden="true">
      {items.map((s, i) => (
        <span key={i} className={`sticker ${s.shape}`}>
          {s.motif ? <PixelArt motif={s.motif} grid={false} /> : s.label}
        </span>
      ))}
    </div>
  );
}
