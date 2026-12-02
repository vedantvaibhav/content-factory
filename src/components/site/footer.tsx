import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { FootSnap } from "./foot-snap";

const links = [
  { label: "Why us", href: "/#manifesto" },
  { label: "Work", href: "/#work" },
  { label: "Results", href: "/#testimonial" },
  { label: "Book a call", href: "/book" },
];
const legal = [
  { label: "Privacy", href: "#" },
  { label: "Terms", href: "#" },
];

function Instagram() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}
function X() {
  return (
    <svg viewBox="0 0 24 24" className="size-3.5" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}
function YouTube() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}
function LinkedIn() {
  return (
    <svg viewBox="0 0 24 24" className="size-3.5" fill="currentColor" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.119 20.452H3.555V9h3.564v11.452z" />
    </svg>
  );
}
const socials = [
  { label: "Instagram", Icon: Instagram },
  { label: "X", Icon: X },
  { label: "YouTube", Icon: YouTube },
  { label: "LinkedIn", Icon: LinkedIn },
];

/**
 * Lime footer that waits under the page (sticky to the bottom, beneath the page sheet) and is
 * uncovered at the end of the scroll; FootSnap settles that last stretch open or closed.
 */
export function Footer() {
  return (
    <footer data-foot className="sticky bottom-0 z-0 bg-cf-lime text-black">
      <FootSnap />
      <div className="mx-auto grid min-h-[clamp(480px,72svh,660px)] max-w-7xl grid-rows-[auto_1fr] overflow-hidden px-5 pt-12 sm:px-8 sm:pt-14">
        {/* Top: who we are on the left, every page on the right */}
        <div className="flex flex-col gap-10 md:flex-row-reverse md:items-start md:justify-between">
          <nav aria-label="Footer" className="md:text-right">
            <ul className="space-y-1.5">
              {links.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="font-head text-2xl font-semibold tracking-[-0.03em] decoration-2 underline-offset-4 hover:underline sm:text-3xl">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="max-w-sm">
            <p className="text-lg font-medium leading-snug">
              An autonomous production studio and creative team, running 24/7.
            </p>
            <a href="mailto:hello@contentfactory.example" className="mt-3 inline-block font-semibold underline decoration-2 underline-offset-4">
              hello@contentfactory.example
            </a>
            <ul className="mt-6 flex gap-2" aria-label="Social links">
              {socials.map(({ label, Icon }) => (
                <li key={label}>
                  <a href="#" aria-label={label} className="grid size-10 place-items-center rounded-full bg-black text-cf-lime transition-transform hover:scale-105">
                    <Icon />
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-6 flex gap-4 text-sm text-cf-olive">
              <span>© 2026 Content Factory</span>
              {legal.map((l) => (
                <Link key={l.label} href={l.href} className="hover:underline">
                  {l.label}
                </Link>
              ))}
            </p>
          </div>
        </div>

        {/* Base: the giant wordmark, half showing and fading off the bottom; shopOS sits on top of it */}
        <div className="relative mt-10 self-end">
          <div
            aria-hidden="true"
            className="-mx-2 h-[26vw] max-h-[380px] overflow-hidden text-cf-lime-deep [mask-image:linear-gradient(to_bottom,black_30%,transparent_100%)]"
          >
            <Logo className="h-auto w-full" />
          </div>
          <a
            href="https://shopos.ai"
            className="absolute bottom-6 right-0 z-10 flex flex-col items-end gap-2 text-sm font-medium sm:bottom-10"
          >
            <span>A shopOS studio</span>
            <Image src="/brand/shopos-wordmark-ink.svg" alt="shopOS" width={1116} height={261} className="h-7 w-auto sm:h-8" />
          </a>
        </div>
      </div>
    </footer>
  );
}
