"use client";

import { useEffect, useState, type ReactNode } from "react";
import { BODY_KEY, FONT_KEY, pickBody, pickFont } from "./font-picker";
import { BODY_FONTS, HEADLINE_FONTS, type BodyFont, type HeadlineFont } from "./fonts";

type Option<K> = { key: K; name: string; note: string };

/** A list of font options, each set in `sample`, with a button that switches the whole site to it. */
function Picker<K extends string>({
  fonts,
  fallback,
  storageKey,
  pick,
  attr,
  sample,
}: {
  fonts: readonly Option<K>[];
  fallback: K;
  storageKey: string;
  pick: (key: K) => void;
  attr: "data-font" | "data-body";
  sample: ReactNode;
}) {
  const [on, setOn] = useState<K>(fallback);

  useEffect(() => {
    const saved = localStorage.getItem(storageKey) as K | null;
    // Reading the saved choice once on mount; there is no server value to match.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved) setOn(saved);
  }, [storageKey]);

  return (
    <div className="type-list">
      {fonts.map((f, i) => (
        <section key={f.key} className={`type-opt${on === f.key ? " is-on" : ""}`} {...{ [attr]: f.key }} aria-label={f.name}>
          <div className="who">
            <span className="tag">{String(i + 1).padStart(2, "0")}</span>
            <b>{f.name}</b>
            <span>{f.note}</span>
          </div>
          {sample}
          <button
            type="button"
            className="btn sm"
            onClick={() => {
              pick(f.key);
              setOn(f.key);
            }}
            aria-pressed={on === f.key}
          >
            <span>{on === f.key ? "In use" : "Use this"}</span>
            <span aria-hidden="true">{on === f.key ? "✓" : "→"}</span>
          </button>
        </section>
      ))}
    </div>
  );
}

/** Every headline option set in the hero line. */
export function TypePicker() {
  return (
    <Picker<HeadlineFont>
      fonts={HEADLINE_FONTS}
      fallback="funnel"
      storageKey={FONT_KEY}
      pick={pickFont}
      attr="data-font"
      sample={
        <div className="sample">
          <p className="chips">
            <span className="chip"><span className="t">The Feed-Fluent,</span></span>{" "}
            <span className="chip tone-pink"><span className="t">Herd-Breaking</span></span>{" "}
            <span className="chip"><span className="t">Creative Studio</span></span>
          </p>
          <p>We read what the herd watches. Then we make something else. 0123456789</p>
        </div>
      }
    />
  );
}

/** Every body option set as a short paragraph under a Funnel Display headline. */
export function BodyPicker() {
  return (
    <Picker<BodyFont>
      fonts={BODY_FONTS}
      fallback="inter"
      storageKey={BODY_KEY}
      pick={pickBody}
      attr="data-body"
      sample={
        <div className="sample body-sample">
          <h3>We Read the Feed First</h3>
          <p className="lead">
            Most brands in your category post the same thing. We read all of it, then make the one thing nobody in your
            feed is making.
          </p>
          <p>
            A weekly drop of reels, carousels and films, written for each platform and never resized from one master.
            Built so people stop scrolling, not to fill a calendar. 0123456789
          </p>
        </div>
      }
    />
  );
}
