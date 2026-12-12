'use client';

import { useState, type FormEvent } from 'react';

import content from '../content/glass-home.json';
import { ghFontVariables } from '../lib/fonts';
import { CopyMail, Socials } from './ContactBits';
import { Nav } from './Nav';
import { RollText } from './RollText';
import '../glass-home.css';

const PAGE = content.contactPage;
const ADDRESS = content.contact.mail;

/**
 * Contact us, on its own page, on the story's white: the title and a line on
 * who writes to us on the left, with the address and the socials under it;
 * the form on the right, on a card of its own, the thing to do here. There's
 * no inbox behind it yet, so the form opens an email to the team with
 * everything filled in.
 */
export function ContactPage() {
  const [topic, setTopic] = useState<string>(PAGE.topics[0]);
  const [sent, setSent] = useState(false);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = [
      `Name: ${f.get('name')}`,
      `Email: ${f.get('email')}`,
      `Company: ${f.get('company')}`,
      `About: ${topic}`,
      '',
      `${f.get('note') || ''}`,
    ].join('\n');
    const subject = `${topic}: ${f.get('company')}`;
    window.location.href = `mailto:${ADDRESS}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  return (
    <div className={`gh-root ${ghFontVariables}`}>
      <Nav shown />
      <main className="gh-cpage" aria-labelledby="gh-cpage-title">
        <div className="gh-cpage-side">
          <h1 id="gh-cpage-title" className="gh-h gh-cpage-title gh-cpage-in">
            {PAGE.title}
          </h1>
          <p className="gh-cpage-intro gh-cpage-in">{PAGE.intro}</p>
          <div className="gh-cpage-direct gh-cpage-in">
            <p className="gh-mono gh-cpage-label">{PAGE.direct}</p>
            <CopyMail />
            <Socials />
          </div>
        </div>

        <div className="gh-cpage-panel gh-cpage-in">
          {sent ? (
            <div role="status">
              <p className="gh-cpage-sent-title">{PAGE.sent.title}</p>
              <p className="gh-cpage-intro">{PAGE.sent.body}</p>
              <button type="button" className="gh-cpage-edit" onClick={() => setSent(false)}>
                {PAGE.sent.edit}
              </button>
            </div>
          ) : (
            <form className="gh-cpage-form" onSubmit={onSubmit}>
              <div className="gh-cpage-pair">
                <label className="gh-field">
                  <span>{PAGE.fields.name}</span>
                  <input name="name" required autoComplete="name" placeholder={PAGE.placeholders.name} />
                </label>
                <label className="gh-field">
                  <span>{PAGE.fields.email}</span>
                  <input
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder={PAGE.placeholders.email}
                  />
                </label>
              </div>
              <label className="gh-field">
                <span>{PAGE.fields.company}</span>
                <input name="company" required autoComplete="organization" placeholder={PAGE.placeholders.company} />
              </label>
              <fieldset className="gh-field">
                <legend>{PAGE.fields.topic}</legend>
                <div className="gh-chips">
                  {PAGE.topics.map((t) => (
                    <button key={t} type="button" aria-pressed={topic === t} onClick={() => setTopic(t)}>
                      {t}
                    </button>
                  ))}
                </div>
              </fieldset>
              <label className="gh-field">
                <span>{PAGE.fields.note}</span>
                <textarea name="note" rows={3} placeholder={PAGE.placeholders.note} />
              </label>
              <button type="submit" className="gh-cpage-submit">
                <RollText text={PAGE.submit} />
                <span className="gh-cta-arrow" aria-hidden="true">
                  →
                </span>
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
