"use client";

import { useState, type FormEvent } from "react";

const NEEDS = ["Content Factory", "CRO Factory", "Both"] as const;
const EMAIL = "hello@contentfactory.example";

const field =
  "w-full rounded-2xl border border-cf-line-2 bg-cf-night-2 px-4 py-3.5 text-base text-cf-cream placeholder:text-cf-cream-4 outline-none transition-colors focus:border-cf-lime";

/** No booking backend yet: the form opens an email to the team with everything filled in. */
export function BookForm() {
  const [need, setNeed] = useState<(typeof NEEDS)[number]>("Both");
  const [sent, setSent] = useState(false);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = [
      `Name: ${f.get("name")}`,
      `Email: ${f.get("email")}`,
      `Brand / website: ${f.get("brand")}`,
      `Looking for: ${need}`,
      "",
      `${f.get("note") || ""}`,
    ].join("\n");
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Book a call: ${f.get("brand")}`)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  }

  if (sent) {
    return (
      <div className="rounded-3xl border border-cf-line bg-cf-night-2 p-8" role="status">
        <p className="font-head text-2xl font-semibold tracking-[-0.03em] text-cf-lime">Your email is ready to send.</p>
        <p className="mt-3 text-cf-cream-2">
          Hit send in your mail app and we&apos;ll reply within a working day with a few times that suit you.
        </p>
        <button type="button" onClick={() => setSent(false)} className="mt-6 text-sm text-cf-cream-3 underline underline-offset-4 hover:text-cf-cream">
          Edit details
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-3xl border border-cf-line bg-cf-night p-6 sm:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-sm text-cf-cream-2">Your name</span>
          <input name="name" required autoComplete="name" className={field} placeholder="Alex Rivera" />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm text-cf-cream-2">Work email</span>
          <input name="email" type="email" required autoComplete="email" className={field} placeholder="alex@brand.com" />
        </label>
      </div>
      <label className="block">
        <span className="mb-2 block text-sm text-cf-cream-2">Brand or website</span>
        <input name="brand" required autoComplete="organization" className={field} placeholder="brand.com" />
      </label>

      <fieldset>
        <legend className="mb-2 block text-sm text-cf-cream-2">What do you need?</legend>
        <div className="flex flex-wrap gap-2">
          {NEEDS.map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={need === n}
              onClick={() => setNeed(n)}
              className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                need === n ? "border-cf-lime bg-cf-lime text-black" : "border-cf-line-2 text-cf-cream-2 hover:border-cf-line-3 hover:text-cf-cream"
              }`}
            >
              {n}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="block">
        <span className="mb-2 block text-sm text-cf-cream-2">Anything we should know? (optional)</span>
        <textarea name="note" rows={4} className={`${field} resize-none`} placeholder="Channels you run today, a launch coming up, the page that isn’t converting…" />
      </label>

      <button type="submit" className="w-full rounded-full bg-cf-lime px-7 py-4 font-semibold text-black transition-transform active:scale-[0.99]">
        Book my call
      </button>
      <p className="text-center text-xs text-cf-cream-4">20 minutes. No deck, no pressure.</p>
    </form>
  );
}
