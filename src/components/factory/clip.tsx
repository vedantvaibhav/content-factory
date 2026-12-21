"use client";

import Image from "next/image";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { Piece } from "./pieces";
import s from "./factory.module.css";

/** False inside a slide that is not the one showing, so its films wait. */
export const Showing = createContext(true);

/** The ink proof of a picture: the same picture in coloured dots on ink, made by scripts/ink-proofs.py. */
const proofOf = (src: string) => src.replace(/([^/]+)\.jpg$/, "ink/$1.webp");

/**
 * One content piece filling its box. It starts as its ink proof and is printed once, the first time
 * it is well on screen: a print head runs down it and leaves the finished picture behind. A film
 * is the silent loop on top of the still: fetched the first time it is on screen, paused off
 * screen, and never loaded under reduced motion. Where a post stands in the factory, the factory
 * decides proof or print instead (see `.runPosts` and `.floor` in the CSS).
 */
export function Clip({ piece, sizes, decorative = false }: { piece: Pick<Piece, "src" | "video" | "alt">; sizes: string; decorative?: boolean }) {
  const box = useRef<HTMLSpanElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const [wanted, setWanted] = useState(false);
  const showing = useContext(Showing);

  useEffect(() => {
    const el = box.current;
    // A slide that is not showing waits, so its print is seen when it comes up.
    if (!el || !showing) return;
    const io = new IntersectionObserver(
      (seen) => {
        if (!seen.some((e) => e.isIntersecting)) return;
        el.dataset.printed = "true";
        io.disconnect();
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [showing]);

  useEffect(() => {
    const el = box.current;
    if (!el || !piece.video || !showing) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      (seen) => {
        if (seen[seen.length - 1].isIntersecting) {
          setWanted(true);
          film.current?.play().catch(() => {});
        } else film.current?.pause();
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      // Also when the slide leaves, or the page is kept in memory behind another one. React has let go of the ref by then.
      el.querySelector("video")?.pause();
    };
  }, [piece.video, showing]);

  return (
    <span ref={box} className={s.clip}>
      <Image src={piece.src} alt={decorative ? "" : piece.alt} fill sizes={sizes} className={s.cover} />
      {wanted && piece.video && (
        <video
          ref={film}
          src={piece.video}
          muted
          loop
          autoPlay
          playsInline
          aria-hidden="true"
          tabIndex={-1}
          className={s.film}
          onPlaying={(e) => (e.currentTarget.dataset.on = "true")}
        />
      )}
      {/* eslint-disable-next-line @next/next/no-img-element -- dots must stay sharp, so the proof is never resized */}
      <img src={proofOf(piece.src)} alt="" loading="lazy" decoding="async" className={s.proof} />
      <i className={s.head} aria-hidden="true" />
    </span>
  );
}
