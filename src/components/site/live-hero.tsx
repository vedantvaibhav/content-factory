"use client";

import { useEffect, useRef, type RefObject } from "react";

/** One set of the live hero, as written by scripts/export_live.py into public/hero-live/manifest.json. */
export type LiveSet = {
  name: string;
  /** Has a sign-off frame for the flicker. */
  off: boolean;
  /** Off/on frame pairs inside a 4 s, 24 fps cycle. */
  flicker: number[];
  /** His hips and the top of his head, 0..1 from the top of the picture (breathing pivot). */
  hip: number;
  head: number;
  /** His swiping hand, 0..1 of the picture: flicks up and back while he scrolls his phone. */
  thumb?: number[];
  /** Has a look-up layer (him looking at the viewer). */
  up?: boolean;
  /** Eye centres in the look-up layer, 0..1, and the pop radius (in picture-height units). */
  eyes?: number[][];
  eyeR?: number;
  /** The Blender move from scrolling to looking up: frames on a sprite sheet over box (0..1 x, y, w, h). */
  anim?: { box: number[]; cols: number; rows: number; n: number };
};

/**
 * Written by the parent on scroll. look: 0..1, how far he has looked up (tied to scroll position).
 * speed: how fast the page is moving (px/s), which pops his eyes while you scroll.
 */
export type LiveControl = { look: number; speed: number };

type Props = {
  base: string;
  sets: LiveSet[];
  hold: number;
  wipe: number;
  control: RefObject<LiveControl>;
  label: string;
  onFail?: () => void;
};

const IMG_ASPECT = 16 / 9;
const ZOOM = 1.045; // overscan so parallax never shows an edge
const BREATH = 0.0055; // upper body rises this much at the top of a breath
const BREATH_S = 4; // one breath every 4 s
const POP_REST = 1.12; // eyes a little popped once he has looked up
const POP_SPEED = 0.28; // and up to this much more while the page is moving

const VS = `#version 300 es
in vec2 aPos;
out vec2 vS;
void main() {
  vS = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FS = `#version 300 es
precision highp float;
in vec2 vS;
out vec4 o;
uniform sampler2D uA;
uniform sampler2D uB;
uniform float uMix;
uniform vec2 uScale;
uniform vec2 uShift;
uniform float uClip;
uniform int uMode;          // 0 set, 1 him, 2 wipe line
uniform float uHip;
uniform float uBreath;
uniform vec2 uEye0;
uniform vec2 uEye1;
uniform float uEyeR;
uniform float uPop;
uniform float uGain;
uniform float uLineX;
uniform float uLineW;
uniform vec2 uThumb;
uniform float uSwipe;
uniform vec4 uBox;
uniform vec2 uGrid;
uniform vec2 uHalf;
uniform float uF0;
uniform float uF1;

vec2 bulge(vec2 uv, vec2 c) {
  vec2 d = (uv - c) * vec2(${IMG_ASPECT.toFixed(6)}, 1.0);
  float r = length(d) / uEyeR;
  if (r >= 1.0) return uv;
  float k = mix(1.0 / uPop, 1.0, smoothstep(0.0, 1.0, r));
  return c + (uv - c) * k;
}

void main() {
  if (uMode == 2) {
    if (abs(vS.x - uLineX) > uLineW) discard;
    o = vec4(0.953, 0.933, 0.902, 1.0);
    return;
  }
  if (vS.x < uClip) discard;
  vec2 uv = (vS - 0.5) * uScale + 0.5 + uShift;
  if (uMode == 3) {
    // a frame of the Blender look-up move, from the sprite sheet, blended with the next one
    vec2 bl = (uv - uBox.xy) / uBox.zw;
    if (bl.x < 0.0 || bl.y < 0.0 || bl.x > 1.0 || bl.y > 1.0) discard;
    bl = clamp(bl, uHalf, 1.0 - uHalf);
    vec2 c0 = vec2(mod(uF0, uGrid.x), floor(uF0 / uGrid.x));
    vec2 c1 = vec2(mod(uF1, uGrid.x), floor(uF1 / uGrid.x));
    vec4 f = mix(texture(uA, (c0 + bl) / uGrid), texture(uA, (c1 + bl) / uGrid), uMix);
    f.rgb *= uGain;
    o = f;
    return;
  }
  if (uMode == 1 && uv.y < uHip) uv.y = uHip - (uHip - uv.y) / (1.0 + uBreath);
  if (uMode == 1 && uSwipe > 0.0) {
    // thumb swipe: the hand around uThumb slides up by uSwipe, fading out over ~50 px
    vec2 d = (uv - uThumb) * vec2(${IMG_ASPECT.toFixed(6)}, 1.0);
    float w = 1.0 - smoothstep(0.012, 0.05, length(d));
    uv.y += uSwipe * w;
  }
  vec2 uvB = uv;
  if (uMode == 1 && uPop > 1.001) uvB = bulge(bulge(uv, uEye0), uEye1);
  vec4 a = texture(uA, uv);
  vec4 b = texture(uB, uvB);
  vec4 c = mix(a, b, uMix);
  c.rgb *= uGain;
  o = c;
}`;

type Tex = { bg: WebGLTexture; off?: WebGLTexture; char: WebGLTexture; up?: WebGLTexture };

/**
 * The hero, drawn live: each set is the room behind and him on a card in front, with a slow drift, breathing and the sign flickering, and a line wipe between sets. The loop never
 * stops; as the visitor scrolls he puts the phone down and looks up at them (tied to the scroll),
 * and his eyes widen with the speed of the scroll.
 */
export function LiveHero({ base, sets, hold, wipe, control, label, onFail }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const failRef = useRef(onFail);
  useEffect(() => {
    failRef.current = onFail;
  }, [onFail]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true });
    if (!gl) {
      failRef.current?.();
      return;
    }

    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "shader");
      return s;
    };
    let prog: WebGLProgram;
    try {
      prog = gl.createProgram()!;
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("link");
    } catch {
      failRef.current?.();
      return;
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const U = (n: string) => gl.getUniformLocation(prog, n);
    const u = {
      A: U("uA"), B: U("uB"), mix: U("uMix"), scale: U("uScale"), shift: U("uShift"), clip: U("uClip"),
      mode: U("uMode"), hip: U("uHip"), breath: U("uBreath"), eye0: U("uEye0"), eye1: U("uEye1"),
      eyeR: U("uEyeR"), pop: U("uPop"), gain: U("uGain"), lineX: U("uLineX"), lineW: U("uLineW"),
      thumb: U("uThumb"), swipe: U("uSwipe"), box: U("uBox"), grid: U("uGrid"), half: U("uHalf"), f0: U("uF0"), f1: U("uF1"),
    };
    gl.uniform1i(u.A, 0);
    gl.uniform1i(u.B, 1);

    /* ---------- textures: set 0 first, then the next, then the rest, one at a time ---------- */
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    const need = Math.max(canvas.clientWidth, canvas.clientHeight * IMG_ASPECT) * dpr;
    const size = need > 1500 ? 2048 : 1280;
    const tex = new Map<number, Tex>();
    let alive = true;

    const upload = (img: HTMLImageElement, mips = true) => {
      const t = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); // filter in premultiplied space: no dark fringes
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      if (mips) gl.generateMipmap(gl.TEXTURE_2D); // not on sprite sheets: mips would bleed between frames
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    };
    const load = async (src: string) => {
      const img = new window.Image();
      img.decoding = "async";
      img.src = src;
      await img.decode();
      return img;
    };
    const loadSet = async (i: number) => {
      const s = sets[i];
      const d = `${base}/${s.name}`;
      const [bg, off, char, up] = await Promise.all([
        load(`${d}/bg-${size}.webp`),
        s.off ? load(`${d}/bg-off-${size}.webp`) : null,
        load(`${d}/char-${size}.webp`),
        s.up ? load(`${d}/up-${size}.webp`) : null,
      ]);
      if (!alive) return;
      tex.set(i, { bg: upload(bg), off: off ? upload(off) : undefined, char: upload(char), up: up ? upload(up) : undefined });
    };
    // look-up move sheets load only once someone scrolls: the current set's, then each next one
    const animTex = new Map<number, WebGLTexture>();
    const animWant = new Set<number>();
    const wantAnim = (i: number) => {
      if (!sets[i].anim || animWant.has(i)) return;
      animWant.add(i);
      load(`${base}/${sets[i].name}/anim-${size}.webp`)
        .then((img) => {
          if (alive) animTex.set(i, upload(img, false));
        })
        .catch(() => {});
    };
    (async () => {
      try {
        for (let i = 0; i < sets.length && alive; i++) await loadSet(i);
      } catch {
        if (alive && !tex.size) failRef.current?.();
      }
    })();

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);

    /* ---------- loop ---------- */
    const seg = hold + wipe;
    const N = sets.length;
    let t = 0;
    let last = performance.now();
    let react = 0;
    let pop = 1;
    let popV = 0;
    let announced = false;
    let lastState = "";
    let raf = 0;

    const flickerOff = (s: LiveSet, now: number) => {
      if (!s.off || !s.flicker.length) return false;
      const f = Math.floor(((now / 1000) % 4) * 24) + 1;
      for (let i = 0; i + 1 < s.flicker.length; i += 2) if (f >= s.flicker[i] && f < s.flicker[i + 1]) return true;
      return false;
    };

    // thumb flick curve (picture-height units): up fast, back slower; flicks at 0 s and 0.85 s of 2.8 s
    const swipeAt = (now: number) => {
      const c = (now / 1000) % 2.8;
      const flick = (t: number) => (t < 0 || t > 0.55 ? 0 : t < 0.12 ? Math.sin(((t / 0.12) * Math.PI) / 2) : 0.5 + 0.5 * Math.cos(((t - 0.12) / 0.43) * Math.PI));
      return 0.009 * Math.max(flick(c), flick(c - 0.85));
    };

    const drawSet = (i: number, clip: number, mixUp: number, now: number, scale: [number, number], drift: [number, number]) => {
      const s = sets[i];
      const tx = tex.get(i)!;
      const off = flickerOff(s, now);
      gl.uniform2f(u.scale, scale[0], scale[1]);
      gl.uniform1f(u.clip, clip);
      // the room
      gl.uniform1i(u.mode, 0);
      gl.uniform2f(u.shift, drift[0] * 0.6, drift[1] * 0.6);
      gl.uniform1f(u.mix, off && tx.off ? 1 : 0);
      gl.uniform1f(u.gain, 1);
      gl.uniform1f(u.pop, 1);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tx.bg);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, tx.off ?? tx.bg);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      // him, mid-move: a frame of the Blender look-up move
      const an = s.anim;
      const sheet = animTex.get(i);
      if (an && sheet && mixUp > 0.002 && mixUp < 0.998) {
        const f = mixUp * (an.n - 1);
        const f0 = Math.floor(f);
        gl.uniform1i(u.mode, 3);
        gl.uniform2f(u.shift, drift[0], drift[1]);
        gl.uniform4f(u.box, an.box[0], an.box[1], an.box[2], an.box[3]);
        gl.uniform2f(u.grid, an.cols, an.rows);
        gl.uniform2f(u.half, 0.5 / (an.box[2] * size), 0.5 / ((an.box[3] * size) / IMG_ASPECT)); // half a texel: no bleed
        gl.uniform1f(u.f0, f0);
        gl.uniform1f(u.f1, Math.min(an.n - 1, f0 + 1));
        gl.uniform1f(u.mix, f - f0);
        gl.uniform1f(u.gain, off ? 0.94 : 1);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, sheet);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
        return;
      }
      // him (resting card, or the look-up card once he has looked up; a quick swap if the move isn't loaded)
      gl.uniform1i(u.mode, 1);
      gl.uniform2f(u.shift, drift[0], drift[1]);
      gl.uniform1f(u.hip, s.hip);
      gl.uniform1f(u.breath, BREATH * (0.5 - 0.5 * Math.cos((2 * Math.PI * now) / 1000 / BREATH_S)));
      gl.uniform1f(u.mix, tx.up ? mixUp : 0);
      gl.uniform1f(u.gain, off ? 0.94 : 1);
      // keeps scrolling his phone: two quick thumb flicks, then a pause (only while he's on it)
      const th = s.thumb;
      gl.uniform1f(u.swipe, th && mixUp < 0.002 ? swipeAt(now) : 0);
      if (th) gl.uniform2f(u.thumb, th[0], th[1]);
      const e = s.eyes;
      if (e && e.length === 2 && mixUp > 0) {
        gl.uniform2f(u.eye0, e[0][0], e[0][1]);
        gl.uniform2f(u.eye1, e[1][0], e[1][1]);
        gl.uniform1f(u.eyeR, s.eyeR ?? 0.01);
        gl.uniform1f(u.pop, pop);
      }
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tx.char);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, tx.up ?? tx.char);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.25, (now - last) / 1000); // real time, so slow devices keep pace
      last = now;
      if (!visible || !tex.has(0)) return;

      // size
      const w = Math.round(canvas.clientWidth * dpr);
      const h = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      const ca = w / h;
      const scale: [number, number] = ca > IMG_ASPECT ? [1 / ZOOM, IMG_ASPECT / ca / ZOOM] : [ca / IMG_ASPECT / ZOOM, 1 / ZOOM];

      // timeline: always running; only waits at a wipe if the next set hasn't loaded yet
      {
        const k0 = Math.floor(t / seg) % N;
        const l0 = t - Math.floor(t / seg) * seg;
        if (l0 + dt > hold && l0 <= hold && !tex.has((k0 + 1) % N)) t = Math.floor(t / seg) * seg + hold;
        else t += dt;
      }
      const k = Math.floor(t / seg) % N;
      const local = t - Math.floor(t / seg) * seg;
      const wiping = local > hold;

      // reaction follows the scroll: how far he has looked up, and eyes that widen with scroll speed
      const look = control.current?.look ?? 0;
      const speed = control.current?.speed ?? 0;
      react += (look - react) * (1 - Math.exp(-dt * 14));
      if (look > 0) {
        wantAnim(k);
        wantAnim((k + 1) % N);
      }
      // eyes pop once he has finished looking up, more while the page is moving
      const popTarget = react > 0.98 ? POP_REST + POP_SPEED * Math.min(1, speed / 2500) : 1;
      for (let left = dt; left > 0; left -= 1 / 120) {
        const h = Math.min(left, 1 / 120); // small fixed steps keep it stable at any fps
        popV += (-(pop - popTarget) * 180 - popV * 26) * h; // critically damped: no wobble
        pop = Math.max(1, pop + popV * h);
      }

      // a slow drift (in picture units); no mouse parallax
      const ts = now / 1000;
      const drift: [number, number] = [Math.sin((ts * 2 * Math.PI) / 9) * 0.004, Math.cos((ts * 2 * Math.PI) / 11) * 0.0025];

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      drawSet(k, 0, react, now, scale, drift);
      if (wiping) {
        const next = (k + 1) % N;
        const P = 1 - (local - hold) / wipe;
        const x = Math.pow(P, 3);
        drawSet(next, x, react, now, scale, drift);
        gl.uniform1i(u.mode, 2);
        gl.uniform1f(u.lineX, x);
        gl.uniform1f(u.lineW, (1.5 * dpr) / w);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
      if (!announced) {
        announced = true;
        canvas.dataset.ready = "1";
      }
      // state for tests and debugging, written only when it changes
      const state = `${sets[k].name} ${react.toFixed(1)} ${tex.size} ${wiping}`;
      if (state !== lastState) {
        lastState = state;
        canvas.dataset.set = sets[k].name;
        canvas.dataset.react = react.toFixed(1);
        canvas.dataset.loaded = String(tex.size);
        canvas.dataset.wipe = wiping ? "1" : "0";
      }
    };
    raf = requestAnimationFrame(frame);

    const lost = (e: Event) => {
      e.preventDefault();
      failRef.current?.();
    };
    canvas.addEventListener("webglcontextlost", lost);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      canvas.removeEventListener("webglcontextlost", lost);
      io.disconnect();
      tex.forEach((x) => [x.bg, x.off, x.char, x.up].forEach((tt) => tt && gl.deleteTexture(tt)));
      animTex.forEach((tt) => gl.deleteTexture(tt));
    };
  }, [base, sets, hold, wipe, control]);

  return <canvas ref={canvasRef} role="img" aria-label={label} className="absolute inset-0 h-full w-full" />;
}
