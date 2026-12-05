"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { brand, cta, nav } from "@/content/crafeed/site";

/**
 * Ramp-style header: a slim bar, the logo with four plain links beside it, then one text link and
 * one small button on the right. No dropdowns, no fills behind links. A hairline appears once the
 * page scrolls under it.
 */
export function CrHeader() {
  const pathname = usePathname();
  const [mobile, setMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobile(false);
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const close = () => setMobile(false);
  const order = ["Work", "Services", "About", "Blog"];
  const links = order.map((l) => nav.find((n) => n.label === l)).filter((n): n is (typeof nav)[number] => Boolean(n));

  return (
    <header className="cr-header" data-open={mobile} data-scrolled={scrolled}>
      <div className="cr-wrap cr-header__in">
        <Link href="/crafeed" className="cr-header__logo" aria-label={`${brand.name} home`} onClick={close}>
          {/* eslint-disable-next-line @next/next/no-img-element -- the logo is a fixed-size PNG */}
          <img src={brand.logo} alt={brand.name} width={126} height={22} />
        </Link>

        <nav className="cr-nav" aria-label="Main">
          {links.map((n) => (
            <Link key={n.href} href={n.href} aria-current={pathname.startsWith(n.href) ? "page" : undefined}>
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="cr-header__actions">
          <Link href="/crafeed/contact" className="cr-header__text">Contact</Link>
          <Link href={cta.href} className="cr-btn cr-btn--nav">{cta.label}</Link>
        </div>

        <button className="cr-header__menu" aria-label={mobile ? "Close menu" : "Open menu"} aria-expanded={mobile} onClick={() => setMobile((v) => !v)}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            {mobile ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 9h16M4 15h16" />}
          </svg>
        </button>
      </div>

      <div className="cr-mobile">
        {links.map((n) => <Link key={n.href} href={n.href} onClick={close}>{n.label}</Link>)}
        <Link href="/crafeed/contact" onClick={close}>Contact</Link>
        <Link href={cta.href} className="cr-btn" onClick={close}>{cta.label}</Link>
      </div>
    </header>
  );
}
