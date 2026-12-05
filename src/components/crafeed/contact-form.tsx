"use client";

import { useState } from "react";
import { contact } from "@/content/crafeed/site";

/**
 * Same four fields as the live form. Until a backend is chosen it opens the visitor's
 * mail app with the message filled in (the live site posts to contact-form-handler.php).
 */
export function CrContactForm() {
  const [sent, setSent] = useState(false);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const get = (k: string) => String(data.get(k) ?? "");
    const body = `Name: ${get("name")}\nPhone: ${get("phone")}\nEmail: ${get("email")}\n\n${get("message")}`;
    // A mailto: link, not an internal route.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = `${contact.email.href}?subject=${encodeURIComponent("Free audit request")}&body=${encodeURIComponent(body)}`;
    setSent(true);
  }

  return (
    <form className="cr-form" onSubmit={onSubmit}>
      {contact.fields.map((f) => (
        <label key={f.name}>
          {f.label}
          {f.type === "textarea" ? (
            <textarea name={f.name} required />
          ) : (
            <input name={f.name} type={f.type} required={f.name !== "phone"} autoComplete={f.name === "phone" ? "tel" : f.name} />
          )}
        </label>
      ))}
      <button type="submit" className="cr-btn">{contact.submit}</button>
      {sent && <p className="cr-form__note" role="status">Thanks! Your mail app should open with your message ready to send.</p>}
    </form>
  );
}
