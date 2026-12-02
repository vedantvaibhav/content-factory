/** Grayscale wireframe building blocks. Structure only — no brand. */

export function Placeholder({
  label,
  className = "",
  children,
}: {
  label: string;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-xl border border-neutral-300 bg-neutral-100 ${className}`}
    >
      <svg
        aria-hidden="true"
        className="absolute inset-0 h-full w-full text-neutral-300"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <line x1="0" y1="0" x2="100" y2="100" stroke="currentColor" vectorEffect="non-scaling-stroke" />
        <line x1="100" y1="0" x2="0" y2="100" stroke="currentColor" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="relative max-w-[85%] rounded bg-white px-2 py-1 text-center font-mono text-[11px] uppercase leading-snug tracking-wide text-neutral-500 shadow-sm">
        {label}
      </span>
      {children}
    </div>
  );
}

export function Note({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <aside
      className={`rounded-lg border border-dashed border-neutral-400 bg-white/90 p-3 text-sm leading-snug text-neutral-600 ${className}`}
    >
      <span className="mr-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-neutral-900">
        Note
      </span>
      {children}
    </aside>
  );
}

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-mono text-xs uppercase tracking-[0.18em] text-neutral-500">
      {children}
    </p>
  );
}

export function SectionTag({ n, name }: { n: string; name: string }) {
  return (
    <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-neutral-400">
      <span className="rounded bg-neutral-900 px-1.5 py-0.5 text-white">{n}</span>
      {name}
    </div>
  );
}

/** Mysa-style framed section: content sits between thin vertical guide lines. */
export function Frame({
  id,
  children,
  className = "",
}: {
  id?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className="scroll-mt-16 border-t border-neutral-200">
      <div
        className={`mx-auto max-w-6xl border-x border-neutral-200 px-4 py-20 sm:px-8 sm:py-28 ${className}`}
      >
        {children}
      </div>
    </section>
  );
}

export function Button({
  children,
  variant = "solid",
  href = "#book",
}: {
  children: React.ReactNode;
  variant?: "solid" | "outline";
  href?: string;
}) {
  return (
    <a
      href={href}
      className={`inline-flex items-center rounded-full px-5 py-2.5 text-sm font-semibold ${
        variant === "solid"
          ? "bg-neutral-900 text-white"
          : "border border-neutral-300 bg-white text-neutral-900"
      }`}
    >
      {children}
    </a>
  );
}
