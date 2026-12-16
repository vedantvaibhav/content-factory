"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/logo";
import { BookForm } from "@/components/site/book-form";
import { Footer } from "@/components/site/footer";
import { Roll } from "@/components/site/hover-text";
import { TALL, clamp, smooth, useMediaQuery, useMotionOk } from "@/lib/motion";
import { FILM_ITEMS, ITEMS } from "./atlas";
import { Backdrop } from "./backdrop";
import { Doodles } from "./doodles";
import { Globe } from "./globe";
import { haptic, initHaptics } from "./haptics";
import { initStepper } from "./stepper";
import { Lightbox, type Opened } from "./lightbox";

/*
 * Three sections on one pinned stage, then the booking form and the footer.
 * He scrolls his phone full screen with the copy inside the picture; the film
 * shrinks into one reel on a globe of everything the studios have made; the
 * last section hands you the globe. Scroll snaps to each beat, and the copy
 * swaps on a timer rather than scrubbing, so every flick lands somewhere.
 *
 *   0.00  Attention is all you need.
 *   0.17  The internet is heading toward infinite content.
 *         (the film shrinks into its tile, the camera pulls back to the globe)
 *   0.53  Your brand still makes one reel a week.   (his reel rises, the rest go to ash)
 *   0.70  Attention is harder than ever.             (the globe turns away)
 *   0.90  Build a factory for attention.  Book a call.
 */

const HERO = {
  wide: { src: "/attention/loop.mp4", poster: "/attention/poster.jpg" },
  tall: {
    src: "/attention/loop-tall.mp4",
    poster: "/attention/poster-tall.jpg",
  },
};

/** Past this point the film shrinks into the globe on its own clock (seconds), rather than with the scroll. */
const MORPH_AT = 0.28;
/** Where each scroll step rests (as p): the two film lines, the globe forming, the closing line. */
const STEPS = [0, 0.19, 0.5, 1];
const MORPH_TIME = 1.6;
/** Into the closing line the globe turns a little, slowly, over the whole step. */
const SPIN: [number, number] = [0.5, 1];
const TURN = 0.7;
/** That last step takes its time (ms). */
const CLOSING_TIME = 1700;
const PLAY = 0.8;
/** Zoom is a divisor on camera distance: 1 is the resting view; zooming in stops short of the surface. */
const ZOOM_MIN = 0.75;
const CLOSEST = 1.75;
/** At rest the globe's radius is this share of half the screen width, so on wide screens it runs off the top. */
const REST_SPAN = 0.78;
/** On a phone it is this share of half the screen height instead: a close view, a few reels across, ending just above the closing line. */
const REST_TALL = 0.94;
const FAMILY = `-apple-system, BlinkMacSystemFont, "SF Pro Display", var(--att-inter), Inter, system-ui, sans-serif`;

/** A gentle in-out for the film shrinking into the globe and the globe turning: no sudden middle. */
const glide = (t: number) => (1 - Math.cos(Math.PI * t)) / 2;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const BEATS: { text: string; at: [number, number]; lead?: boolean }[] = [
  { text: "Attention is all you need.", at: [-1, 0.08], lead: true },
  {
    text: "The internet is heading toward infinite content.",
    at: [0.1, MORPH_AT],
  },
  { text: "Attention is harder than ever.", at: [MORPH_AT, 0.78] },
];
const END_AT = 0.78;
/** How far a two-finger swipe tilts the globe up or down, in radians. */
const TILT = 0.7;

const FOOT_LINKS = [
  { label: "Book a call", href: "#book" },
  { label: "Previous site", href: "/v2" },
];

/** Headlines are set like aks-six-sigma: SF Pro Display on Apple devices, Inter elsewhere, medium weight, tight. */
const head = "[font-family:var(--att-family)] font-medium tracking-[-0.035em]";
/**
 * Every headline on the page is set at one size, and from tablet width up each
 * sits on a single line: 4.6vw keeps the longest ("The internet is heading toward
 * infinite content.", about 18 ems) inside the screen. Phones wrap.
 */
const size = "text-[2.15rem] leading-[1.04] sm:whitespace-nowrap sm:text-[min(4rem,4vw)]";
const shade = "[text-shadow:0_1px_10px_rgba(0,0,0,0.22)]";

export function AttentionPage() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const beatRefs = useRef<(HTMLElement | null)[]>([]);
  const endRef = useRef<HTMLElement>(null);
  const globeRef = useRef<Globe | null>(null);
  const tall = useMediaQuery(TALL);
  const motionOk = useMotionOk();
  const motionRef = useRef(motionOk);
  const film = tall ? HERO.tall : HERO.wide;
  const stageRef = useRef<HTMLDivElement>(null);
  const doodleRef = useRef<HTMLDivElement | null>(null);
  const [opened, setOpened] = useState<Opened | null>(null);
  // The page ends on the globe; the form and footer only join it once someone asks to book a call.
  const [booking, setBooking] = useState(false);
  const [bookTick, setBookTick] = useState(0);
  const book = (e: React.MouseEvent) => {
    e.preventDefault();
    haptic();
    setBooking(true);
    setBookTick((t) => t + 1);
  };
  const backToStart = () => {
    haptic();
    window.scrollTo({ top: 0, behavior: motionRef.current ? "smooth" : "auto" });
  };
  useEffect(() => {
    if (!bookTick) return;
    document.getElementById("book")?.scrollIntoView({ behavior: motionRef.current ? "smooth" : "auto" });
    document.getElementById("book-heading")?.focus({ preventScroll: true });
  }, [bookTick]);
  const openedRef = useRef(false);
  useEffect(() => {
    openedRef.current = !!opened;
  }, [opened]);
  const setBeat = (i: number, el: HTMLElement | null) => {
    beatRefs.current[i] = el;
  };

  // The hero tile mirrors the full-screen hero: the film, or its poster under reduced motion.
  useEffect(() => {
    motionRef.current = motionOk;
    const globe = globeRef.current;
    const v = videoRef.current;
    if (!globe || !v) return;
    if (motionOk) {
      v.play().catch(() => {});
      globe.setHeroSource(v);
    } else {
      v.pause();
      const img = new Image();
      img.src = film.poster;
      globe.setHeroSource(img);
    }
  }, [motionOk, film.poster, film.src]);

  // One scroll, one step: each flick or swipe moves exactly one line, and the copy and picture change as
  // it starts rather than when the page arrives. A tick you can feel as each line clicks in.
  const stepRef = useRef<{ beat: number; until: number } | null>(null);
  useEffect(() => {
    const stopHaptics = initHaptics();
    const stopSteps = initStepper({
      range: () => {
        const el = wrapRef.current!;
        return { top: el.getBoundingClientRect().top + window.scrollY, length: el.offsetHeight - window.innerHeight };
      },
      stops: STEPS,
      onStep: (i) => {
        stepRef.current = { beat: i, until: performance.now() + 950 };
      },
      hold: () => openedRef.current,
      instant: () => !motionRef.current,
      // The move between the globe and the closing line is the slow, calm one.
      duration: (from, to) => (Math.max(from, to) === STEPS.length - 1 ? CLOSING_TIME : 850),
    });
    return () => {
      stopHaptics();
      stopSteps();
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const globe = new Globe(canvas);
    globeRef.current = globe;
    const v = videoRef.current;
    if (v) {
      if (motionRef.current) v.play().catch(() => {});
      globe.setHeroSource(v);
    }

    const size = () => globe.resize(canvas.clientWidth, canvas.clientHeight);
    size();
    const ro = new ResizeObserver(size);
    ro.observe(canvas);

    // Free pose, added on top of the scripted one once the globe is yours.
    const free = { yaw: 0, pitch: 0, zoom: 1, vy: 0, vp: 0 };
    const target = { zoom: 1 };
    const pointers = new Map<number, { x: number; y: number }>();
    let drag: { t: number; moved: number } | null = null;
    let pinch: { d: number; zoom: number } | null = null;
    let lastTouch = -1e9;
    let progress = 0;
    const scripted = (p: number) => ({
      yaw: motionRef.current ? TURN * glide(clamp((p - SPIN[0]) / (SPIN[1] - SPIN[0]))) : 0,
      pitch: 0.2 * glide(clamp((p - SPIN[0]) / (SPIN[1] - SPIN[0]))),
    });
    const scriptEnd = scripted(1);

    let grow = 1; // how much nearer the resting view is than one that fits the whole globe
    let dist = 4; // the camera's distance last frame
    // Zoom limits apply to the view as a whole: in to a few reels, out to about the whole globe.
    const zoomMax = () => globe.fitDistance() / CLOSEST / grow;
    const zoomMin = () => ZOOM_MIN / grow;
    // A click turns the globe until that reel faces you, then opens it in the middle and plays it.
    let aim: { id: number; yaw: number; pitch: number; at: number } | null = null;
    let sNow = scripted(0);
    const bringToFront = (id: number) => {
      const t = globe.tiles[id];
      haptic();
      free.vy = free.vp = 0;
      globe.setHover(-1);
      aim = {
        id,
        yaw: free.yaw + wrap(-t.lon - sNow.yaw - free.yaw),
        pitch: clamp(t.lat - sNow.pitch, -1.1 - sNow.pitch, 1.1 - sNow.pitch),
        at: performance.now(),
      };
    };
    // A click opens the reel large in the middle of the screen, playing.
    const open = (id: number) => {
      const t = globe.tiles[id];
      const item =
        t.kind === "hero"
          ? { video: HERO.tall.src, src: HERO.tall.poster } // the card is 9:16, so the phone cut
          : t.kind === "video"
            ? FILM_ITEMS[t.video]
            : ITEMS[t.cell];
      setOpened({
        id,
        from: globe.tileRect(id),
        src: item.src,
        video: item.video,
      });
    };
    const spin = (dx: number, dy: number, dt: number) => {
      // Turn by about what the eye sees move under the hand.
      const reach = Math.max(0.35, dist - 1);
      const k = (3 * reach * Math.tan((globe.camera.fov * Math.PI) / 360)) / globe.height;
      free.yaw += dx * k;
      free.pitch = clamp(free.pitch + dy * k, -1.1 - scriptEnd.pitch, 1.1 - scriptEnd.pitch);
      free.vy = lerp(free.vy, (dx * k) / dt, 0.5);
      free.vp = lerp(free.vp, (dy * k) / dt, 0.5);
      lastTouch = performance.now();
    };

    const local = (e: PointerEvent | WheelEvent) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const mid = () => {
      const [a, b] = [...pointers.values()];
      return {
        x: (a.x + b.x) / 2,
        y: (a.y + b.y) / 2,
        d: Math.hypot(a.x - b.x, a.y - b.y),
      };
    };
    const onDown = (e: PointerEvent) => {
      if (progress < PLAY) return;
      pointers.set(e.pointerId, local(e));
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // The pointer is already gone; carry on without capture.
      }
      free.vy = free.vp = 0;
      if (pointers.size === 2) {
        pinch = { d: mid().d, zoom: target.zoom };
      } else drag = { t: performance.now(), moved: 0 };
    };
    const onMove = (e: PointerEvent) => {
      if (progress < PLAY) return;
      const p = local(e);
      const prev = pointers.get(e.pointerId);
      if (!prev) {
        const id = e.pointerType === "mouse" ? globe.pick(p.x, p.y) : -1;
        globe.setHover(id);
        canvas.style.cursor = id >= 0 ? "pointer" : "grab";
        return;
      }
      const now = performance.now();
      const dt = Math.max(1, now - (drag?.t ?? now - 16)) / 1000;
      if (pointers.size === 2 && pinch) {
        // Two hands: move together to turn it, spread to zoom.
        const before = mid();
        pointers.set(e.pointerId, p);
        const after = mid();
        spin((after.x - before.x) * 1.2, (after.y - before.y) * 1.2, dt);
        target.zoom = free.zoom = clamp(pinch.zoom * (after.d / Math.max(1, pinch.d)) ** 1.4, zoomMin(), zoomMax());
        if (drag) drag.t = now;
        return;
      }
      pointers.set(e.pointerId, p);
      if (!drag) return;
      drag.moved += Math.hypot(p.x - prev.x, p.y - prev.y);
      if (drag.moved > 6) {
        spin(p.x - prev.x, p.y - prev.y, dt);
        canvas.style.cursor = "grabbing";
        globe.setHover(-1);
      }
      drag.t = now;
    };
    const onUp = (e: PointerEvent) => {
      const p = local(e);
      pointers.delete(e.pointerId);
      if (pinch) {
        if (pointers.size < 2) pinch = null;
        drag = null;
        return;
      }
      if (!drag) return;
      if (drag.moved <= 6) {
        const id = globe.pick(p.x, p.y);
        if (id >= 0) bringToFront(id);
      } else if (performance.now() - drag.t > 90) {
        free.vy = free.vp = 0; // held still before letting go
      }
      drag = null;
      canvas.style.cursor = "grab";
    };
    const onLeave = () => {
      if (!drag) globe.setHover(-1);
    };
    // Trackpad: a two-finger sideways swipe spins it, pinch (ctrl + wheel) zooms,
    // and an ordinary scroll still moves the page while giving the globe a nudge.
    let lastWheel = 0;
    let wheelPage = false;
    const onWheel = (e: WheelEvent) => {
      if (progress < PLAY) return;
      lastTouch = performance.now();
      if (e.ctrlKey) {
        e.preventDefault();
        target.zoom = clamp(target.zoom * Math.exp(-e.deltaY * 0.01), zoomMin(), zoomMax());
        return;
      }
      // Two-finger swipes turn the globe, like dragging it: sideways to spin, downward to tilt it over.
      // Scrolling up is the way out: unless a swipe has tilted the globe (then it first tilts it back level),
      // an upward scroll goes back to the line before. Each swipe keeps the role it started with, momentum included.
      const now = performance.now();
      if (now - lastWheel > 220) {
        const tilt = -e.deltaY;
        const edge = tilt > 0 ? free.pitch >= -1e-3 : free.pitch <= -TILT - scriptEnd.pitch + 1e-3;
        wheelPage = Math.abs(e.deltaY) > Math.abs(e.deltaX) && edge;
      }
      lastWheel = now;
      if (wheelPage) return;
      e.preventDefault();
      const before = free.pitch;
      spin(-e.deltaX, -e.deltaY, 1 / 60);
      // Swipes tilt less far than a drag can, and never past level on the way back up.
      free.pitch = clamp(free.pitch, Math.min(before, -TILT - scriptEnd.pitch), Math.max(before, 0));
      free.vp = 0; // the trackpad brings its own momentum; adding ours would drift the tilt past its limit
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("wheel", onWheel, { passive: false });

    let raf = 0;
    let prev = performance.now();
    let reels = false;
    let shown = -2;
    let ps = 0; // eased progress for the picture; the copy follows the raw scroll
    let m = 0; // film → globe, 0..1, timed
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      const r = wrapRef.current!.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, r.height - window.innerHeight));
      ps = Math.abs(p - ps) < 1e-4 ? p : lerp(ps, p, 1 - Math.exp(-dt * 12));
      // Mid-step, the copy and the globe already show the line the step is heading to.
      const step = stepRef.current && now < stepRef.current.until ? stepRef.current.beat : -1;
      progress = p;
      const playing = p >= PLAY;

      if (p > 0.15 !== reels) {
        reels = p > 0.15;
        globe.playReels(reels && motionRef.current);
      }

      const s = scripted(ps);
      sNow = s;
      if (playing) {
        if (openedRef.current) {
          // Hold still while a reel is open.
          lastTouch = now;
          free.vy = free.vp = 0;
        }
        if (target.zoom !== free.zoom) {
          const k = 1 - Math.exp(-dt * 5);
          free.zoom = lerp(free.zoom, target.zoom, k);
          if (Math.abs(free.zoom - target.zoom) < 1e-3) free.zoom = target.zoom;
        }
        if (aim) {
          // Turning a clicked reel to face you; open it once it is there.
          const k = 1 - Math.exp(-dt * 7);
          free.yaw = lerp(free.yaw, aim.yaw, k);
          free.pitch = lerp(free.pitch, aim.pitch, k);
          lastTouch = now;
          if ((Math.abs(free.yaw - aim.yaw) < 0.006 && Math.abs(free.pitch - aim.pitch) < 0.006) || now - aim.at > 1100) {
            open(aim.id);
            aim = null;
          }
        } else if (!drag && !pinch) {
          free.yaw += free.vy * dt;
          free.pitch = clamp(free.pitch + free.vp * dt, -1.1 - s.pitch, 1.1 - s.pitch);
          const decay = Math.exp(-dt * 2.2);
          free.vy = clamp(free.vy * decay, -9, 9);
          free.vp *= decay;
          if (motionRef.current && now - lastTouch > 1600) free.yaw += dt * 0.06 * smooth(clamp((now - lastTouch - 1600) / 1500));
        }
      } else {
        // Scrolled back into the story: let go and settle home.
        drag = pinch = null;
        aim = null;
        pointers.clear();
        target.zoom = 1;
        const k = 1 - Math.exp(-dt * 4);
        free.yaw = lerp(wrap(free.yaw), 0, k);
        free.pitch = lerp(free.pitch, 0, k);
        free.zoom = lerp(free.zoom, 1, k);
        free.vy = free.vp = 0;
        globe.setHover(-1);
      }

      const goal = (step >= 0 ? step >= 2 : p > MORPH_AT) ? 1 : 0;
      m = motionRef.current ? (goal > m ? Math.min(goal, m + dt / MORPH_TIME) : Math.max(goal, m - dt / MORPH_TIME)) : goal;
      const em = glide(m);
      const far = globe.fitDistance();
      const near = globe.closeDistance(0.62);
      // Interpolate the on-screen size (∝ 1/(d−1)) on a square-root scale: between linear, which lingers big,
      // and log, which drops most of the size in the first moments.
      const size = lerp((near - 1) ** -0.5, (far - 1) ** -0.5, em) ** 2;
      const pulled = 1 + 1 / size;
      // At rest the globe spans most of a wide screen; it grows into that as the film lands.
      const hHalf = Math.atan(Math.tan((globe.camera.fov * Math.PI) / 360) * globe.camera.aspect);
      const wideDist = Math.min(far, 1 / Math.sin(Math.atan(REST_SPAN * Math.tan(hHalf))));
      const tallDist = 1 / Math.sin(Math.atan(REST_TALL * Math.tan((globe.camera.fov * Math.PI) / 360)));
      const restDist = globe.camera.aspect < 0.8 ? Math.min(wideDist, tallDist) : wideDist;
      grow = Math.exp(em * Math.log(far / restDist));
      const big = clamp((far / wideDist - 1) / 0.5); // 0 on a phone, 1 on a wide screen
      dist = pulled / (free.zoom * grow);
      globe.render({
        yaw: s.yaw + free.yaw,
        pitch: s.pitch + free.pitch,
        dist,
        lift: 0.42 * em * (1 - 0.76 * big),
        reveal: smooth(clamp((m - 0.12) / 0.88)),
        spot: 0,
        ash: 0.3,
      });

      // The full-screen film lands exactly on its tile, then hands over to it.
      const hero = heroRef.current;
      if (hero) {
        const t = globe.heroRect();
        const e = glide(clamp(m / 0.88));
        hero.style.transform = `translate3d(${lerp(0, t.x, e)}px, ${lerp(0, t.y, e)}px, 0)`;
        hero.style.width = `${lerp(globe.width, t.w, e)}px`;
        hero.style.height = `${lerp(globe.height, t.h, e)}px`;
        hero.style.borderRadius = `${lerp(0, (t.w * 1.15) / 9, e)}px`;
        const fade = 1 - smooth(clamp((m - 0.86) / 0.14));
        hero.style.opacity = String(fade);
        hero.style.visibility = fade <= 0 ? "hidden" : "visible";
      }

      stageRef.current?.style.setProperty("--att-p", ps.toFixed(4));
      // The doodles go as the film starts to shrink, scrolling up and away with their line.
      if (doodleRef.current) {
        const gone = smooth(clamp(m / 0.22));
        doodleRef.current.style.opacity = String(1 - gone);
        doodleRef.current.style.translate = `0 ${(-7 * gone).toFixed(2)}%`;
      }

      // Copy: whichever beat the scroll is in, swapped with a quick transition.
      let on = BEATS.findIndex((b) => p >= b.at[0] && p < b.at[1]);
      if (p >= END_AT) on = BEATS.length;
      if (step >= 0) on = step;
      if (on !== shown) {
        if (shown !== -2) haptic(); // a tick as each beat clicks in
        shown = on;
        // Like a scroll: lines already read sit above, lines to come wait below.
        const pos = (i: number) => (i === on ? "on" : i < on ? "past" : "next");
        beatRefs.current.forEach((el, i) => el && (el.dataset.pos = pos(i)));
        if (endRef.current) {
          endRef.current.dataset.pos = pos(BEATS.length);
          endRef.current.dataset.on = String(on === BEATS.length);
        }
        if (doodleRef.current) doodleRef.current.dataset.on = String(on === 1);
      }
      canvas.style.pointerEvents = playing ? "auto" : "none";
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("wheel", onWheel);
      globe.dispose();
      globeRef.current = null;
    };
  }, []);

  // Line changes move like a scroll: the old line rises and fades as the next rises in from below, together.
  const swap =
    "transition-[opacity,translate] duration-[750ms] ease-[cubic-bezier(.5,0,.2,1)] data-[pos=next]:pointer-events-none data-[pos=next]:translate-y-[0.9em] data-[pos=next]:opacity-0 data-[pos=past]:pointer-events-none data-[pos=past]:-translate-y-[0.9em] data-[pos=past]:opacity-0 motion-reduce:transition-none";

  return (
    <div className="bg-[#000] text-cf-cream" style={{ "--att-family": FAMILY } as React.CSSProperties}>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30">
        <nav aria-label="Main" className="flex h-20 items-center justify-between px-5 sm:h-24 sm:px-10">
          <Link href="/" aria-label="Content Factory home" className="pointer-events-auto text-cf-cream">
            <Logo className="h-11 w-auto sm:h-14" />
          </Link>
          <a
            href="#book"
            onClick={book}
            className="group pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-cf-lime py-2.5 pl-5 pr-4 text-[15px] font-semibold text-black transition-transform active:scale-[0.98] sm:py-3 sm:pl-6 sm:pr-5"
          >
            <Roll>Book a call</Roll>
            <Chevron className="size-4" />
          </a>
        </nav>
      </header>

      {/* The page sheet sits above the footer; scrolling past the form uncovers it */}
      <div className="relative z-10 bg-[#000]">
        <main ref={wrapRef} className="relative h-[560svh]">
          <div ref={stageRef} className="sticky top-0 h-svh overflow-hidden">
            <Backdrop />
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="absolute inset-0 size-full touch-pan-y"
              style={{ pointerEvents: "none", cursor: "grab" }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_78%_84%_at_center,transparent_55%,#0f0e0d70_100%)]"
            />

            <div ref={heroRef} className="absolute left-0 top-0 size-full overflow-hidden will-change-transform">
              <video
                key={film.src}
                ref={videoRef}
                src={film.src}
                poster={film.poster}
                muted
                loop
                playsInline
                preload="auto"
                aria-label="A man sits on a stool outside a little gadget shop at night, scrolling his phone under a glowing blank sign."
                className="size-full object-cover"
              />
              <Doodles
                refEl={(el) => {
                  doodleRef.current = el;
                }}
              />
            </div>

            {/* Darker from the top, so each beat hands over cleanly */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[40%] bg-gradient-to-b from-[#000]/80 via-[#000]/35 to-transparent"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[52%] bg-gradient-to-t from-[#000] via-[#000]/55 to-transparent"
            />

            {/* The copy sits inside the picture, at its foot */}
            <div className="pointer-events-none absolute inset-0 text-center">
              <section aria-label="Attention" className="contents">
                {BEATS.map((b, i) => (
                  <Beat key={b.text} beat={b} index={i} setRef={setBeat} swap={swap} />
                ))}
              </section>
              <section
                ref={endRef}
                data-on="false"
                data-pos="next"
                aria-labelledby="closing"
                className={`group/end absolute inset-x-0 bottom-0 flex flex-col items-center px-6 pb-[max(1.25rem,4svh)] ${swap}`}
              >
                <h2 id="closing" className={`${head} ${size} ${shade} max-w-[15ch] [text-wrap:balance] sm:max-w-none`}>
                  Build a factory for attention.
                </h2>
                <a
                  href="#book"
                  onClick={book}
                  className="group pointer-events-auto mt-6 inline-flex items-center gap-2 rounded-full bg-cf-lime py-4 pl-8 pr-6 font-semibold text-black transition-[opacity,scale,translate] duration-[900ms] ease-[cubic-bezier(.16,1,.3,1)] active:scale-[0.98] group-data-[on=false]/end:pointer-events-none group-data-[on=true]/end:delay-[420ms] group-data-[on=false]/end:translate-y-3 group-data-[on=false]/end:scale-[0.86] group-data-[on=false]/end:opacity-0 group-data-[on=false]/end:duration-[550ms] group-data-[on=false]/end:ease-[cubic-bezier(.4,0,.2,1)] motion-reduce:transition-none"
                >
                  <Roll>Book a call</Roll>
                  <Chevron className="size-[18px]" />
                </a>
                {/* The way out of the globe, for anyone who doesn't think to scroll up: a see-through pill in the corner, as big as Book a call */}
                <button
                  type="button"
                  onClick={backToStart}
                  className="group pointer-events-auto absolute bottom-[max(1.25rem,4svh)] right-4 inline-flex size-[3.3rem] items-center justify-center gap-2 rounded-full bg-white/[0.08] font-semibold text-cf-cream/85 transition-[opacity,color,background-color] duration-500 hover:bg-white/[0.15] hover:text-cf-cream active:scale-[0.98] group-data-[on=false]/end:pointer-events-none group-data-[on=true]/end:delay-[700ms] group-data-[on=false]/end:opacity-0 motion-reduce:transition-none md:right-6 md:size-auto md:py-4 md:pl-6 md:pr-8"
                >
                  <Chevron className="size-[18px] -rotate-90 group-hover:translate-x-0 group-hover:-translate-y-0.5" />
                  {/* Below tablet width the words would run under Book a call, so only the arrow shows */}
                  <span className="leading-[1.3em] max-md:sr-only">Back to the start</span>
                </button>
              </section>
            </div>
          </div>
        </main>

        {booking && (
          <section id="book" aria-labelledby="book-heading" className="px-5 pb-28 pt-28 sm:px-8 sm:pt-36">
            <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
              <div>
                <h2 id="book-heading" tabIndex={-1} className={`${head} ${size} outline-none`}>
                  Book a call.
                </h2>
                <p className="mt-5 max-w-sm text-lg text-cf-cream-3">Twenty minutes. You see a week of output before you sign anything.</p>
              </div>
              <BookForm />
            </div>
          </section>
        )}
      </div>

      {booking && <Footer links={FOOT_LINKS} />}
      {opened && <Lightbox opened={opened} rectOf={(id) => globeRef.current?.tileRect(id) ?? opened.from} onClose={() => setOpened(null)} />}
    </div>
  );
}

function Beat({
  beat,
  index,
  setRef,
  swap,
}: {
  beat: (typeof BEATS)[number];
  index: number;
  setRef: (i: number, el: HTMLElement | null) => void;
  swap: string;
}) {
  const Tag = beat.lead ? "h1" : "h2";
  return (
    <Tag
      ref={(el: HTMLElement | null) => setRef(index, el)}
      data-pos={index === 0 ? "on" : "next"}
      className={`${head} ${size} ${shade} ${swap} absolute inset-x-0 bottom-0 mx-auto max-w-[15ch] px-6 pb-[max(4.5rem,11svh)] [text-wrap:balance] sm:max-w-none`}
    >
      {beat.text}
    </Tag>
  );
}

/** The arrow on Book a call: a chevron that leans forward on hover. */
function Chevron({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className={`shrink-0 transition-[translate] duration-200 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none ${className}`}
    >
      <path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
