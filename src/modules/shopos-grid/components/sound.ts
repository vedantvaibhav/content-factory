/**
 * Quiet clicks under the pointer. The recordings are Josh Comeau's button-sounds (MIT, licence beside
 * the files): each file holds four takes of a press and its release, one a second, so no two clicks
 * in a row sound the same. Nothing is fetched until the first press on the page, and a file is only
 * fetched once.
 */

const BASE = "/sounds/shopos-grid";
const TAKES = 4;
const VOLUME = 0.32;

export type Voice = "click" | "on" | "off";
const FILE: Record<Voice, string> = { click: "mx-master-3", on: "tonal-on", off: "tonal-off" };

let ctx: AudioContext | null = null;
const loaded = new Map<Voice, Promise<AudioBuffer | null>>();
let quiet = false;

export function setQuiet(q: boolean) {
  quiet = q;
}

function load(voice: Voice) {
  let p = loaded.get(voice);
  if (!p && ctx) {
    const c = ctx;
    p = fetch(`${BASE}/${FILE[voice]}.mp3`)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((b) => c.decodeAudioData(b))
      .catch(() => null);
    loaded.set(voice, p);
  }
  return p ?? Promise.resolve(null);
}

/** Play one take of a press ("down") or its release ("up"). The first call also wakes the audio. */
export function play(voice: Voice, half: "down" | "up" = "down") {
  if (quiet || typeof window === "undefined") return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
  } catch {
    return;
  }
  const c = ctx;
  const take = 1 + Math.floor(Math.random() * TAKES);
  void load(voice).then((buf) => {
    if (!buf || quiet) return;
    const src = c.createBufferSource();
    const gain = c.createGain();
    gain.gain.value = VOLUME;
    src.buffer = buf;
    src.connect(gain).connect(c.destination);
    // A press starts on the second and lasts 200 ms; its release follows and lasts 800 ms.
    if (half === "down") src.start(0, take, 0.2);
    else src.start(0, take + 0.2, 0.8);
  });
}

/** Fetch the click ahead of the first press, once the pointer is near something pressable. */
export function warm() {
  if (ctx) void load("click");
}
