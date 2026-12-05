"use client";

import Image from "next/image";
import { useState } from "react";
import { Arrow } from "./carousel";

type Item = { name: string; company: string; photo: string; quote: string };

/** First sentence in bold, the rest regular, like Superside's customer quote. */
function splitQuote(q: string) {
  const m = q.match(/^([^]+?[.!?])\s+([^]*)$/);
  return m ? [m[1], m[2]] : [q, ""];
}

/** Superside's "told by our customers" slider: one quote at a time, round up/down arrows on the right. */
export function CrQuoteSlider({ items }: { items: Item[] }) {
  const [i, setI] = useState(0);
  const t = items[i];
  const [lead, rest] = splitQuote(t.quote);

  return (
    <div className="cr-quote-slider">
      <figure className="cr-quote" aria-live="polite">
        <div className="cr-quote__who">
          <Image src={t.photo} alt="" width={56} height={56} sizes="56px" />
          <span className="cr-quote__co">{t.company}</span>
        </div>
        <blockquote>
          “<strong>{lead}</strong>{rest && ` ${rest}`}”
        </blockquote>
        <figcaption className="cr-quote__name">{t.name}, {t.company}</figcaption>
      </figure>
      <div className="cr-quote__nav">
        <button className="cr-round" onClick={() => setI((i - 1 + items.length) % items.length)} aria-label="Previous testimonial">
          <Arrow dir="up" />
        </button>
        <button className="cr-round" onClick={() => setI((i + 1) % items.length)} aria-label="Next testimonial">
          <Arrow dir="down" />
        </button>
        <span className="cr-quote__count">{i + 1} / {items.length}</span>
      </div>
    </div>
  );
}
