"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CommandPalette } from "./command-palette";
import { Mark, Wordmark } from "./logo";
import { BASE, nav } from "./paths";

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState(pathname);

  // Close the mobile menu when the page changes.
  if (openedAt !== pathname) {
    setOpenedAt(pathname);
    setMenuOpen(false);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      const typing = el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName);
      if (e.key === "/" && !typing) {
        e.preventDefault();
        setPaletteOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const current = (href: string) => (pathname === href || pathname.startsWith(href + "/") ? "page" : undefined);
  const inCase = pathname.startsWith(`${BASE}/work/`);

  return (
    <header className="site-header">
      <div className="left">
        <Link href={BASE} className="brand-badge" aria-label="herdunherd, home">
          <Mark className="hm" title="" />
          <Wordmark title="" />
        </Link>
        {inCase ? (
          <Link href={`${BASE}/work`} className="back" aria-label="Back to all work">
            ←
          </Link>
        ) : null}
      </div>

      <nav className="nav" aria-label="Main">
        {nav.map((n) => (
          <Link key={n.href} href={n.href} aria-current={current(n.href)}>
            {n.label}
          </Link>
        ))}
      </nav>

      <div className="right">
        <button type="button" className="menu-btn" aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)}>
          {menuOpen ? "Close" : "Menu"}
        </button>
      </div>

      {menuOpen ? (
        <div className="mobile-menu">
          <nav aria-label="Main">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className="chip" aria-current={current(n.href)}>
                <span className="t">{n.label}</span>
              </Link>
            ))}
          </nav>
        </div>
      ) : null}

      {paletteOpen ? <CommandPalette onClose={() => setPaletteOpen(false)} /> : null}
    </header>
  );
}
