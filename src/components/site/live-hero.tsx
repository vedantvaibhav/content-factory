"use client";

import { useEffect, useRef, type RefObject } from "react";

/** The live hero's scene, as written by scripts/export_live.py into public/hero-live/manifest.json. */
export type LiveSet = {
  name: string;
  /** Has a sign-off frame (the sign dimmed), for the shimmer. */
  off: boolean;
  /** His hips and the top of his head, 0..1 from the top of the picture (breathing pivot). */
  hip: number;
  head: number;
  /** His swiping hand, 0..1 of the picture: flicks up and back while he scrolls his phone. */
  thumb?: number[];
  /** His eyes [cx, cy, rx, ry, lid slope] and brows [cx, cy, r], 0..1 of the picture (r, ry: of its height). */
  face?: { eyes: number[][]; brows: number[][] };
  /** Has a look-up layer (him + seat looking at the viewer). */
  up?: boolean;
  /** Eye centres in the look-up layer, 0..1, and their radius (picture-height units): blinks while he looks at you. */
  eyes?: number[][];
  eyeR?: number;
  /** The Blender move from scrolling to looking up: frames on a sprite sheet over box (0..1 x, y, w, h). */
  anim?: { box: number[]; cols: number; rows: number; n: number };
};

/** Written by the parent on scroll. look: 1 to have him look up at the viewer, 0 back to his phone. */
export type LiveControl = { look: number };

type Props = {
  base: string;
  set: LiveSet;
  control: RefObject<LiveControl>;
  label: string;
  onFail?: () => void;
};

const IMG_ASPECT = 16 / 9;
const ZOOM = 1.045; // overscan so the drift never shows an edge
const BREATH = 0.0055; // upper body rises this much at the top of a breath
const BREATH_S = 4; // one breath every 4 s
const LOOK_S = 0.55; // the move from his phone to looking up at you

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
uniform int uMode;          // 0 room, 1 him, 3 him mid-move
uniform int uPose;          // him: 0 on his phone, 1 looking up (uA is then the look-up layer)
uniform float uHip;
uniform float uBreath;
uniform vec2 uThumb;
uniform float uSwipe;
uniform vec4 uEye0;         // eyes on his phone: centre, radii
uniform vec4 uEye1;
uniform vec2 uSlope;        // their lid lines' slope (dy/dx in picture units)
uniform float uBlink;       // 0 open .. 1 shut
uniform float uGlance;      // eyes' contents shift sideways (picture units)
uniform vec3 uBrow0;        // brows: centre, radius
uniform vec3 uBrow1;
uniform float uBrowLift;    // picture units
uniform vec3 uUp0;          // look-up eyes: centre, radius (picture height)
uniform vec3 uUp1;
uniform vec4 uHole;         // him: skip this box (x, y, w, h) while the move is drawn there
uniform vec4 uBox;          // the move: its box, sprite grid, half a texel, frames (uMix blends them)
uniform vec2 uGrid;
uniform vec2 uHalf;
uniform float uF0;
uniform float uF1;

// a glance slides what's inside the eye sideways
vec2 glance(vec2 uv, vec4 e) {
  float inside = 1.0 - smoothstep(0.8, 1.25, length((uv - e.xy) / e.zw));
  return uv - vec2(uGlance * inside, 0.0);
}

// a blink paints the lid down over the eye: skin from just above it, with a lash line at its edge
vec4 lid(vec4 c, vec2 uv, vec4 e, float slope) {
  float inside = 1.0 - smoothstep(0.75, 1.0, length((uv - e.xy) / (e.zw * vec2(1.3, 1.45))));
  if (inside <= 0.0) return c;
  float top = e.y - e.w + slope * (uv.x - e.x);
  float edge = top + uBlink * 2.15 * e.w;
  float cov = inside * (1.0 - smoothstep(edge - 0.06 * e.w, edge + 0.06 * e.w, uv.y));
  c = mix(c, texture(uA, vec2(uv.x, top - 0.45 * e.w - max(edge - uv.y, 0.0) * 0.25)), cov);
  float lash = inside * (1.0 - smoothstep(0.0, 0.18 * e.w, abs(uv.y - edge))) * smoothstep(0.15, 0.5, uBlink)
    * step(abs(uv.x - e.x), 1.05 * e.z);
  c.rgb *= 1.0 - 0.65 * lash;
  return c;
}

// looking up, his eyes are wide and round: the lid is a dome of skin from one spot above the eye,
// shaded a touch toward its edge, coming down to a lash line
vec4 lidUp(vec4 c, vec2 uv, vec3 e) {
  vec2 r2 = vec2(e.z * ${(9 / 16).toFixed(6)}, e.z);
  float inside = 1.0 - smoothstep(0.8, 1.0, length((uv - e.xy) / (r2 * 1.32)));
  if (inside <= 0.0) return c;
  float top = e.y - 1.2 * e.z;
  float edge = top + uBlink * 2.25 * e.z;
  float cov = inside * (1.0 - smoothstep(edge - 0.06 * e.z, edge + 0.06 * e.z, uv.y)) * smoothstep(top - 0.15 * e.z, top + 0.1 * e.z, uv.y);
  vec4 l = texture(uA, vec2(e.x + (uv.x - e.x) * 0.35, e.y - 1.75 * e.z));
  l.rgb *= 1.0 - 0.07 * smoothstep(top, edge, uv.y);
  c = mix(c, l, cov);
  float lash = (1.0 - smoothstep(0.0, 0.18 * e.z, abs(uv.y - edge))) * smoothstep(0.15, 0.5, uBlink)
    * (1.0 - smoothstep(0.85 * r2.x, 1.12 * r2.x, abs(uv.x - e.x)));
  c.rgb *= 1.0 - 0.65 * lash;
  return c;
}

vec2 brow(vec2 uv, vec3 b) {
  vec2 d = (uv - b.xy) * vec2(${IMG_ASPECT.toFixed(6)}, 1.0);
  return uv + vec2(0.0, uBrowLift * (1.0 - smoothstep(0.0, b.z, length(d))));
}

void main() {
  vec2 uv = (vS - 0.5) * uScale + 0.5 + uShift;
  if (uMode == 0) {
    // the room; uMix dims the sign (the shimmer), only sampled while it's on
    o = uMix > 0.0 ? mix(texture(uA, uv), texture(uB, uv), uMix) : texture(uA, uv);
    return;
  }
  if (uMode == 3) {
    // a frame of the Blender move from the sprite sheet, blended with the next one
    vec2 bl = (uv - uBox.xy) / uBox.zw;
    if (bl.x < 0.0 || bl.y < 0.0 || bl.x > 1.0 || bl.y > 1.0) discard;
    bl = clamp(bl, uHalf, 1.0 - uHalf);
    vec2 c0 = vec2(mod(uF0, uGrid.x), floor(uF0 / uGrid.x));
    vec2 c1 = vec2(mod(uF1, uGrid.x), floor(uF1 / uGrid.x));
    o = mix(texture(uA, (c0 + bl) / uGrid), texture(uA, (c1 + bl) / uGrid), uMix);
    return;
  }
  if (uv.x >= uHole.x && uv.y >= uHole.y && uv.x < uHole.x + uHole.z && uv.y < uHole.y + uHole.w) discard;
  if (uv.y < uHip) uv.y = uHip - (uHip - uv.y) / (1.0 + uBreath);
  if (uSwipe > 0.0) {
    // thumb swipe: the hand around uThumb slides up by uSwipe, fading out over ~50 px
    vec2 d = (uv - uThumb) * vec2(${IMG_ASPECT.toFixed(6)}, 1.0);
    uv.y += uSwipe * (1.0 - smoothstep(0.012, 0.05, length(d)));
  }
  bool face = uPose == 0 && uEye0.z > 0.0;
  if (face && uBrowLift > 0.0) uv = brow(brow(uv, uBrow0), uBrow1);
  if (face && uGlance != 0.0) uv = glance(glance(uv, uEye0), uEye1);
  vec4 c = texture(uA, uv);
  if (face && uBlink > 0.001) c = lid(lid(c, uv, uEye0, uSlope.x), uv, uEye1, uSlope.y);
  if (uPose == 1 && uUp0.z > 0.0 && uBlink > 0.001) c = lidUp(lidUp(c, uv, uUp0), uv, uUp1);
  o = c;
}`;

const rand = (a: number, b: number) => a + Math.random() * (b - a);
/** Piecewise-linear keyframes [t, v][] at t (seconds since start). */
const keys = (k: number[][], t: number) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t < k[i][0]) return k[i - 1][1] + ((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])) * (k[i][1] - k[i - 1][1]);
  return k[k.length - 1][1];
};
// one blink: lid down fast, back a touch slower
const BLINK = [[0, 0], [0.07, 1], [0.1, 1], [0.2, 0]];
// the sign shimmers: a couple of quick dips and a soft one (0 lit .. 1 dimmed)
const SHIMMER = [[0, 0], [0.04, 0.8], [0.09, 0.1], [0.14, 0.65], [0.2, 0], [0.42, 0.3], [0.62, 0]];
// brows: up, hold, down (as if something on the phone caught his eye)
const BROWS = [[0, 0], [0.25, 1], [1.0, 1], [1.35, 0]];
// eyes glance to the side and back
const GLANCE = [[0, 0], [0.12, 1], [0.95, 1], [1.15, 0]];

/**
 * The hero, drawn live: the room behind and him (with his seat) on a card in front, with a slow
 * drift and breathing; he keeps scrolling his phone (thumb flicks), blinks, glances and raises his
 * brows now and then, and the sign shimmers every 5 to 10 s. When the parent asks (control.look,
 * on scroll) he puts the phone down and looks up at the visitor (the Blender move, then the look-up
 * layer, still blinking), and back to his phone when it stops asking.
 */
export function LiveHero({ base, set: s, control, label, onFail }: Props) {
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
      const x = gl.createShader(type)!;
      gl.shaderSource(x, src);
      gl.compileShader(x);
      if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) || "shader");
      return x;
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
      mix: U("uMix"), scale: U("uScale"), shift: U("uShift"), mode: U("uMode"), pose: U("uPose"),
      breath: U("uBreath"), swipe: U("uSwipe"), blink: U("uBlink"), glance: U("uGlance"), browLift: U("uBrowLift"),
      hole: U("uHole"), f0: U("uF0"), f1: U("uF1"),
    };

    // fixed for the scene: set once
    gl.uniform1i(U("uA"), 0);
    gl.uniform1i(U("uB"), 1);
    gl.uniform1f(U("uHip"), s.hip);
    if (s.thumb) gl.uniform2f(U("uThumb"), s.thumb[0], s.thumb[1]);
    const f = s.face;
    if (f && f.eyes.length === 2 && f.brows.length === 2) {
      const [e0, e1] = f.eyes;
      gl.uniform4f(U("uEye0"), e0[0], e0[1], e0[2], e0[3]);
      gl.uniform4f(U("uEye1"), e1[0], e1[1], e1[2], e1[3]);
      gl.uniform2f(U("uSlope"), e0[4], e1[4]);
      gl.uniform3f(U("uBrow0"), f.brows[0][0], f.brows[0][1], f.brows[0][2]);
      gl.uniform3f(U("uBrow1"), f.brows[1][0], f.brows[1][1], f.brows[1][2]);
    }
    if (s.eyes && s.eyes.length === 2) {
      const r = s.eyeR ?? 0.0128;
      gl.uniform3f(U("uUp0"), s.eyes[0][0], s.eyes[0][1], r);
      gl.uniform3f(U("uUp1"), s.eyes[1][0], s.eyes[1][1], r);
    }

    /* ---------- textures ---------- */
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    const need = Math.max(canvas.clientWidth, canvas.clientHeight * IMG_ASPECT) * dpr;
    const size = need > 1500 ? 2048 : 1280;
    const an = s.anim;
    if (an) {
      gl.uniform4f(U("uBox"), an.box[0], an.box[1], an.box[2], an.box[3]);
      gl.uniform2f(U("uGrid"), an.cols, an.rows);
      gl.uniform2f(U("uHalf"), 0.5 / (an.box[2] * size), 0.5 / ((an.box[3] * size) / IMG_ASPECT)); // half a texel: no bleed
    }
    let tx: { bg: WebGLTexture; off?: WebGLTexture; char: WebGLTexture; up?: WebGLTexture } | null = null;
    let sheet: WebGLTexture | null = null;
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
    const d = `${base}/${s.name}`;
    (async () => {
      try {
        const [bg, off, char, up] = await Promise.all([
          load(`${d}/bg-${size}.webp`),
          s.off ? load(`${d}/bg-off-${size}.webp`) : null,
          load(`${d}/char-${size}.webp`),
          s.up ? load(`${d}/up-${size}.webp`) : null,
        ]);
        if (!alive) return;
        tx = { bg: upload(bg), off: off ? upload(off) : undefined, char: upload(char), up: up ? upload(up) : undefined };
      } catch {
        if (alive) failRef.current?.();
        return;
      }
      // the look-up move (the biggest file) once the browser is idle, well before anyone scrolls
      if (!an) return;
      const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 300));
      idle(() => {
        load(`${d}/anim-${size}.webp`)
          .then((img) => {
            if (alive) sheet = upload(img, false);
          })
          .catch(() => {});
      });
    })();

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);

    /* ---------- loop ---------- */
    let last = performance.now();
    let look = 0; // 0 on his phone .. 1 looking at you
    let announced = false;
    let lastState = "";
    let raf = 0;
    // little life, each on its own random clock (seconds of performance.now)
    const s0 = last / 1000;
    let blinkAt = s0 + rand(1.2, 2.5);
    let blinkTwice = false;
    let shimmerAt = s0 + rand(3, 6);
    let browAt = s0 + rand(4, 7);
    let glanceAt = s0 + rand(6, 9);
    let glanceDir = 1;

    // thumb flick curve (picture-height units): up fast, back slower; flicks at 0 s and 0.85 s of 2.8 s
    const swipeAt = (now: number) => {
      const c = (now / 1000) % 2.8;
      const flick = (t: number) => (t < 0 || t > 0.55 ? 0 : t < 0.12 ? Math.sin(((t / 0.12) * Math.PI) / 2) : 0.5 + 0.5 * Math.cos(((t - 0.12) / 0.43) * Math.PI));
      return 0.009 * Math.max(flick(c), flick(c - 0.85));
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.25, (now - last) / 1000); // real time, so slow devices keep pace
      last = now;
      if (!visible || !tx) return;

      // size
      const w = Math.round(canvas.clientWidth * dpr);
      const h = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      const ca = w / h;
      if (ca > IMG_ASPECT) gl.uniform2f(u.scale, 1 / ZOOM, IMG_ASPECT / ca / ZOOM);
      else gl.uniform2f(u.scale, ca / IMG_ASPECT / ZOOM, 1 / ZOOM);

      // life
      const ts = now / 1000;
      if (ts > blinkAt + 0.25) {
        // usually one blink, now and then a quick second one
        if (!blinkTwice && Math.random() < 0.25) {
          blinkTwice = true;
          blinkAt = ts + 0.05;
        } else {
          blinkTwice = false;
          blinkAt = ts + rand(2.2, 5);
        }
      }
      if (ts > shimmerAt + 0.7) shimmerAt = ts + rand(5, 10);
      if (ts > browAt + 1.4) browAt = ts + rand(6, 11);
      if (ts > glanceAt + 1.2) {
        glanceAt = ts + rand(5, 9);
        glanceDir = Math.random() < 0.5 ? -1 : 1;
      }
      const blink = keys(BLINK, ts - blinkAt);

      // looking up at you when asked, back to his phone when not
      look = (control.current?.look ?? 0) > 0.5 ? Math.min(1, look + dt / LOOK_S) : Math.max(0, look - dt / LOOK_S);
      const lookE = look < 0.5 ? 2 * look * look : 1 - Math.pow(-2 * look + 2, 2) / 2;

      // the slow drift (picture units), room and him together
      gl.uniform2f(u.shift, Math.sin((ts * 2 * Math.PI) / 9) * 0.004, Math.cos((ts * 2 * Math.PI) / 11) * 0.0025);

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      // the room
      gl.uniform1i(u.mode, 0);
      gl.uniform1f(u.mix, tx.off ? keys(SHIMMER, ts - shimmerAt) : 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tx.bg);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, tx.off ?? tx.bg);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.activeTexture(gl.TEXTURE0);

      // him
      gl.uniform1i(u.mode, 1);
      gl.uniform1f(u.breath, BREATH * (0.5 - 0.5 * Math.cos((2 * Math.PI * ts) / BREATH_S)));
      gl.uniform4f(u.hole, 0, 0, 0, 0);
      const moving = lookE > 0.002 && lookE < 0.998;
      if (moving && an && sheet) {
        // mid-move: his seat (anything outside the move's box) from the still card, then the move's frame
        gl.uniform1i(u.pose, 0);
        gl.uniform4f(u.hole, an.box[0], an.box[1], an.box[2], an.box[3]);
        gl.uniform1f(u.swipe, 0);
        gl.uniform1f(u.blink, 0);
        gl.uniform1f(u.glance, 0);
        gl.uniform1f(u.browLift, 0);
        gl.bindTexture(gl.TEXTURE_2D, tx.char);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
        const fr = lookE * (an.n - 1);
        const f0 = Math.floor(fr);
        gl.uniform1i(u.mode, 3);
        gl.uniform1f(u.f0, f0);
        gl.uniform1f(u.f1, Math.min(an.n - 1, f0 + 1));
        gl.uniform1f(u.mix, fr - f0);
        gl.bindTexture(gl.TEXTURE_2D, sheet);
      } else if (tx.up && (lookE >= 0.998 || (moving && lookE > 0.5))) {
        // looking at you (or a plain swap if the move hasn't loaded): still breathing and blinking
        gl.uniform1i(u.pose, 1);
        gl.uniform1f(u.swipe, 0);
        gl.uniform1f(u.blink, blink);
        gl.bindTexture(gl.TEXTURE_2D, tx.up);
      } else {
        // on his phone: thumb flicks, blinks, glances, brows
        gl.uniform1i(u.pose, 0);
        gl.uniform1f(u.swipe, s.thumb ? swipeAt(now) : 0);
        gl.uniform1f(u.blink, blink);
        gl.uniform1f(u.glance, (glanceDir * keys(GLANCE, ts - glanceAt) * 1.6) / 2048); // ~1.6 px
        gl.uniform1f(u.browLift, (keys(BROWS, ts - browAt) * 2.6) / 1152); // ~2.6 px
        gl.bindTexture(gl.TEXTURE_2D, tx.char);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (!announced) {
        announced = true;
        canvas.dataset.ready = "1";
      }
      // state for tests and debugging, written only when it changes
      const state = look.toFixed(1);
      if (state !== lastState) {
        lastState = state;
        canvas.dataset.look = state;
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
      if (tx) [tx.bg, tx.off, tx.char, tx.up].forEach((t) => t && gl.deleteTexture(t));
      if (sheet) gl.deleteTexture(sheet);
    };
  }, [base, s, control]);

  return <canvas ref={canvasRef} role="img" aria-label={label} className="absolute inset-0 h-full w-full" />;
}
