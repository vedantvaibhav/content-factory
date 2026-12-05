import type { Metadata } from "next";
import { CrContactForm } from "@/components/crafeed/contact-form";
import { TrustedStrip } from "@/components/crafeed/sections";
import { contact } from "@/content/crafeed/site";

export const metadata: Metadata = { title: "Contact" };

/** Superside-style booking page: navy panel with the pitch and details, form card beside it. */
export default function ContactPage() {
  return (
    <>
      <section className="cr-contact">
        <div className="cr-contact__panel">
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element -- small icon */}
            <img src={contact.icon} alt="" className="cr-contact__chai" width={52} height={52} />
            <span className="cr-eyebrow" style={{ marginTop: 28 }}>{contact.eyebrow}</span>
            <h1 className="cr-h1">{contact.title[0]} <span className="cr-it">{contact.title[1]}</span></h1>
            <p className="cr-body">{contact.body} <strong style={{ color: "var(--cr-on-dark)", fontWeight: 500 }}>{contact.direct}</strong>:</p>
          </div>
          <ul className="cr-contact__list">
            <li><strong>Phone</strong><a href={contact.phone.href}>{contact.phone.label}</a></li>
            <li><strong>Email</strong><a href={contact.email.href}>{contact.email.label}</a></li>
            {contact.offices.map((o) => <li key={o.city}><strong>{o.city}</strong>{o.address}</li>)}
          </ul>
        </div>
        <div className="cr-contact__formwrap">
          <CrContactForm />
        </div>
      </section>
      <TrustedStrip padBottom={80} />
    </>
  );
}
