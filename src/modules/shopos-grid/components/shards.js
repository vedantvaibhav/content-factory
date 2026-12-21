// @ts-check
/**
 * Glass, after the wing-scale macro film the art is drawn from: as the pointer comes near a
 * cut-out, the patch under it breaks into a few panes of glass. Each pane is tipped a little, so
 * it shifts what is behind it, splits the light at its edges into red and blue, catches a warm
 * line along its seam and a thin film of colour on its face. Away from the pointer nothing moves.
 *
 * One WebGL context draws for every cut-out: each <Glass /> canvas sits over its picture inside
 * the same moving wrapper, so it turns, bobs and leans with it for free. A canvas is only shown,
 * and its picture hidden, while the pointer is near; with no glass the shader returns the picture
 * exactly, so the hand-over never shows. Plain JS (checked by TypeScript) so the same file runs in
 * the static preview as on the site.
 */

const VERT = `
attribute vec2 a;
varying vec2 v;
void main() {
  v = a * 0.5 + 0.5;
  gl_Position = vec4(a, 0.0, 1.0);
}`;

const FRAG = `
precision highp float;
varying vec2 v;
uniform sampler2D uTex;
uniform vec2 uSize;   // the cut-out's size, css px
uniform vec2 uMouse;  // the pointer, in the cut-out's own uv (y up), may be outside it
uniform float uAmt;   // 0 asleep, 1 awake
uniform float uTime;
uniform float uSeed;

const float PANE = 58.0;   // a pane is about this many px across
const float REACH = 170.0; // how far round the pointer the glass reaches, px

vec2 hash2(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return fract(sin(p + uSeed) * 43758.5453);
}
vec2 site(vec2 cell) {
  vec2 o = hash2(cell);
  return 0.5 + 0.36 * sin(uTime * 0.3 + 6.2831 * o);
}

void main() {
  vec2 P = v * uSize / PANE;
  vec2 ip = floor(P);
  vec2 fp = fract(P);

  // The nearest pane, then the true distance to its seam (two passes, after Inigo Quilez).
  vec2 mg = vec2(0.0), mr = vec2(0.0);
  float md = 8.0;
  for (int j = -1; j <= 1; j++)
  for (int i = -1; i <= 1; i++) {
    vec2 g = vec2(float(i), float(j));
    vec2 r = g + site(ip + g) - fp;
    float d = dot(r, r);
    if (d < md) { md = d; mr = r; mg = g; }
  }
  float seam = 8.0;
  for (int j = -2; j <= 2; j++)
  for (int i = -2; i <= 2; i++) {
    vec2 g = mg + vec2(float(i), float(j));
    vec2 r = g + site(ip + g) - fp;
    if (dot(mr - r, mr - r) > 0.00001)
      seam = min(seam, dot(0.5 * (mr + r), normalize(r - mr)));
  }
  vec2 id = ip + mg;

  // Strongest under the pointer, gone by REACH.
  float near = 1.0 - smoothstep(24.0, REACH, length((v - uMouse) * uSize));
  float m = uAmt * near * near * (3.0 - 2.0 * near);

  // Each pane is tipped its own way; together they lean a little toward the pointer, like a lens.
  vec2 h = hash2(id * 1.37 + 4.1);
  vec2 tip = h * 2.0 - 1.0;
  vec2 off = (tip * 2.6 + (uMouse - v) * uSize * 0.018) * m / uSize;
  vec2 split = (tip * 1.1 + vec2(0.9, 0.35)) * m / uSize;

  // Premultiplied, so a colour can only come from where there is something.
  vec4 cr = texture2D(uTex, v + off + split);
  vec4 cg = texture2D(uTex, v + off);
  vec4 cb = texture2D(uTex, v + off - split);
  float alpha = max(cg.a, max(cr.a, cb.a));
  vec3 col = vec3(cr.r, cg.g, cb.b);

  // The face catches the studio light from the upper left, each pane by its tip.
  vec3 nrm = normalize(vec3(tip * 0.55, 1.0));
  float lit = dot(nrm, normalize(vec3(-0.55, 0.6, 0.6)));
  col *= 1.0 + (lit - 0.78) * 0.3 * m;

  // A warm line along each seam, and a thin film of colour that turns with the pane.
  float line = 1.0 - smoothstep(0.0, 0.03, seam);
  vec3 film = 0.5 + 0.5 * cos(6.2831 * (vec3(0.0, 0.33, 0.67) + lit * 1.6 + h.x + uTime * 0.035));
  col += vec3(1.0, 0.92, 0.78) * line * 0.2 * m * alpha;
  col += film * (0.05 + 0.16 * line) * m * alpha;
  col += vec3(1.0, 0.97, 0.9) * pow(max(lit, 0.0), 14.0) * 0.12 * m * alpha;

  gl_FragColor = vec4(min(col, vec3(alpha)), alpha);
}`;

/** How near the pointer has to come to a cut-out's box before it wakes, px. */
const WAKE = 150;
/** The most pixels a canvas is given on its longer side. */
const MAX_SIDE = 1400;

/** @typedef {{ canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, amt: number, on: boolean, seed: number }} Target */

/** @type {ReturnType<typeof create> | null | undefined} */
let engine;

/**
 * Puts the glass on a canvas that sits over a picture in the same parent. Returns the undo.
 * Does nothing without a fine pointer, with reduced motion, or without WebGL.
 * @param {HTMLCanvasElement} canvas
 * @returns {() => void}
 */
export function attachGlass(canvas) {
  if (engine === undefined) engine = create();
  return engine ? engine.add(canvas) : () => {};
}

function create() {
  if (typeof window === "undefined") return null;
  const ok = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  if (!ok.matches) return null;
  const glc = document.createElement("canvas");
  const maybe = glc.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false, preserveDrawingBuffer: true });
  if (!maybe) return null;
  /** @type {WebGLRenderingContext} */
  const gl = maybe;

  const prog = link(gl);
  if (!prog) return null;
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aLoc = gl.getAttribLocation(prog, "a");
  gl.enableVertexAttribArray(aLoc);
  gl.vertexAttribPointer(aLoc, 2, gl.FLOAT, false, 0, 0);
  gl.useProgram(prog);
  const u = {
    size: gl.getUniformLocation(prog, "uSize"),
    mouse: gl.getUniformLocation(prog, "uMouse"),
    amt: gl.getUniformLocation(prog, "uAmt"),
    time: gl.getUniformLocation(prog, "uTime"),
    seed: gl.getUniformLocation(prog, "uSeed"),
  };
  gl.uniform1i(gl.getUniformLocation(prog, "uTex"), 0);

  /** @type {Map<string, WebGLTexture>} */
  const textures = new Map();
  /** @type {Set<Target>} */
  const targets = new Set();
  let px = -1e5;
  let py = -1e5;
  let moved = 0;
  let raf = 0;
  let last = 0;
  let dead = false;

  /** @param {HTMLImageElement} img */
  function texture(img) {
    let t = textures.get(img.currentSrc || img.src);
    if (t) return t;
    t = /** @type {WebGLTexture} */ (gl.createTexture());
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    textures.set(img.currentSrc || img.src, t);
    return t;
  }

  /** The picture the canvas stands in for: the top one that shows. @param {Target} t */
  function picture(t) {
    const imgs = /** @type {HTMLImageElement[]} */ ([...(t.canvas.parentElement?.children ?? [])].filter((e) => e.tagName === "IMG"));
    for (let i = imgs.length - 1; i >= 0; i--) {
      const img = imgs[i];
      if (!img.complete || !img.naturalWidth) continue;
      if (i === 0 || Number(getComputedStyle(img).opacity) > 0.5) return img;
    }
    return null;
  }

  /** How far the canvas is turned on screen, in radians: every `rotate` and 2D turn above it. @param {Element} el */
  function turned(el) {
    let a = 0;
    for (let n = /** @type {Element | null} */ (el), k = 0; n && k < 5; n = n.parentElement, k++) {
      const cs = getComputedStyle(n);
      const r = cs.rotate;
      if (r && r !== "none") a += (parseFloat(r) * Math.PI) / 180;
      const m = cs.transform;
      if (m && m.startsWith("matrix(")) {
        const [ma, mb] = m.slice(7, -1).split(",").map(Number);
        a += Math.atan2(mb, ma);
      } else if (m && m.startsWith("matrix3d(")) {
        const [ma, mb] = m.slice(9, -1).split(",").map(Number);
        a += Math.atan2(mb, ma);
      }
    }
    return a;
  }

  /** @param {Target} t @param {boolean} on @param {HTMLImageElement | null} img */
  function show(t, on, img) {
    if (t.on === on) return;
    t.on = on;
    if (on && img) t.canvas.style.filter = getComputedStyle(img).filter;
    t.canvas.parentElement?.toggleAttribute("data-glass", on);
  }

  /** @param {Target} t @param {DOMRect} box @param {HTMLImageElement} img @param {number} now */
  function draw(t, box, img, now) {
    // Laid exactly over the picture, which need not fill its parent.
    const W = img.offsetWidth;
    const H = img.offsetHeight;
    if (W < 2 || H < 2) return;
    const st = t.canvas.style;
    const want = [`${img.offsetLeft}px`, `${img.offsetTop}px`, `${W}px`, `${H}px`];
    if (st.left !== want[0] || st.top !== want[1] || st.width !== want[2] || st.height !== want[3]) {
      st.inset = "auto";
      [st.left, st.top, st.width, st.height] = want;
      box = t.canvas.getBoundingClientRect();
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const k = Math.min(dpr, MAX_SIDE / Math.max(W, H));
    const bw = Math.round(W * k);
    const bh = Math.round(H * k);
    if (t.canvas.width !== bw || t.canvas.height !== bh) {
      t.canvas.width = bw;
      t.canvas.height = bh;
    }
    if (glc.width < bw || glc.height < bh) {
      glc.width = Math.max(glc.width, bw);
      glc.height = Math.max(glc.height, bh);
    }

    // The pointer in the canvas's own frame: undo its turn and its scale about its middle.
    const a = turned(t.canvas);
    const c = Math.cos(a);
    const s = Math.sin(a);
    const scale = box.width / (W * Math.abs(c) + H * Math.abs(s)) || 1;
    const dx = px - (box.left + box.width / 2);
    const dy = py - (box.top + box.height / 2);
    const lx = (dx * c + dy * s) / scale + W / 2;
    const ly = (-dx * s + dy * c) / scale + H / 2;

    gl.viewport(0, 0, bw, bh);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture(img));
    gl.uniform2f(u.size, W, H);
    gl.uniform2f(u.mouse, lx / W, 1 - ly / H);
    gl.uniform1f(u.amt, t.amt);
    gl.uniform1f(u.time, now / 1000);
    gl.uniform1f(u.seed, t.seed);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    t.ctx.clearRect(0, 0, bw, bh);
    t.ctx.drawImage(glc, 0, glc.height - bh, bw, bh, 0, 0, bw, bh);
  }

  /** @param {number} now */
  function frame(now) {
    raf = 0;
    if (dead) return;
    const dt = Math.min(0.1, last ? (now - last) / 1000 : 1 / 60);
    last = now;
    const ease = 1 - Math.exp(-dt * 4.5);
    let busy = now - moved < 120;
    for (const t of targets) {
      if (!t.canvas.isConnected) continue;
      const box = t.canvas.getBoundingClientRect();
      const out = Math.max(box.left - px, 0, px - box.right) + Math.max(box.top - py, 0, py - box.bottom);
      const want = box.width > 4 && out < WAKE ? 1 : 0;
      t.amt += (want - t.amt) * ease;
      if (want === 0 && t.amt < 0.004) {
        t.amt = 0;
        show(t, false, null);
        continue;
      }
      busy = true;
      const img = picture(t);
      if (!img) continue;
      draw(t, box, img, now);
      show(t, true, img);
    }
    if (busy) raf = requestAnimationFrame(frame);
    else last = 0;
  }

  function kick() {
    if (!raf && !dead) raf = requestAnimationFrame(frame);
  }

  /** @param {PointerEvent} e */
  function onMove(e) {
    if (e.pointerType !== "mouse") return;
    px = e.clientX;
    py = e.clientY;
    moved = performance.now();
    kick();
  }
  function onLeave() {
    px = py = -1e5;
    kick();
  }
  function onScroll() {
    moved = performance.now();
    kick();
  }

  addEventListener("pointermove", onMove, { passive: true });
  addEventListener("scroll", onScroll, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeave);
  glc.addEventListener("webglcontextlost", () => {
    dead = true;
    for (const t of targets) show(t, false, null);
  });

  return {
    /** @param {HTMLCanvasElement} canvas */
    add(canvas) {
      const ctx = canvas.getContext("2d");
      if (!ctx || dead) return () => {};
      /** @type {Target} */
      const t = { canvas, ctx, amt: 0, on: false, seed: (targets.size * 7.31) % 13 };
      targets.add(t);
      kick();
      return () => {
        show(t, false, null);
        targets.delete(t);
      };
    },
  };
}

/** @param {WebGLRenderingContext} gl */
function link(gl) {
  /** @param {number} type @param {string} src */
  const shader = (type, src) => {
    const s = /** @type {WebGLShader} */ (gl.createShader(type));
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn("glass:", gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  };
  const vs = shader(gl.VERTEX_SHADER, VERT);
  const fs = shader(gl.FRAGMENT_SHADER, FRAG);
  const p = gl.createProgram();
  if (!vs || !fs || !p) return null;
  gl.attachShader(p, vs);
  gl.attachShader(p, fs);
  gl.linkProgram(p);
  return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
}
