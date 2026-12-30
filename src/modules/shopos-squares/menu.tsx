"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type CSSProperties } from "react";

import { ending, home, menu, opening } from "./content";
import css from "./squares.module.css";

/** Three dots in the corner. They open a pale sheet over the page, which stays behind it out of focus. */
export function Menu({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const button = useRef<HTMLButtonElement>(null);
  const path = usePathname();
  const logo = useRef<HTMLAnchorElement>(null);

  /** On the way down the button is out of the way on a phone; on the way up it is back, and the logo with it. */
  useEffect(() => {
    let was = window.scrollY;
    const look = () => {
      const y = window.scrollY;
      if (Math.abs(y - was) < 6) return;
      const way = y < was ? "up" : "down";
      was = y;
      button.current!.dataset.way = y < 80 ? "up" : way;
      logo.current!.dataset.on = way === "up" && y > window.innerHeight * 0.9 ? "yes" : "no";
    };
    window.addEventListener("scroll", look, { passive: true });
    return () => window.removeEventListener("scroll", look);
  }, []);

  useEffect(() => {
    if (!open) return;
    const { style } = document.documentElement;
    const { overflow, scrollbarGutter } = style;
    style.overflow = "hidden";
    // The page shows through, so it must not move over when its scrollbar goes.
    style.scrollbarGutter = "stable";
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      onOpenChange(false);
      button.current?.focus();
    };
    window.addEventListener("keydown", key);
    return () => {
      Object.assign(style, { overflow, scrollbarGutter });
      window.removeEventListener("keydown", key);
    };
  }, [open, onOpenChange]);

  const nth = (n: number) => ({ "--n": n }) as CSSProperties;
  return (
    <>
      <Link ref={logo} className={css.back} href={home} data-on="no" inert={open}>
        {/* eslint-disable-next-line @next/next/no-img-element -- a drawing */}
        <img src={opening.logo.src} width={opening.logo.width} height={opening.logo.height} alt="ShopOS, home" />
      </Link>
      <button
        ref={button}
        type="button"
        className={css.button}
        aria-expanded={open}
        aria-controls="squares-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => onOpenChange(!open)}
      >
        <b aria-hidden>{open ? "Close" : "Menu"}</b>
        <span>
          <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden>
            <circle cx="4" cy="10" r="2" />
            <circle cx="10" cy="10" r="2" />
            <circle cx="16" cy="10" r="2" />
          </svg>
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden>
            <path d="M5 5l10 10M15 5L5 15" />
          </svg>
        </span>
      </button>
      <div id="squares-menu" className={css.menu} role="dialog" aria-label="Menu" inert={!open} onClick={(e) => e.target === e.currentTarget && onOpenChange(false)}>
        <div className={css.menuList}>
          <nav aria-label="Main">
            {menu.links.map(({ label, href }, i) => (
              // On the same page only the hash changes, and the sheet has to go by itself
              <Link key={href} href={href} style={nth(i)} aria-current={path === href ? "page" : undefined} onClick={() => onOpenChange(false)}>
                {label}
              </Link>
            ))}
          </nav>
          <div className={css.menuFoot} style={nth(menu.links.length)}>
            {menu.social.map(({ label, href }) => (
              <a key={href} href={href} target="_blank" rel="noreferrer">
                {label}
              </a>
            ))}
            <span>{ending.copyright}</span>
          </div>
        </div>
      </div>
    </>
  );
}
