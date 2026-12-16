/*
 * A light tap for the moments the page clicks into place. Android (and other
 * browsers with the Vibration API) get a short pulse. iOS Safari has no
 * Vibration API, but toggling a native switch input plays the system's
 * selection haptic, so we toggle a hidden one. Desktop has nothing to feel and
 * both calls quietly do nothing there.
 *
 * Browsers only allow either during a real touch, and a scroll isn't one. So a
 * tick that falls mid-swipe is kept and played the moment the finger lifts, and
 * every swipe that moves the page ends on a tick of its own.
 *
 * No web page can reach a Mac trackpad's haptics, so the desktop stays silent.
 */

let last = 0;
let touching = false;
let owed = false;
let ready = false;
let startY = 0;
/** A swipe that moves the page at least this far ends on a tick. */
const SWIPE = 40;

function pulse() {
  if (typeof navigator.vibrate === "function") {
    // Chrome refuses (and logs an error) until the visitor has tapped the page once.
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return false;
    try {
      return navigator.vibrate(8);
    } catch {
      return false;
    }
  }
  const label = document.createElement("label");
  label.ariaHidden = "true";
  label.style.display = "none";
  const input = document.createElement("input");
  input.type = "checkbox";
  input.setAttribute("switch", "");
  label.appendChild(input);
  document.head.appendChild(label);
  label.click();
  label.remove();
  return !touching; // iOS only plays it inside a touch; mid-swipe it is owed
}

/** Listen for fingers lifting, so owed ticks can play. Returns a cleanup. */
export function initHaptics() {
  if (ready) return () => {};
  ready = true;
  const down = () => {
    touching = true;
    startY = window.scrollY;
  };
  const up = () => {
    touching = false;
    if (owed || Math.abs(window.scrollY - startY) > SWIPE) {
      owed = false;
      last = performance.now();
      pulse();
    }
  };
  window.addEventListener("touchstart", down, { passive: true });
  window.addEventListener("touchend", up, { passive: true });
  window.addEventListener("touchcancel", up, { passive: true });
  return () => {
    ready = false;
    window.removeEventListener("touchstart", down);
    window.removeEventListener("touchend", up);
    window.removeEventListener("touchcancel", up);
  };
}

export function haptic() {
  if (typeof window === "undefined") return;
  const now = performance.now();
  if (now - last < 60) return; // never a buzz, only ticks
  last = now;
  if (!pulse() && touching) owed = true;
}
