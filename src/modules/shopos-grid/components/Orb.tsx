"use client";

import { useEffect, useRef } from "react";
import { NOISE, tone } from "../light";

/**
 * Our mark as a presence. The fragment shader is the glass mark of the ShopOS presence shaders:
 * white glass with a rounded bevel taken from the mark's distance field, a highlight, and colour
 * only as light, caught on the bevel and thrown round it. It breathes, and it brightens when the
 * pointer comes near. The mark's shape is measured off the brand vector.
 *
 * One pointer listener and one frame loop serve every orb on the page, and only orbs on screen
 * are drawn. Without WebGL, or before it starts, the plain mark shows (see .sgi-orb::before).
 */

const VERT = `attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }`;

const FRAG = `precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uLook; uniform float uNear; uniform float uLight; uniform float uZoom; uniform vec3 uA; uniform vec3 uB;
const float TAU = 6.28318530718;
const float R = 0.56;
${NOISE}
float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h*h*k*0.25; }
float smax(float a, float b, float k){ return -smin(-a, -b, k); }
// A wedge opening downward from (0, top), its sides at x = y/2.
float wedge(vec2 q, float top){
  vec2 w = vec2(abs(q.x), q.y - top);
  return dot(w, vec2(0.4472, 0.8944)) < 0.0 ? length(w) : dot(w, vec2(0.8944, -0.4472));
}
// The ShopOS mark, in units of its own radius, y pointing down, measured off the brand vector:
// seven rays of a sun, and a soft-cornered arrow rising into the place of the eighth.
float markSD(vec2 q){
  float body = 1e5;
  for(int i = 0; i < 8; i++){
    if(i == 2) continue;
    float a = float(i)*TAU/8.0;
    vec2 dir = vec2(cos(a), sin(a));
    float along = dot(q, dir);
    float across = abs(q.x*dir.y - q.y*dir.x);
    body = min(body, max(across - 0.1837, -along - 0.2));
  }
  body = smax(body, length(q) - 1.0, 0.035);
  float w = wedge(q, 0.3208);
  body = smax(body, 0.184 - w, 0.05);
  float arrow = smax(w - 0.077, q.y - 1.213, 0.11);
  arrow = smax(arrow, (q.y - 0.99 - sqrt(q.x*q.x + 0.0016)*0.54)*0.88, 0.07);
  return min(body, arrow);
}
// Distance to the mark from a point in presence radii, y up.
float markSd(vec2 lp){ return markSD(vec2(lp.x, -lp.y)); }

void main(){
  float m = min(uRes.x, uRes.y);
  vec2 p = (2.0*gl_FragCoord.xy - uRes)/m;
  // The presence states of the shader pack, driven by the pointer: still far away, listening near.
  float uGlow = mix(0.25, 0.85, uNear), uSwirl = mix(0.1, 0.2, uNear), uEnergy = 0.25*uNear;

  // ---------- Presence: glass in the shape of the mark (ShopOS presence shaders) ----------
  vec2 d = p - vec2(0.0, 0.1*R) - uLook*0.02;
  float ang = atan(d.y, d.x);
  vec2 cs = vec2(cos(ang), sin(ang));
  float n1 = snoise(vec3(cs*0.9, uTime*0.28));
  float n2 = snoise(vec3(cs*2.2, uTime*0.9 + 4.0));
  float breath = sin(uTime*1.047)*0.014;
  float Rr = R*(1.0 + breath + 0.01*n1 + uEnergy*(0.025*n2 + 0.05));
  vec2 lp = d/Rr;
  float sdn = markSd(lp);
  float px = Rr*m*0.5;
  float sd = sdn*px;
  float inside = 1.0 - smoothstep(-1.2, 1.2, sd);

  vec3 body = vec3(0.0);
  if(inside > 0.0){
    float h = clamp(-sdn/0.13, 0.0, 1.0);
    float z = sqrt(max(0.0, 1.0 - (1.0 - h)*(1.0 - h)));
    float rr = sqrt(max(0.0, 1.0 - z*z));
    float e = 0.012;
    vec2 g = vec2(markSd(lp + vec2(e, 0.0)) - markSd(lp - vec2(e, 0.0)), markSd(lp + vec2(0.0, e)) - markSd(lp - vec2(0.0, e)));
    g /= max(length(g), 1e-5);
    vec3 N = normalize(vec3(g*rr, z + 0.0001));
    float fres = pow(1.0 - z, 2.2);
    float rc = clamp(length(lp), 0.0, 1.0);

    float sw = uTime*(0.08 + uSwirl*0.5) + (1.0 - rc)*uSwirl*2.2;
    mat2 rot = mat2(cos(sw), -sin(sw), sin(sw), cos(sw));
    vec2 ip = rot*(lp*(1.0 + 0.35*z));
    float c1 = fbm3(vec3(ip*1.0, uTime*0.1));
    float c2 = fbm3(vec3(ip*1.7 + c1*1.2, uTime*0.16 + 3.0));
    vec3 irid = 0.5 + 0.5*cos(6.28318*(vec3(0.0, 0.33, 0.67) + fres*0.9 + c2*0.4 + uTime*0.015));

    vec3 L = normalize(vec3(-0.5, 0.6, 0.75));
    float spec = pow(max(dot(reflect(-L, N), vec3(0.0, 0.0, 1.0)), 0.0), 28.0);

    // White glass. Colour stays light, caught only at the bevel.
    vec3 wg = mix(mix(vec3(0.62, 0.62, 0.68), vec3(0.74, 0.74, 0.78), uLight), vec3(0.97, 0.97, 0.98), z);
    wg += (0.06 + 0.1*c2)*z;
    wg = mix(wg, irid*mix(uA, vec3(1.0), 0.45), fres*0.55);
    wg += vec3(1.0)*spec*0.6;
    body = wg;
  }
  float rim = exp(-abs(sd)/(px*0.03 + 0.5 + uGlow));
  // On paper the bevel has to stay a shade darker than the page, or the white mark is lost.
  body += mix(vec3(1.0), uA, 0.35)*rim*(0.3 + 0.4*uGlow)*mix(0.2, 1.0, uLight);

  // The light it throws. On the page this is a see-through layer, so the glow is colour with
  // alpha: close and deeper on paper, wider in the dark and as the mark is brought up close.
  float og = exp(-max(sdn, 0.0)/mix(mix(0.22, 0.6, uLight), 1.1, uZoom));
  vec3 lit = sat(mix(uA, uB, 0.3 + 0.4*(0.5 + 0.5*sin(ang + uTime*0.3))), 1.6);
  lit = mix(lit*lit, lit, uLight);
  float glow = min(0.9, og*(mix(0.5, 0.3, uLight) + 0.42*uGlow + 0.3*uZoom) + rim*0.3)*smoothstep(1.0, 0.72, length(p));

  float alpha = inside + (1.0 - inside)*glow;
  vec3 v = inside*min(body, 1.0) + (1.0 - inside)*glow*lit;
  gl_FragColor = vec4(clamp(v, 0.0, alpha), alpha);
}`;

type Live = {
  el: HTMLElement;
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  uRes: WebGLUniformLocation | null;
  uTime: WebGLUniformLocation | null;
  uLook: WebGLUniformLocation | null;
  uNear: WebGLUniformLocation | null;
  uZoom: WebGLUniformLocation | null;
  uLight: WebGLUniformLocation | null;
  uA: WebGLUniformLocation | null;
  uB: WebGLUniformLocation | null;
  seen: boolean;
  light: number;
  lx: number;
  ly: number;
  near: number;
};

const orbs = new Set<Live>();
const MAX = 720;
let bound = false;
let px = -1e5;
let py = -1e5;
let raf = 0;
let still = false;
let watcher: IntersectionObserver | null = null;

function draw(o: Live, now: number) {
  const r = o.el.getBoundingClientRect();
  if (!r.width) return;
  const side = Math.min(MAX, Math.round(r.width * 1.5 * Math.min(devicePixelRatio || 1, 2)));
  if (o.canvas.width !== side) {
    o.canvas.width = o.canvas.height = side;
    o.gl.viewport(0, 0, side, side);
  }
  const dx = px - (r.left + r.width / 2);
  const dy = py - (r.top + r.height / 2);
  const far = Math.hypot(dx, dy) || 1;
  const pull = Math.min(1, far / (r.width * 2.2));
  const near = Math.max(0, 1 - far / (r.width * 2.6));
  o.lx += ((dx / far) * pull - o.lx) * 0.08;
  o.ly += ((-dy / far) * pull - o.ly) * 0.08;
  o.near += (near - o.near) * 0.08;
  const gl = o.gl;
  gl.uniform2f(o.uRes, side, side);
  gl.uniform1f(o.uTime, still ? 2 : now / 1000);
  gl.uniform2f(o.uLook, still ? 0 : o.lx, still ? 0 : o.ly);
  gl.uniform1f(o.uNear, still ? 0 : o.near);
  gl.uniform1f(o.uZoom, Math.max(0, Math.min(1, (r.width - 280) / 640)));
  gl.uniform1f(o.uLight, o.light);
  gl.uniform3fv(o.uA, tone(still ? 2 : now / 1000));
  gl.uniform3fv(o.uB, tone(still ? 2 : now / 1000, 2.5));
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

function frame(now: number) {
  raf = 0;
  let any = false;
  for (const o of orbs) {
    if (!o.seen) continue;
    any = true;
    draw(o, now);
  }
  if (any && !still && !document.hidden) raf = requestAnimationFrame(frame);
}

function wake() {
  if (!raf) raf = requestAnimationFrame(frame);
}

function bind() {
  if (bound) return;
  bound = true;
  still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.addEventListener(
    "pointermove",
    (e) => {
      px = e.clientX;
      py = e.clientY;
    },
    { passive: true },
  );
  document.addEventListener("visibilitychange", wake);
  window.addEventListener("resize", wake, { passive: true });
  watcher = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        for (const o of orbs) {
          if (o.el !== e.target) continue;
          o.seen = e.isIntersecting;
          // White ink where the words round it are white.
          const rgb = getComputedStyle(o.el).color.match(/[\d.]+/g);
          o.light = rgb && +rgb[0] + +rgb[1] + +rgb[2] > 384 ? 1 : 0;
        }
      }
      wake();
    },
    { rootMargin: "120px" },
  );
}

function start(el: HTMLElement, canvas: HTMLCanvasElement): Live | null {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const prog = gl.createProgram();
  if (!prog) return null;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, FRAG],
  ] as const) {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return null;
    gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(prog, "a");
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(prog, n);
  return { el, canvas, gl, uRes: u("uRes"), uTime: u("uTime"), uLook: u("uLook"), uNear: u("uNear"), uZoom: u("uZoom"), uLight: u("uLight"), uA: u("uA"), uB: u("uB"), seen: false, light: 0, lx: 0, ly: 0, near: 0 };
}

export function Orb({ className = "", label }: { className?: string; label?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    const o = start(el, cv);
    if (!o) return;
    bind();
    orbs.add(o);
    el.dataset.live = "";
    watcher?.observe(el);
    const lost = (e: Event) => {
      e.preventDefault();
      orbs.delete(o);
      delete el.dataset.live;
    };
    cv.addEventListener("webglcontextlost", lost);
    return () => {
      cv.removeEventListener("webglcontextlost", lost);
      watcher?.unobserve(el);
      orbs.delete(o);
      delete el.dataset.live;
    };
  }, []);
  return (
    <span ref={ref} className={`sgi-orb ${className}`} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <canvas ref={canvas} />
    </span>
  );
}
