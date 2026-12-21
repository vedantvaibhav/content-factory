"use client";

import { useEffect, useRef } from "react";
import { NOISE, tone } from "../light";

/**
 * The night, as slow silk, the ambient field of the ShopOS presence shaders: folds of soft colour drifting in the dark, a little brighter near the
 * pointer. It is drawn in the frame of the screen, not of its own box, so two of these on one page
 * are one piece of cloth and the seam between sections cannot be seen. Drawn at half size, and only
 * while it is on screen and not faded out.
 */

const VERT = `attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }`;

const FRAG = `precision highp float;
uniform vec2 uView; uniform vec2 uOrg; uniform float uScale; uniform float uH; uniform float uTime;
uniform vec3 uA; uniform vec3 uB; uniform vec2 uMouse;
${NOISE}
void main(){
  vec2 css = vec2(gl_FragCoord.x, uH - gl_FragCoord.y)/uScale + uOrg;
  float mn = min(uView.x, uView.y);
  vec2 p = (css - 0.5*uView)/mn; p.y = -p.y;
  float t = uTime*0.035;

  // ---------- Field: domain-warped silk (ShopOS presence shaders) ----------
  vec3 A = sat(uA, 1.7);
  vec3 B = sat(uB, 1.6);
  vec2 q = vec2(fbm3(vec3(p*0.55, t)), fbm3(vec3(p*0.55 + vec2(5.2, 1.3), t + 1.7)));
  vec2 r = vec2(
    fbm3(vec3(p*0.7 + 1.1*q + vec2(1.7, 9.2), t*1.4)),
    fbm3(vec3(p*0.7 + 1.1*q + vec2(8.3, 2.8), t*1.2)));
  float f = fbm3(vec3(p*0.5 + 1.3*r, t*0.8));

  vec2 b1 = vec2(sin(uTime*0.05)*0.55, cos(uTime*0.041)*0.3 - 0.1);
  vec2 b2 = vec2(cos(uTime*0.037)*0.6, sin(uTime*0.047)*0.35 + 0.15);
  float bloom1 = exp(-dot(p - b1, p - b1)*2.0);
  float bloom2 = exp(-dot(p - b2, p - b2)*2.4);

  vec3 col = vec3(0.043, 0.043, 0.047);
  col += A*0.26*smoothstep(-0.05, 0.75, f) + B*0.16*smoothstep(0.0, 0.7, r.y) + A*bloom1*0.2 + B*bloom2*0.15;
  float silk = pow(1.0 - abs(sin(f*3.0 + r.x*1.6 + t*5.0)), 16.0);
  col += mix(A, B, 0.5)*silk*0.09*(0.3 + bloom1 + bloom2);
  col += mix(uA, uB, 0.5)*exp(-length(css - uMouse)/mn*3.5)*0.045;

  float vig = smoothstep(1.25, 0.15, length(p*vec2(0.85, 1.0)));
  col *= mix(0.3, 1.0, vig);
  col += (hash(gl_FragCoord.xy + fract(uTime*7.13)*100.0) - 0.5)*0.026;
  col = col/(1.0 + col*0.22);
  gl_FragColor = vec4(col, 1.0);
}`;

type Live = { el: HTMLCanvasElement; gl: WebGLRenderingContext; u: Record<string, WebGLUniformLocation | null>; seen: boolean };

const silks = new Set<Live>();
let bound = false;
let raf = 0;
let still = false;
let mx = -1e5;
let my = -1e5;
let watcher: IntersectionObserver | null = null;

function draw(o: Live, now: number) {
  if (+getComputedStyle(o.el).opacity < 0.01) return;
  const r = o.el.getBoundingClientRect();
  if (!r.width || r.bottom < 0 || r.top > innerHeight) return;
  const k = Math.min(0.5, 1000 / r.width);
  const w = Math.round(r.width * k);
  const h = Math.round(r.height * k);
  if (o.el.width !== w || o.el.height !== h) {
    o.el.width = w;
    o.el.height = h;
    o.gl.viewport(0, 0, w, h);
  }
  const sec = still ? 20 : now / 1000;
  const { gl, u } = o;
  gl.uniform2f(u.uView, innerWidth, innerHeight);
  gl.uniform2f(u.uOrg, r.left, r.top);
  gl.uniform1f(u.uScale, k);
  gl.uniform1f(u.uH, h);
  gl.uniform1f(u.uTime, sec);
  gl.uniform3fv(u.uA, tone(sec));
  gl.uniform3fv(u.uB, tone(sec, 2.5));
  gl.uniform2f(u.uMouse, mx, my);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

function frame(now: number) {
  raf = 0;
  let any = false;
  for (const o of silks) {
    if (!o.seen) continue;
    any = true;
    draw(o, now);
  }
  if (any && !document.hidden) raf = requestAnimationFrame(frame);
}
const wake = () => {
  if (!raf) raf = requestAnimationFrame(frame);
};

function bind() {
  if (bound) return;
  bound = true;
  still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  addEventListener("pointermove", (e) => ((mx = e.clientX), (my = e.clientY)), { passive: true });
  document.addEventListener("visibilitychange", wake);
  watcher = new IntersectionObserver(
    (entries) => {
      for (const e of entries) for (const o of silks) if (o.el === e.target) o.seen = e.isIntersecting;
      wake();
    },
    { rootMargin: "80px" },
  );
}

function start(el: HTMLCanvasElement): Live | null {
  const gl = el.getContext("webgl", { alpha: false, antialias: false, depth: false });
  const prog = gl?.createProgram();
  if (!gl || !prog) return null;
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
  const u: Live["u"] = {};
  for (const n of ["uView", "uOrg", "uScale", "uH", "uTime", "uA", "uB", "uMouse"]) u[n] = gl.getUniformLocation(prog, n);
  return { el, gl, u, seen: false };
}

export function Silk({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current;
    const o = el && start(el);
    if (!el || !o) return;
    bind();
    silks.add(o);
    el.dataset.live = "";
    watcher?.observe(el);
    return () => {
      watcher?.unobserve(el);
      silks.delete(o);
    };
  }, []);
  return <canvas ref={ref} className={`sgq ${className}`} aria-hidden />;
}
