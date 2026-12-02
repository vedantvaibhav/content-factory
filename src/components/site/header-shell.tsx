"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * Hidden on the first fold so the hero is all you see; slides in, solid night, as soon as you
 * scroll, and stays for the rest of the page (no border, no glass).
 * `always` keeps it visible from the start (for inner pages).
 */
export function HeaderShell({ children, always = false }: { children: ReactNode; always?: boolean }) {
  const [shown, setShown] = useState(always);
  useEffect(() => {
    if (always) return;
    const onScroll = () => setShown(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [always]);
  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 bg-cf-night transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none ${
        shown ? "translate-y-0" : "-translate-y-full"
      }`}
      inert={!shown}
    >
      {children}
    </header>
  );
}
