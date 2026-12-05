"use client";

import type { BufferGeometry, Material, Object3D, Texture } from "three";
import { useEffect, useRef } from "react";
import { ASCENDER, MARK_PATH, XHEIGHT, wordLayout, wordPaths } from "./logo";
import { drawIcon } from "./reel-icons";
import { whenLoaded } from "./reveal";
import { SLOT_COLOURS as C } from "./slot-palette";
import { MASCOT_READY } from "./transition-mask";

/**
 * The hero slot machine, built in code with three.js (no model file). A chunky machine in charcoal
 * brushed gunmetal with chrome trim, lit by a small photo studio for its reflections: three glossy
 * magenta reels with raised cream symbols behind glass and a framed window, chasing lamps, a coin slot,
 * grooved plates, hatched grilles and vents, a lever on the right side and a print slot in the base.
 * It turns to face the pointer wherever it goes.
 *
 * It tumbles in when the loader lifts. Then, every so often and whenever you click it, the lever pulls,
 * the reels spin and land one after another on a match, the machine jumps, and a ticket prints out
 * of the slot, hangs for a moment, and slides back in.
 */

// Machine dimensions, in scene units. The body's centre is the machine's origin.
const W = 1.6;
const H = 1.2;
const D = 0.9;
const FRONT = D / 2;
const WIN = { w: 1.26, h: 0.66, y: 0.12 };
const REEL = { r: 0.29, w: 0.38, gap: 0.03 };
/** Symbols round each reel. Two runs of: mark, heart, star, bolt. */
const SYMBOLS = ["mark", "heart", "star", "bolt", "mark", "heart", "star", "bolt"] as const;
type Symbol = (typeof SYMBOLS)[number];
const N = SYMBOLS.length;
const TICKET = { w: 0.56, len: 0.4, y: -0.43 };
const TICKET_WORDS: Record<Symbol, string> = { mark: "1 OF 1", heart: "UNHERD", star: "LOOK UP", bolt: "NEW IDEA" };

/** The slot machine, in seconds from the lever pull. */
const SPIN = { reelsStart: 0.28, reelStops: [1.25, 1.7, 2.15], ticketAt: 2.45, ticketIn: 1.1, hold: 3.2, back: 0.5 };
const SPIN_END = SPIN.ticketAt + SPIN.ticketIn + SPIN.hold + SPIN.back;
const INTRO = 1.5;

const easeOutCubic = (p: number) => 1 - (1 - p) ** 3;
const easeOutBack = (p: number) => 1 + 2.6 * (p - 1) ** 3 + 1.6 * (p - 1) ** 2;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const mod = (a: number, n: number) => ((a % n) + n) % n;

function makeCanvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return { c, ctx: c.getContext("2d")! };
}

/** Draw one symbol centred on (0, 0), `size` across, in the current transform. */
function drawSymbol(ctx: CanvasRenderingContext2D, name: Symbol, size: number, color: string) {
  if (name !== "mark") return drawIcon(ctx, name, -size / 2, -size / 2, size / 10, color);
  ctx.save();
  ctx.scale(size / 6, size / 6);
  ctx.translate(-3, -3);
  ctx.fillStyle = color;
  ctx.fill(new Path2D(MARK_PATH));
  ctx.restore();
}

/**
 * The strip wrapped round every reel. Canvas x runs round the drum (upward on screen at the front),
 * canvas y runs across it (left to right), so each symbol is drawn turned a quarter.
 * Returns the sharp strip, a smeared copy for when the reel is spinning fast, and a bump map.
 */
function reelStrip() {
  const cell = 128;
  const across = Math.round((REEL.w / ((2 * Math.PI * REEL.r) / N)) * cell);
  const { c: sharp, ctx } = makeCanvas(cell * N, across);
  ctx.fillStyle = C.reel;
  ctx.fillRect(0, 0, sharp.width, sharp.height);
  ctx.imageSmoothingEnabled = false;
  // A bump map of the same symbols, so they sit raised on the drum.
  const { c: bump, ctx: bc } = makeCanvas(sharp.width, sharp.height);
  bc.fillStyle = "#000";
  bc.fillRect(0, 0, bump.width, bump.height);
  bc.filter = "blur(2px)";
  SYMBOLS.forEach((name, k) => {
    // screen x → canvas +y, screen y (down) → canvas −x. A darker copy underneath reads as a cast shadow.
    const x = (k + 0.5) * cell;
    ctx.setTransform(0, 1, -1, 0, x - 4, across / 2 + 3);
    drawSymbol(ctx, name, cell * 0.62, "rgba(110,10,60,0.45)");
    ctx.setTransform(0, 1, -1, 0, x, across / 2);
    drawSymbol(ctx, name, cell * 0.62, C.cream);
    bc.setTransform(0, 1, -1, 0, x, across / 2);
    drawSymbol(bc, name, cell * 0.62, "#fff");
  });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // Fine lines round the drum, like a moulded reel.
  ctx.fillStyle = "rgba(0,0,0,0.08)";
  for (const y of [6, 10, across - 11, across - 7]) ctx.fillRect(0, y, sharp.width, 2);

  const { c: blur, ctx: b } = makeCanvas(sharp.width, sharp.height);
  b.fillStyle = C.reel;
  b.fillRect(0, 0, blur.width, blur.height);
  const steps = 14;
  for (let i = 0; i < steps; i++) {
    b.globalAlpha = 1 / (i + 1);
    const dx = (i / steps) * cell * 0.9;
    b.drawImage(sharp, dx, 0);
    b.drawImage(sharp, dx - sharp.width, 0);
  }
  return { sharp, blur, bump };
}

/** The ticket: cream, a big word in Geist Pixel, a magenta band. Redrawn for each win. */
function createTicket(font: string) {
  const { c, ctx } = makeCanvas(400, Math.round((400 * TICKET.len) / TICKET.w));
  let n = 0;
  function paint(name: Symbol) {
    n++;
    const { width: w, height: h } = c;
    ctx.fillStyle = C.cream;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = C.ink;
    ctx.textBaseline = "top";
    ctx.font = `20px ${font}`;
    ctx.fillText("HERDUNHERD", 22, 20);
    const no = `NO. ${String(n).padStart(3, "0")}`;
    ctx.fillText(no, w - 22 - ctx.measureText(no).width, 20);
    ctx.save();
    ctx.translate(w - 56, 108);
    drawSymbol(ctx, name, 52, C.pink);
    ctx.restore();
    ctx.font = `64px ${font}`;
    ctx.fillText(TICKET_WORDS[name], 22, 74);
    ctx.fillStyle = C.pink;
    ctx.fillRect(0, h - 68, w, 68);
    ctx.fillStyle = C.cream;
    ctx.font = `22px ${font}`;
    ctx.fillText("BREAK THE HERD", 22, h - 44);
    // perforation
    ctx.fillStyle = C.ink;
    for (let x = 10; x < w; x += 16) ctx.fillRect(x, h - 76, 8, 2);
  }
  return { canvas: c, paint };
}

/** The herdunherd wordmark in cream on a dark plate, for the front of the base. */
function wordPlate() {
  const { c, ctx } = makeCanvas(512, 80);
  ctx.fillStyle = C.plate;
  ctx.fillRect(0, 0, c.width, c.height);
  const unitsH = ASCENDER + XHEIGHT;
  const s = (c.height * 0.56) / unitsH;
  ctx.translate((c.width - wordLayout.width * s) / 2, (c.height - unitsH * s) / 2 + ASCENDER * s);
  ctx.scale(s, s);
  ctx.fillStyle = C.cream;
  wordPaths.forEach((d) => ctx.fill(new Path2D(d), "evenodd"));
  return c;
}

/** Brushed metal: fine horizontal streaks, used as a roughness map so the finish reads matte with a sheen. */
function brushedCanvas() {
  const { c, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = "rgb(105,105,105)";
  ctx.fillRect(0, 0, 512, 512);
  const tones = Array.from({ length: 8 }, (_, i) => `rgba(${70 + i * 10},${70 + i * 10},${70 + i * 10},0.35)`);
  for (let i = 0; i < 2600; i++) {
    ctx.fillStyle = tones[i % tones.length];
    ctx.fillRect(Math.random() * 512 - 100, Math.random() * 512, 60 + Math.random() * 260, 1);
  }
  return c;
}

/** A linear gradient, `w` × `h`, running down (or across). */
function gradientCanvas(stops: [number, string][], across = false) {
  const { c, ctx } = makeCanvas(across ? 128 : 4, across ? 4 : 128);
  const g = across ? ctx.createLinearGradient(0, 0, 128, 0) : ctx.createLinearGradient(0, 0, 0, 128);
  stops.forEach(([o, col]) => g.addColorStop(o, col));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, c.width, c.height);
  return c;
}

/** Soft diagonal glare streaks for the glass. */
function glareCanvas() {
  const { c, ctx } = makeCanvas(256, 128);
  for (const [at, wide, a] of [
    [70, 26, 0.22],
    [110, 8, 0.16],
    [200, 14, 0.08],
  ]) {
    const g = ctx.createLinearGradient(at - wide, 0, at + wide, 0);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.5, `rgba(255,255,255,${a})`);
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.setTransform(1, 0, -0.5, 1, 32, 0);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 128);
  }
  return c;
}

/** Diagonal hatching, white on black, used as an alpha map for the grilles. */
function hatchCanvas() {
  const { c, ctx } = makeCanvas(256, 64);
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, 256, 64);
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 5;
  for (let i = -64; i < 320; i += 14) {
    ctx.beginPath();
    ctx.moveTo(i, 64);
    ctx.lineTo(i + 40, 0);
    ctx.stroke();
  }
  return c;
}

/** A soft dark ellipse for the contact shadow under the machine. */
function blobCanvas() {
  const { c, ctx } = makeCanvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(20,12,40,0.55)");
  g.addColorStop(1, "rgba(20,12,40,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return c;
}

export function SlotStage() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let disposed = false;
    let cleanup = () => {};
    const ready = () => window.dispatchEvent(new Event(MASCOT_READY));

    (async () => {
      const font = getComputedStyle(el).getPropertyValue("--f-mono").trim() || "monospace";
      const [THREE, { RoomEnvironment }, { RoundedBoxGeometry }] = await Promise.all([
        import("three"),
        import("three/addons/environments/RoomEnvironment.js"),
        import("three/addons/geometries/RoundedBoxGeometry.js"),
        document.fonts.load(`64px ${font}`).catch(() => null),
      ]);
      if (disposed) return;

      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
      } catch {
        ready();
        return;
      }
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.NeutralToneMapping;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      el.appendChild(renderer.domElement);

      const tex = (c: HTMLCanvasElement, srgb = true, aniso = 1) => {
        const t = new THREE.CanvasTexture(c);
        if (srgb) t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = aniso;
        return t;
      };

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      // A photo studio for the metal to reflect: a dim room, a big softbox overhead, tall strips either
      // side, a low fill in front and a rim light behind. These give the long streak highlights.
      const studio = new RoomEnvironment();
      for (const [w, h, x, y, z, i] of [
        [6, 3, 0, 9, 2, 9],
        [0.8, 7, -8, 1.5, 3, 7],
        [0.8, 7, 8, 1.5, 1, 5],
        [9, 1.2, 0, -0.5, 9, 2.5],
        [3, 3, -3, 4, -8, 4],
      ]) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color().setScalar(i), side: THREE.DoubleSide }));
        m.position.set(x, y, z);
        m.lookAt(0, 0, 0);
        studio.add(m);
      }
      const envTex = pmrem.fromScene(studio, 0.03).texture;
      disposeTree(studio);
      scene.environment = envTex;

      const key = new THREE.DirectionalLight(0xffffff, 2.3);
      key.position.set(-3, 6, 5);
      key.castShadow = true;
      key.shadow.mapSize.set(2048, 2048);
      Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 });
      key.shadow.radius = 6;
      key.shadow.bias = -0.0004;
      key.shadow.normalBias = 0.02;
      const rim = new THREE.DirectionalLight(0xffffff, 1.2);
      rim.position.set(4, 3, -3);
      // A front-right light for a long highlight across the chrome and the bezel.
      const glint = new THREE.PointLight(0xffffff, 6, 8, 2);
      glint.position.set(2.2, 2.4, 2.6);
      scene.add(key, rim, glint, new THREE.HemisphereLight(0xffffff, 0xf5d6e6, 0.45));

      const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ color: 0x14102a, opacity: 0.2 }));
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      // A soft contact shadow right under the machine, darker the lower it floats.
      const contactMat = new THREE.MeshBasicMaterial({ map: tex(blobCanvas(), false), transparent: true, depthWrite: false });
      const contact = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.3), contactMat);
      contact.rotation.x = -Math.PI / 2;
      contact.position.y = 0.002;
      scene.add(floor, contact);

      const camera = new THREE.PerspectiveCamera(22, 1, 0.1, 60);
      const target = new THREE.Vector3(0.05, 0.9, 0);

      // ---------- The machine ----------
      const machine = new THREE.Group();
      type Shadow = "both" | "cast";
      /** Make a mesh, place it, add it. Only the big parts cast shadows; small hardware doesn't. */
      const put = (
        geo: BufferGeometry,
        mat: Material | Material[],
        [x, y, z]: [number, number, number],
        o: { rx?: number; ry?: number; rz?: number; shadow?: Shadow; parent?: Object3D } = {},
      ) => {
        const m = new THREE.Mesh(geo, mat);
        m.position.set(x, y, z);
        m.rotation.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0);
        m.castShadow = !!o.shadow;
        m.receiveShadow = o.shadow === "both";
        (o.parent ?? machine).add(m);
        return m;
      };

      /** Charcoal gunmetal, brushed: matte with a soft sheen. */
      const brushed = tex(brushedCanvas(), false);
      brushed.wrapS = brushed.wrapT = THREE.RepeatWrapping;
      brushed.repeat.set(1.5, 1.5);
      const bodyMat = new THREE.MeshPhysicalMaterial({ color: C.body, metalness: 0.9, roughness: 1, roughnessMap: brushed, clearcoat: 0.25, clearcoatRoughness: 0.4 });
      /** Bright trim: lips, plates, the lever. */
      const chrome = new THREE.MeshStandardMaterial({ color: C.chrome, metalness: 1, roughness: 0.12, envMapIntensity: 1.2 });
      /** Darker polished metal for the inner frame, rims and hub. */
      const gunmetal = new THREE.MeshStandardMaterial({ color: C.gunmetal, metalness: 1, roughness: 0.3 });
      /** Rubber: feet, the lever grip. */
      const rubber = new THREE.MeshStandardMaterial({ color: C.rubber, roughness: 0.85 });
      /** Recesses: slots, vents, the back of the window. */
      const recess = new THREE.MeshStandardMaterial({ color: C.recess, metalness: 0.4, roughness: 0.7 });
      const glow = (intensity: number) => new THREE.MeshPhysicalMaterial({ color: C.ball, emissive: C.ball, emissiveIntensity: intensity, roughness: 0.15, clearcoat: 1 });

      const rounded = (w: number, h: number, r: number, dy = 0) => {
        const [x0, x1, y0, y1] = [-w / 2, w / 2, -h / 2 + dy, h / 2 + dy];
        const s = new THREE.Shape();
        s.moveTo(x0 + r, y0);
        s.lineTo(x1 - r, y0);
        s.quadraticCurveTo(x1, y0, x1, y0 + r);
        s.lineTo(x1, y1 - r);
        s.quadraticCurveTo(x1, y1, x1 - r, y1);
        s.lineTo(x0 + r, y1);
        s.quadraticCurveTo(x0, y1, x0, y1 - r);
        s.lineTo(x0, y0 + r);
        s.quadraticCurveTo(x0, y0, x0 + r, y0);
        return s;
      };
      const bevel = 0.06;
      const outer = () => rounded(W - 2 * bevel, H - 2 * bevel, 0.14);
      /** Extrude a shape `depth` deep with its front face at z = `front`. */
      const extrude = (shape: InstanceType<typeof THREE.Shape>, depth: number, front: number, bv = bevel) => {
        const core = Math.max(0.001, depth - 2 * bv);
        const g = new THREE.ExtrudeGeometry(shape, { depth: core, bevelEnabled: bv > 0, bevelSize: bv, bevelThickness: bv, bevelSegments: 8, curveSegments: 20 });
        g.translate(0, 0, front - core - bv);
        return g;
      };
      const withHole = (shape: InstanceType<typeof THREE.Shape>, hole: InstanceType<typeof THREE.Shape>) => (shape.holes.push(hole), shape);
      const origin: [number, number, number] = [0, 0, 0];

      // Body: a front shell with the window cut through, a solid back, and a seam where they meet.
      put(extrude(withHole(outer(), rounded(WIN.w + 2 * bevel, WIN.h + 2 * bevel, 0.1, WIN.y)), 0.42, FRONT), bodyMat, origin, { shadow: "both" });
      put(extrude(outer(), D - 0.46, FRONT - 0.46), bodyMat, origin, { shadow: "both" });
      put(extrude(withHole(rounded(W - 0.03, H - 0.03, 0.15), rounded(W - 0.2, H - 0.2, 0.08)), 0.05, FRONT - 0.415, 0), recess, origin);

      // Window: an inner gunmetal frame, a dark back, pink pointers on the win line.
      put(extrude(withHole(rounded(WIN.w + 0.02, WIN.h + 0.02, 0.09, WIN.y), rounded(WIN.w - 0.05, WIN.h - 0.05, 0.065, WIN.y)), 0.04, FRONT - 0.035, 0.01), gunmetal, origin);
      put(new THREE.PlaneGeometry(WIN.w + 0.1, WIN.h + 0.1), recess, [0, WIN.y, FRONT - 0.41]);
      const tipGeo = new THREE.ConeGeometry(0.03, 0.06, 3);
      const tipMat = glow(0.4);
      for (const sx of [-1, 1]) put(tipGeo, tipMat, [sx * (WIN.w / 2 - 0.045), WIN.y, FRONT - 0.07], { rz: (sx * Math.PI) / 2 });

      // Shading where the reels meet the frame (top heavier, as the light is overhead), and glass with a glare.
      const overlay = (map: Texture, extra: Partial<{ blending: typeof THREE.AdditiveBlending }> = {}) =>
        new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, ...extra });
      const dark = (a: number) => `rgba(0,0,0,${a})`;
      put(new THREE.PlaneGeometry(WIN.w, 0.2), overlay(tex(gradientCanvas([[0, dark(0.75)], [1, dark(0)]]))), [0, WIN.y + WIN.h / 2 - 0.1, FRONT - 0.075]);
      put(new THREE.PlaneGeometry(WIN.w, 0.14), overlay(tex(gradientCanvas([[0, dark(0)], [1, dark(0.55)]]))), [0, WIN.y - WIN.h / 2 + 0.07, FRONT - 0.075]);
      put(new THREE.PlaneGeometry(0.08, WIN.h), overlay(tex(gradientCanvas([[0, dark(0.45)], [1, dark(0)]], true))), [-WIN.w / 2 + 0.04, WIN.y, FRONT - 0.075]);
      put(new THREE.PlaneGeometry(0.08, WIN.h), overlay(tex(gradientCanvas([[0, dark(0)], [1, dark(0.45)]], true))), [WIN.w / 2 - 0.04, WIN.y, FRONT - 0.075]);
      put(new THREE.PlaneGeometry(WIN.w - 0.04, WIN.h - 0.04), overlay(tex(glareCanvas()), { blending: THREE.AdditiveBlending }), [0, WIN.y, FRONT - 0.045]);

      // Reels on one axle, each with raised rims at both edges.
      const reelZ = FRONT - 0.09 - REEL.r;
      const strip = reelStrip();
      const sharpTex = tex(strip.sharp, true, 8);
      const blurTex = tex(strip.blur, true, 8);
      const bumpTex = tex(strip.bump, false);
      const reelGeo = new THREE.CylinderGeometry(REEL.r, REEL.r, REEL.w - 0.03, 64);
      const rimGeo = new THREE.CylinderGeometry(REEL.r + 0.012, REEL.r + 0.012, 0.018, 64);
      reelGeo.rotateZ(Math.PI / 2);
      rimGeo.rotateZ(Math.PI / 2);
      const reels = [-1, 0, 1].map((i) => {
        const side = new THREE.MeshPhysicalMaterial({ map: sharpTex, bumpMap: bumpTex, bumpScale: 3, roughness: 0.32, clearcoat: 0.9, clearcoatRoughness: 0.06, emissive: 0xffffff, emissiveIntensity: 0 });
        const x = i * (REEL.w + REEL.gap);
        const mesh = put(reelGeo, [side, gunmetal, gunmetal], [x, WIN.y, reelZ], { shadow: "both" });
        for (const e of [-1, 1]) put(rimGeo, gunmetal, [x + e * (REEL.w / 2 - 0.01), WIN.y, reelZ]);
        return { mesh, side };
      });
      put(new THREE.CylinderGeometry(0.05, 0.05, WIN.w, 24), chrome, [0, WIN.y, reelZ], { rz: Math.PI / 2 });

      // Front details: a grooved plate on top, lamps and a coin slot, hatched grilles and the wordmark
      // plate below the window, the ticket slot, and a screw in each corner.
      const plateOn = (w: number, h: number, x: number, y: number, mat: Material, d = 0.022) =>
        put(new RoundedBoxGeometry(w, h, d, 2, Math.min(h, d) * 0.45), mat, [x, y, FRONT + d / 2 - 0.004]);
      plateOn(0.36, 0.06, 0, 0.53, chrome);
      const groove = new RoundedBoxGeometry(0.28, 0.008, 0.03, 2, 0.0036);
      for (const y of [0.54, 0.52]) put(groove, recess, [0, y, FRONT + 0.011]);
      // Three pink lamps on the left that chase while the reels spin.
      const lampGeo = new THREE.SphereGeometry(0.016, 16, 8);
      const lampRing = new THREE.TorusGeometry(0.02, 0.005, 8, 24);
      const lamps = [0, 1, 2].map((i) => {
        const mat = glow(0.3);
        const at: [number, number, number] = [-0.66 + i * 0.05, 0.53, FRONT + 0.004];
        put(lampGeo, mat, at);
        put(lampRing, chrome, at);
        return mat;
      });
      plateOn(0.13, 0.075, 0.6, 0.53, chrome);
      plateOn(0.014, 0.05, 0.6, 0.53, recess, 0.03);

      // Vents on the top and on the right side, at the back.
      const topVent = new THREE.BoxGeometry(0.42, 0.006, 0.018);
      const sideVent = new THREE.BoxGeometry(0.006, 0.016, 0.3);
      for (let i = 0; i < 5; i++) {
        for (const sx of [-1, 1]) put(topVent, recess, [sx * 0.36, H / 2 + 0.001, -0.32 + i * 0.05]);
        put(sideVent, recess, [W / 2 + 0.001, -0.46 + i * 0.045, -0.14]);
      }

      const grille = new THREE.MeshStandardMaterial({ color: C.grille, metalness: 1, roughness: 0.3, alphaMap: tex(hatchCanvas(), false), transparent: true });
      const grilleGeo = new THREE.PlaneGeometry(0.3, 0.075);
      for (const sx of [-1, 1]) put(grilleGeo, grille, [sx * 0.47, -0.29, FRONT + 0.002]);
      plateOn(0.6, 0.11, 0, -0.29, chrome, 0.018);
      put(new THREE.PlaneGeometry(0.56, 0.56 * (80 / 512)), new THREE.MeshStandardMaterial({ map: tex(wordPlate(), true, 8), roughness: 0.45, metalness: 0.3 }), [0, -0.29, FRONT + 0.016]);

      plateOn(TICKET.w + 0.12, 0.075, 0, TICKET.y, gunmetal, 0.02);
      plateOn(TICKET.w + 0.06, 0.022, 0, TICKET.y, recess, 0.03);

      const screwGeo = new THREE.SphereGeometry(0.02, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
      const footGeo = new THREE.CylinderGeometry(0.05, 0.058, 0.035, 24);
      for (const sx of [-1, 1])
        for (const s2 of [-1, 1]) {
          put(screwGeo, chrome, [sx * (W / 2 - 0.1), s2 * (H / 2 - 0.09), FRONT], { rx: Math.PI / 2 });
          put(footGeo, rubber, [sx * (W * 0.45 - 0.1), -H / 2 - 0.09, s2 * (D * 0.42 - 0.08)]);
        }
      put(new RoundedBoxGeometry(W * 0.9, 0.08, D * 0.84, 3, 0.03), gunmetal, [0, -H / 2 - 0.035, 0], { shadow: "cast" });

      // Lever on the right side: a layered hub, then a chrome rod with a pink ball that pivots forward.
      const hubY = WIN.y - 0.04;
      const side = { rz: Math.PI / 2 };
      put(new THREE.CylinderGeometry(0.15, 0.16, 0.07, 48), gunmetal, [W / 2 + 0.03, hubY, -0.05], { ...side, shadow: "cast" });
      put(new THREE.TorusGeometry(0.12, 0.014, 12, 48), chrome, [W / 2 + 0.07, hubY, -0.05], { ry: Math.PI / 2 });
      put(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 32), chrome, [W / 2 + 0.09, hubY, -0.05], side);
      put(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 6), gunmetal, [W / 2 + 0.13, hubY, -0.05], side);
      const lever = new THREE.Group();
      lever.position.set(W / 2 + 0.11, hubY, -0.05);
      lever.rotation.z = -0.12;
      machine.add(lever);
      put(new THREE.CylinderGeometry(0.022, 0.028, 0.52, 16), chrome, [0, 0.26, 0], { shadow: "cast", parent: lever });
      put(new THREE.CylinderGeometry(0.036, 0.036, 0.07, 24), rubber, [0, 0.45, 0], { parent: lever });
      put(new THREE.SphereGeometry(0.085, 32, 16), new THREE.MeshPhysicalMaterial({ color: C.ball, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05 }), [0, 0.55, 0], {
        shadow: "cast",
        parent: lever,
      });

      // The ticket hangs from its top edge in the slot, so growing it means scaling down from the slot;
      // its texture shows only the part that is out.
      const ticketArt = createTicket(font);
      const ticketTex = tex(ticketArt.canvas, true, 8);
      const ticketGeo = new THREE.BoxGeometry(TICKET.w, TICKET.len, 0.005);
      ticketGeo.translate(0, -TICKET.len / 2, 0);
      const ticketPivot = new THREE.Group();
      ticketPivot.position.set(0, TICKET.y - 0.01, FRONT + 0.022);
      ticketPivot.visible = false;
      machine.add(ticketPivot);
      const ticket = put(ticketGeo, new THREE.MeshStandardMaterial({ map: ticketTex, roughness: 0.5 }), origin, { shadow: "cast", parent: ticketPivot });

      // An invisible box round the machine and lever, for hover and click tests (cheaper than every part).
      const proxy = put(new THREE.BoxGeometry(W + 0.35, H + 0.3, D), new THREE.MeshBasicMaterial(), [0.12, 0.05, 0]);
      proxy.visible = false;

      const rig = new THREE.Group();
      rig.add(machine);
      scene.add(rig);
      const REST_Y = 0.12 + H / 2 + 0.22;

      // ---------- Behaviour ----------
      const clock = new THREE.Clock();
      const pointer = { x: 0, y: 0, cx: -1, cy: -1, moved: false };
      const look = { x: 0, y: 0 };
      let hovering = false;
      let visible = true;
      let introAt = -1;
      let spinAt = -100;
      let pokeAt = -10;
      let nextAuto = Infinity;
      let winSym = Math.floor(Math.random() * 4);
      const reelFrom = [0, 1, 2].map(() => Math.floor(Math.random() * N));
      const reelTo = [...reelFrom];
      const reelPos = [...reelFrom];

      const pull = (t: number) => {
        if (t - spinAt < SPIN_END) return;
        spinAt = t;
        winSym = (winSym + 1) % 4; // mark, heart, star, bolt
        reelTo.forEach((to, i) => {
          const from = mod(to, N);
          reelFrom[i] = from;
          reelTo[i] = from + N * (3 + i) + mod(winSym - from, 4);
        });
        ticketArt.paint(SYMBOLS[winSym]);
        ticketTex.needsUpdate = true;
      };

      const ray = new THREE.Raycaster();
      const ndc = new THREE.Vector2();
      const hitTest = (cx: number, cy: number) => {
        const r = el.getBoundingClientRect();
        if (cy < r.top || cy > r.bottom) return false;
        ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
        ray.setFromCamera(ndc, camera);
        return ray.intersectObject(proxy).length > 0;
      };
      // Pointer moves only record where the pointer is; the hover test runs once per frame.
      const onMove = (e: PointerEvent) => {
        pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
        pointer.cx = e.clientX;
        pointer.cy = e.clientY;
        pointer.moved = true;
      };
      const onDown = (e: PointerEvent) => {
        if (!hitTest(e.clientX, e.clientY)) return;
        pokeAt = clock.elapsedTime;
        pull(clock.elapsedTime);
        nextAuto = clock.elapsedTime + SPIN_END + 7;
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      el.addEventListener("pointerdown", onDown);

      const resize = () => {
        const w = el.clientWidth || 1;
        const h = el.clientHeight || 1;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
        const halfW = camera.aspect < 1 ? 1.1 : 1.32;
        const d = Math.max(0.98 / Math.tan(halfFov), halfW / (Math.tan(halfFov) * camera.aspect));
        camera.position.set(target.x + d * 0.2, target.y + d * 0.24, target.z + d);
        camera.lookAt(target);
        camera.updateProjectionMatrix();
      };
      const ro = new ResizeObserver(resize);
      ro.observe(el);
      resize();

      // Tumble in once the loader has lifted, then start playing on its own.
      const stopWaiting = reduce
        ? () => {}
        : whenLoaded(() => {
            introAt = clock.elapsedTime;
            nextAuto = introAt + INTRO + 0.5;
          });

      /** Where reel i is, in symbols, s seconds after the pull: fast, easing into its stop, then a clunk. */
      const reelAt = (i: number, s: number) => {
        const stop = SPIN.reelStops[i];
        const p = clamp01((s - SPIN.reelsStart) / (stop - SPIN.reelsStart));
        const after = s - stop;
        const clunk = after > 0 ? Math.sin(after * 18) * Math.exp(-after * 9) * 0.18 : 0;
        return reelFrom[i] + (reelTo[i] - reelFrom[i]) * easeOutCubic(p) + clunk;
      };
      /** How far the ticket is out (0 to 1): prints in little steps, hangs, slides back in. */
      const ticketOut = (s: number) => {
        const p = (s - SPIN.ticketAt) / SPIN.ticketIn;
        if (p <= 0) return 0;
        if (p < 1) return clamp01(p + Math.sin(p * Math.PI * 9) * 0.03 * (1 - p));
        const q = (s - SPIN.ticketAt - SPIN.ticketIn - SPIN.hold) / SPIN.back;
        return q <= 0 ? 1 : 1 - clamp01(q) ** 2;
      };

      let raf = 0;
      let first = true;
      const frame = () => {
        raf = 0;
        // Offscreen, the loop stops entirely; the IntersectionObserver restarts it.
        if (!visible && !first) return;
        raf = requestAnimationFrame(frame);
        const dt = Math.min(clock.getDelta(), 0.05);
        const t = clock.elapsedTime;
        const motion = reduce ? 0 : 1;
        const k = (s: number) => Math.min(1, dt * s);

        if (pointer.moved) {
          pointer.moved = false;
          const h = hitTest(pointer.cx, pointer.cy);
          if (h !== hovering) {
            hovering = h;
            el.style.cursor = h ? "pointer" : "";
          }
        }

        const ie = easeOutBack(reduce ? 1 : introAt < 0 ? 0 : clamp01((t - introAt) / INTRO));
        if (motion && t > nextAuto && !hovering) {
          pull(t);
          nextAuto = t + SPIN_END + 5 + Math.random() * 4;
        }
        const spin = t - spinAt;
        const spinning = spin < SPIN_END;
        const win = spin - SPIN.reelStops[2];
        const flashing = spinning && win > 0 && win < 1.4;
        const flashOn = Math.floor(win * 8) % 2 === 0;

        look.x += (pointer.x - look.x) * k(5);
        look.y += (pointer.y - look.y) * k(5);

        // Squash when poked and when the last reel lands.
        const since = t - pokeAt;
        const squash =
          (since < 0.6 ? Math.sin((since / 0.6) * Math.PI) * Math.exp(-since * 3) * 0.6 : 0) +
          (win > 0 && win < 0.7 ? Math.sin((win / 0.7) * Math.PI) * Math.exp(-win * 2.5) : 0);

        // It turns to face the pointer, wherever it is on the page, and drifts a little toward it.
        rig.rotation.y += (look.x * 0.45 - 0.24 + Math.sin(t * 0.5) * 0.04 * motion - rig.rotation.y) * k(4);
        rig.position.x += (look.x * 0.14 - rig.position.x) * k(3);
        machine.rotation.set(look.y * 0.22 + (1 - ie) * -0.9, (1 - ie) * -1.6, Math.sin(t * 1.1) * 0.02 * motion + (1 - ie) * 0.5);
        machine.position.y = REST_Y + (1 - ie) * 0.7 + (Math.sin(t * 1.6) * 0.025 + squash * 0.14) * motion;
        contact.position.x = rig.position.x;
        contactMat.opacity = ie * (0.9 - (machine.position.y - REST_Y) * 1.5);
        const grow = 0.55 + 0.45 * ie;
        machine.scale.set(grow * (1 + squash * 0.05), grow * (1 - squash * 0.07), grow * (1 + squash * 0.05));

        // Lever: yanked forward and down, then springs back.
        const pullAmt = !spinning ? 0 : spin < 0.14 ? easeOutCubic(spin / 0.14) : Math.exp(-(spin - 0.14) * 6) * Math.cos((spin - 0.14) * 13);
        lever.rotation.x = pullAmt * 1.05;

        // Lamps: a chase while spinning, flashing when they land, a slow breath otherwise.
        lamps.forEach((m, i) => {
          if (spinning && win < 0) m.emissiveIntensity = Math.floor(spin * 10) % 3 === i ? 2.2 : 0.2;
          else if (flashing) m.emissiveIntensity = flashOn ? 0.4 : 2.4;
          else m.emissiveIntensity = 0.35 + Math.sin(t * 2 + i) * 0.15;
        });

        // Reels, with the smeared strip while they are fast. The raised symbols only show when still.
        reels.forEach((r, i) => {
          const pos = spinning ? reelAt(i, spin) : reelTo[i];
          const fast = Math.abs(pos - reelPos[i]) / Math.max(dt, 1e-3) > 5;
          reelPos[i] = pos;
          r.mesh.rotation.x = ((pos + 0.5) * 2 * Math.PI) / N;
          r.side.map = fast ? blurTex : sharpTex;
          r.side.bumpScale = fast ? 0 : 3;
          // The window flashes when all three line up.
          r.side.emissiveIntensity = flashing && flashOn ? 0.18 : 0;
        });

        const out = spinning ? ticketOut(spin) : 0;
        ticketPivot.visible = out > 0.002;
        if (ticketPivot.visible) {
          ticket.scale.y = out;
          ticketTex.repeat.y = out;
          ticketPivot.rotation.x = -0.55 * out + Math.sin(t * 2.4) * 0.04 * out * motion;
        }

        renderer.render(scene, camera);
        if (first) {
          first = false;
          ready();
        }
      };

      const io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !raf && !first) {
          clock.getDelta();
          raf = requestAnimationFrame(frame);
        }
      });
      io.observe(el);

      // Compile every shader before the first frame, off the main thread where the browser allows it,
      // so the loader doesn't lift onto a stalled page.
      await renderer.compileAsync(scene, camera).catch(() => null);
      if (!disposed) frame();

      cleanup = () => {
        cancelAnimationFrame(raf);
        stopWaiting();
        ro.disconnect();
        io.disconnect();
        window.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerdown", onDown);
        disposeTree(scene, [sharpTex, blurTex, bumpTex]);
        envTex.dispose();
        pmrem.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
      if (disposed) cleanup();
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return <div ref={host} className="mascot" data-mascot role="img" aria-label="The herdunherd slot machine. Click it to pull the lever." />;
}

/** Dispose every geometry, material and texture under `root`, plus any `extra` textures not currently on a material. */
function disposeTree(root: Object3D, extra: Texture[] = []) {
  const textures = new Set(extra);
  root.traverse((o) => {
    const m = o as Object3D & { isMesh?: boolean; geometry?: BufferGeometry; material?: Material | Material[] };
    if (!m.isMesh) return;
    m.geometry?.dispose();
    for (const mat of [m.material ?? []].flat()) {
      for (const v of Object.values(mat)) if (v && (v as Texture).isTexture) textures.add(v as Texture);
      mat.dispose();
    }
  });
  textures.forEach((t) => t.dispose());
}
