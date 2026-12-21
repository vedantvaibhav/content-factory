"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import { agentMarkdown } from "../agent";
import { useLiquid } from "./liquid";
import { play, setQuiet, warm } from "./sound";

const PRESSABLE = "a, button, [role='button'], .sgp";

/**
 * The small glass capsule in the bottom corner: who the page is for, a person or a model, and
 * whether it clicks. "Agent" lays the whole site out as one markdown file over the page; "Human"
 * puts the page back. It also listens for presses anywhere on the page and gives them their click.
 *
 * It is drawn twice, like the header: the glass underneath, and the words over it in white with
 * `difference`, so they read on the white hero and on the black foot alike.
 */
export function Dock() {
  const [agent, setAgent] = useState(false);
  const [sound, setSound] = useState(true);
  const [copied, setCopied] = useState(false);
  const glass = useRef<HTMLSpanElement>(null);
  const copy = useRef<HTMLButtonElement>(null);
  const under = useRef<HTMLDivElement>(null);
  const over = useRef<HTMLElement>(null);
  const lenis = useLenis();
  const md = useMemo(() => agentMarkdown(), []);
  useLiquid(glass);
  useLiquid(copy);

  // Every press on the page clicks down, and clicks up when it lets go.
  useEffect(() => {
    const on = (half: "down" | "up") => (e: PointerEvent) => {
      const t = e.target as Element | null;
      if (!t?.closest?.(PRESSABLE) || t.closest("[data-voice]")) return;
      play("click", half);
    };
    const down = on("down");
    const up = on("up");
    const near = (e: PointerEvent) => {
      if ((e.target as Element | null)?.closest?.(PRESSABLE)) warm();
    };
    addEventListener("pointerdown", down, { passive: true });
    addEventListener("pointerup", up, { passive: true });
    addEventListener("pointerover", near, { passive: true });
    return () => {
      removeEventListener("pointerdown", down);
      removeEventListener("pointerup", up);
      removeEventListener("pointerover", near);
    };
  }, []);

  // It steps aside over the foot, where the small print is, and on a phone it leaves with the bar
  // while the page is scrolled down, so it never sits on the line being read.
  useEffect(() => {
    const set = (name: string, on: boolean) => {
      under.current?.toggleAttribute(name, on);
      over.current?.toggleAttribute(name, on);
    };
    let last = scrollY;
    let away = false;
    const onScroll = () => {
      const y = scrollY;
      const next = y > 240 && y > last + 4 ? true : y < last - 4 || y < 240 ? false : away;
      last = y;
      if (next !== away) set("data-away", (away = next));
    };
    addEventListener("scroll", onScroll, { passive: true });
    // The foot is fixed behind the page, so it is always "on screen". It shows once the sheet above
    // it has scrolled most of the way off. Read on scroll, since a jump to the end of the page
    // crosses no threshold an observer would report.
    const sheet = document.querySelector(".sgf")?.previousElementSibling;
    let off = false;
    const foot = () => {
      const next = !!sheet && sheet.getBoundingClientRect().bottom < innerHeight - 8;
      if (next !== off) set("data-off", (off = next));
    };
    addEventListener("scroll", foot, { passive: true });
    foot();
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("scroll", foot);
    };
  }, []);

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("shopos-sound");
    } catch {}
    if (saved === "off") {
      // Read after the page is live, so the server and the browser first draw the same thing.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSound(false);
      setQuiet(true);
    }
  }, []);

  // The page underneath holds still while the file is open; Escape closes it.
  useEffect(() => {
    if (!agent) return;
    lenis?.stop();
    const key = (e: KeyboardEvent) => e.key === "Escape" && setAgent(false);
    addEventListener("keydown", key);
    return () => {
      lenis?.start();
      removeEventListener("keydown", key);
    };
  }, [agent, lenis]);

  const pick = (next: boolean) => {
    if (next === agent) return;
    play(next ? "on" : "off");
    setAgent(next);
  };
  const toggleSound = () => {
    const next = !sound;
    setQuiet(!next);
    if (next) play("on");
    setSound(next);
    try {
      localStorage.setItem("shopos-sound", next ? "on" : "off");
    } catch {}
  };
  const copyFile = () => {
    void navigator.clipboard?.writeText(md).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    });
  };

  const words = (live: boolean) => (
    <>
      <button type="button" data-voice="" aria-pressed={!agent} tabIndex={live ? 0 : -1} onClick={() => pick(false)}>
        Human
      </button>
      <button type="button" data-voice="" aria-pressed={agent} tabIndex={live ? 0 : -1} onClick={() => pick(true)}>
        Agent
      </button>
      <button
        type="button"
        data-voice=""
        className="sgd-sound"
        aria-pressed={sound}
        aria-label={sound ? "Turn the clicks off" : "Turn the clicks on"}
        tabIndex={live ? 0 : -1}
        onClick={toggleSound}
      >
        <svg viewBox="0 0 16 16" aria-hidden>
          <path d="M2.5 6.2h2.3L8 3.6v8.8L4.8 9.8H2.5z" />
          <path className="sgd-wave" d="M10.4 5.6a3.4 3.4 0 0 1 0 4.8M12.3 3.9a5.8 5.8 0 0 1 0 8.2" />
        </svg>
      </button>
    </>
  );

  return (
    <>
      {agent && (
        <div className="sga" role="document" aria-label="This site as markdown">
          <div className="sga-roll" data-lenis-prevent>
          <pre>
            {md.split("\n").map((line, i) => (
              <span key={i} data-h={line.startsWith("#") ? "" : undefined} data-q={line.startsWith(">") ? "" : undefined}>
                {line + "\n"}
              </span>
            ))}
          </pre>
          </div>
          <button ref={copy} type="button" className="sga-copy sg-lq" onClick={copyFile}>
            {copied ? "Copied" : "Copy markdown"}
          </button>
        </div>
      )}
      <div ref={under} className="sgd sgd-under" data-agent={agent ? "" : undefined} aria-hidden>
        <span ref={glass} className="sgd-pill sg-lq">
          <i />
          {words(false)}
        </span>
      </div>
      <nav ref={over} className="sgd sgd-over" data-agent={agent ? "" : undefined} aria-label="Page format">
        <span className="sgd-pill">{words(true)}</span>
      </nav>
    </>
  );
}
