import { siteConfig } from "@/config/site";

/** Sawtooth factory roof with a play button inside. */
export function LogoMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <path
        d="M4 36V16l9 6v-6l9 6v-6l9 6V6h5v30z"
        fill="var(--signal)"
      />
      <path d="M16 25l9 5-9 5z" fill="var(--ink)" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="font-display text-xl uppercase leading-none tracking-wide">
        {siteConfig.name}
      </span>
    </span>
  );
}
