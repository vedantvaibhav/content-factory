"use client";

import { useState, type FormEvent } from "react";
import { newbizEmail } from "./paths";

const NEEDS = ["Social", "Film", "Both"] as const;

/** No backend: sending opens an email to the studio with everything filled in. Nothing is stored. */
export function ConnectForm() {
  const [need, setNeed] = useState<(typeof NEEDS)[number]>("Both");
  const [sent, setSent] = useState(false);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = [`Name: ${f.get("name")}`, `Email: ${f.get("email")}`, `Brand: ${f.get("brand")}`, `Looking for: ${need}`, "", `${f.get("note") || ""}`].join("\n");
    window.location.href = `mailto:${newbizEmail}?subject=${encodeURIComponent(`New project: ${f.get("brand")}`)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  }

  if (sent) {
    return (
      <div className="connect-form is-sent" role="status">
        <p className="done">Your email is ready to send.</p>
        <p>Hit send in your mail app and we&apos;ll reply within a working day.</p>
        <button type="button" className="btn sm" onClick={() => setSent(false)}>
          <span>Edit details</span>
          <span aria-hidden="true">←</span>
        </button>
      </div>
    );
  }

  return (
    <form className="connect-form" onSubmit={onSubmit}>
      <div className="pair">
        <label>
          <span className="tag">Your name</span>
          <input name="name" required autoComplete="name" placeholder="Alex Rivera" />
        </label>
        <label>
          <span className="tag">Work email</span>
          <input name="email" type="email" required autoComplete="email" placeholder="alex@brand.com" />
        </label>
      </div>
      <label>
        <span className="tag">Brand or website</span>
        <input name="brand" required autoComplete="organization" placeholder="brand.com" />
      </label>
      <fieldset>
        <legend className="tag">What do you need?</legend>
        <div className="needs">
          {NEEDS.map((n) => (
            <button key={n} type="button" aria-pressed={need === n} onClick={() => setNeed(n)}>
              {n}
            </button>
          ))}
        </div>
      </fieldset>
      <label>
        <span className="tag">Anything we should know? (optional)</span>
        <textarea name="note" rows={3} placeholder="What your category keeps posting, a launch coming up, the herd you want out of…" />
      </label>
      <button type="submit" className="btn">
        <span>Send it over</span>
        <span aria-hidden="true">→</span>
      </button>
    </form>
  );
}
