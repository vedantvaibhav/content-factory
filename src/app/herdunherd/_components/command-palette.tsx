"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { commands } from "./paths";

/**
 * The "/" terminal: a drawer on the right. Page commands go to that page; the rest change how the
 * whole site looks (negative, bw) until you reset or reload.
 */
const LOOKS = ["negative", "bw"] as const;
const ALL = [...commands.map((c) => c.cmd), ...LOOKS, "reset", "close"];

export function CommandPalette({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [note, setNote] = useState("Start typing and see where it leads you… or use one of the prompts listed below.");
  const [leaving, setLeaving] = useState(false);

  const close = () => {
    setLeaving(true);
    window.setTimeout(onClose, 260);
  };

  useEffect(() => {
    input.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // close only reads state setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const run = (word: string) => {
    const root = document.documentElement;
    const page = commands.find((c) => c.cmd === word);
    if (page) {
      close();
      router.push(page.href);
    } else if ((LOOKS as readonly string[]).includes(word)) {
      root.dataset.huLook = root.dataset.huLook === word ? "" : word;
      setNote(word === "negative" ? "Negative on. Type reset to undo." : "Black and white on. Type reset to undo.");
    } else if (word === "reset") {
      root.dataset.huLook = "";
      setNote("Back to normal.");
    } else if (word === "close") {
      close();
    } else if (word === "herd" || word === "unherd") {
      setNote(word === "herd" ? "Everyone is posting the same thing." : "Good. Now make something else.");
    } else {
      setNote(`"${word}" isn't a command. Try one below.`);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const word = q.trim().toLowerCase();
    if (word) run(ALL.find((c) => c.startsWith(word)) ?? word);
    setQ("");
  };

  return (
    <>
      <div className="palette-backdrop" onClick={close} aria-hidden="true" />
      <div className={`palette${leaving ? " is-leaving" : ""}`} role="dialog" aria-modal="true" aria-label="Command terminal">
        <h2>HU Command Terminal</h2>
        <form onSubmit={onSubmit}>
          <label className="sr-only" htmlFor="hu-cmd">
            Command
          </label>
          <span aria-hidden="true">:/</span>
          <input
            ref={input}
            id="hu-cmd"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Enter Command"
            autoComplete="off"
            spellCheck={false}
          />
        </form>
        <p aria-live="polite">{note}</p>
        <ul aria-label="Commands">
          {ALL.map((c) => (
            <li key={c}>
              <button type="button" className={`tag${q && c.startsWith(q.trim().toLowerCase()) ? " is-match" : ""}`} onClick={() => run(c)}>
                {c}
              </button>
            </li>
          ))}
        </ul>
        <span className="foot">ESC to close</span>
      </div>
    </>
  );
}
