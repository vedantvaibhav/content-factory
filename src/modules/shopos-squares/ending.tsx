"use client";

import { useEffect, useRef } from "react";

import { ending } from "./content";
import css from "./squares.module.css";
import { Torn } from "./torn";

const NARROW = "(max-aspect-ratio: 4/5)";

/** The photograph, upright on narrow screens. */
const Photo = ({ of, alt = "" }: { of: { wide: string; tall: string }; alt?: string }) => (
  <picture>
    <source media={NARROW} srcSet={of.tall} />
    <img className={css.shot} src={of.wide} alt={alt} loading="lazy" decoding="async" />
  </picture>
);

/**
 * The paper is torn off a photograph that was lying behind it. The closing words stand in the scene itself, behind the cloud
 * and the escalator: over it lies the same photograph without them, which the scroll wipes away (use-story.ts). Once they
 * are all there, it moves.
 */
export function Ending({ moving }: { moving: boolean }) {
  const film = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (!moving) return;
    const el = film.current!;
    const narrow = window.matchMedia(NARROW);
    const load = () => {
      el.dataset.on = "no";
      el.src = narrow.matches ? ending.film.tall : ending.film.wide;
    };
    narrow.addEventListener("change", load);
    // Fetched two screens early
    const soon = new IntersectionObserver(
      ([seen]) => {
        if (!seen.isIntersecting) return;
        soon.disconnect();
        el.preload = "auto";
        load();
      },
      { rootMargin: "200% 0px" },
    );
    soon.observe(el.closest("section")!);
    return () => {
      narrow.removeEventListener("change", load);
      soon.disconnect();
      el.pause();
    };
  }, [moving]);
  return (
    <section className={css.ending} data-part="ending" data-threads="none" aria-label="Ideas, art and technology">
      <div className={css.behind} data-part="behind">
        <div className={css.view} data-part="photo">
          <Photo of={ending.photo} alt={ending.photo.alt} />
          {moving && <video ref={film} className={`${css.shot} ${css.live}`} data-part="ending-film" muted loop playsInline preload="none" aria-hidden />}
          <div className={css.empty} data-part="empty">
            <Photo of={ending.empty} />
          </div>
        </div>
      </div>
      <Torn />
    </section>
  );
}
