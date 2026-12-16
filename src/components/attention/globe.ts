import * as THREE from "three";
import { ATLAS, FILMS } from "./atlas";

/*
 * A globe of 9:16 reels, after cpp-3d-styles: tiles sit in latitude rings,
 * each one bent onto the sphere in the vertex shader, rounded in the fragment
 * shader. Back faces draw first and dim, so the far side shows through the gaps.
 * Tile 0 is the hero, dead centre at lon 0, lat 0, playing the hero film.
 *
 * There are more tiles than pictures, so every picture shows a few times. The layout
 * puts those copies about a third of the globe apart: you never see the same one twice
 * on the side facing you.
 */

const RINGS = 13; // odd, so a ring sits on the equator for the hero
const CELL_H = Math.PI / RINGS;
const TILE_H = CELL_H * 0.9;
const TILE_W = TILE_H * (9 / 16);
const FOV = 30;
/** How many tiles each film plays on. The stills fill the rest, so they repeat about as often. */
const FILM_COPIES = 3;

/** The size of one cell on the sheets, in pixels (see scripts/build_globe_atlas.py). */
const CELL_PX = [180, 320];

export const HERO_ID = 0;

export type Tile = {
  id: number;
  ring: number;
  col: number;
  lon: number;
  lat: number;
  /** 0 at the hero, 1 on the far side. */
  dist: number;
  kind: "hero" | "atlas" | "video";
  cell: number;
  video: number;
  seed: number;
};
type Ring = { lat: number; n: number; lon0: number };

function rand(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** Pick `count` of these tiles, each as far from the ones already picked as it can be. */
function scatter(list: Tile[], count: number, dot: (a: Tile, b: Tile) => number, r: () => number) {
  const picked = [list[Math.floor(r() * list.length)]];
  const near = list.map((t) => dot(t, picked[0]));
  while (picked.length < Math.min(count, list.length)) {
    let far = 0;
    for (let i = 1; i < list.length; i++) if (near[i] < near[far]) far = i;
    picked.push(list[far]);
    for (let i = 0; i < list.length; i++) near[i] = Math.max(near[i], dot(list[i], list[far]));
  }
  return picked;
}

/**
 * Deal `count` pictures over these tiles, each picture the same number of times, then keep
 * swapping pairs of tiles while that pushes copies of the same picture further apart.
 * Returns the picture for each tile.
 */
function spread(list: Tile[], count: number, dot: (a: Tile, b: Tile) => number, r: () => number) {
  const deck = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const k = Math.floor(r() * (i + 1));
    [deck[i], deck[k]] = [deck[k], deck[i]];
  }
  const own = list.map((_, i) => deck[i % count]);
  const copies: number[][] = Array.from({ length: count }, () => []);
  own.forEach((c, i) => copies[c].push(i));
  // How crowded tile i would be holding picture c: large when another copy of c is near.
  const crowd = (i: number, c: number, skip: number) => {
    let e = 0;
    for (const k of copies[c]) if (k !== i && k !== skip) e += 1 / (1.0001 - dot(list[i], list[k]));
    return e;
  };
  for (let sweep = 0; sweep < 60; sweep++) {
    let moved = 0;
    for (let i = 0; i < list.length; i++) {
      const a = own[i];
      let best = -1;
      let gain = 1e-9;
      for (let t = 0; t < 24; t++) {
        const k = Math.floor(r() * list.length);
        const b = own[k];
        if (b === a) continue;
        const g = crowd(i, a, -1) + crowd(k, b, -1) - crowd(i, b, k) - crowd(k, a, i);
        if (g > gain) {
          gain = g;
          best = k;
        }
      }
      if (best < 0) continue;
      const b = own[best];
      copies[a][copies[a].indexOf(i)] = best;
      copies[b][copies[b].indexOf(best)] = i;
      own[i] = b;
      own[best] = a;
      moved++;
    }
    if (!moved) break;
  }
  return own;
}

function layout() {
  const r = rand(11);
  const rings: Ring[] = [];
  const tiles: Tile[] = [];
  for (let j = 0; j < RINGS; j++) {
    const lat = -Math.PI / 2 + (j + 0.5) * CELL_H;
    const n = Math.max(4, Math.round((Math.PI * 2 * Math.cos(lat)) / (TILE_W / 0.88)));
    const lon0 = j % 2 ? Math.PI / n : 0;
    rings.push({ lat, n, lon0 });
    for (let i = 0; i < n; i++) {
      const lon = wrap(lon0 + (i * Math.PI * 2) / n);
      tiles.push({
        id: -1,
        ring: j,
        col: i,
        lon,
        lat,
        dist: Math.acos(Math.cos(lat) * Math.cos(lon)) / Math.PI,
        kind: "atlas",
        cell: 0,
        video: -1,
        seed: r(),
      });
    }
  }
  // Hero first, then the rest, so the hero's id is 0.
  const hero = tiles.find((t) => t.ring === (RINGS - 1) / 2 && t.col === 0)!;
  hero.kind = "hero";
  tiles.splice(tiles.indexOf(hero), 1);
  tiles.unshift(hero);

  // Where each tile points, so the cosine of the angle between two tiles is a dot product.
  const way = new Map(tiles.map((t) => [t, [Math.cos(t.lat) * Math.sin(t.lon), Math.sin(t.lat), Math.cos(t.lat) * Math.cos(t.lon)]]));
  const dot = (a: Tile, b: Tile) => {
    const p = way.get(a)!;
    const q = way.get(b)!;
    return p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  };

  // The films play on tiles scattered evenly, clear of the hero and the poles, so no two sit side by side.
  const open = tiles.filter((t) => t.kind === "atlas" && t.dist >= 0.12 && Math.abs(t.lat) <= 1.05);
  const moving = scatter(open, FILMS.count * FILM_COPIES, dot, r);
  spread(moving, FILMS.count, dot, r).forEach((film, i) => {
    moving[i].kind = "video";
    moving[i].video = film;
  });
  // The stills take every tile left.
  const still = tiles.filter((t) => t.kind === "atlas");
  spread(still, ATLAS.count, dot, r).forEach((cell, i) => (still[i].cell = cell));

  tiles.forEach((t, i) => (t.id = i));
  return { tiles, rings };
}

const vertex = /* glsl */ `
  attribute vec4 aTile;  // lon, lat, w, h
  attribute vec4 aMeta;  // cell, id, dist, seed
  uniform float uReveal;
  uniform float uHover;
  uniform float uHoverT;
  uniform float uHoverOut;
  uniform float uHoverOutT;
  uniform float uSpot;
  varying vec2 vUv;
  varying float vFace;
  varying float vShow;
  varying float vId;
  varying float vSeed;
  varying float vCell;
  void main(){
    float id = aMeta.y;
    float isHero = 1. - step(.5, id);
    float show = id < .5 ? 1. : smoothstep(0., .14, uReveal * 1.16 - aMeta.z);
    // Hover eases: the card under the pointer grows in while the last one settles back.
    float hov = (1. - step(.5, abs(id - uHover))) * uHoverT + (1. - step(.5, abs(id - uHoverOut))) * uHoverOutT;
    // "One reel a week": the hero rises off the globe and grows, the rest stay put.
    float pop = uSpot * isHero;
    vec2 q = position.xy * mix(.3, 1., show) * (1. + .14 * hov) * (1. + 1.35 * pop);
    float lat = aTile.y + q.y * aTile.w;
    float lon = aTile.x + q.x * aTile.z / cos(aTile.y);
    vec3 p = (1. + .06 * hov + .16 * pop) * vec3(cos(lat) * sin(lon), sin(lat), cos(lat) * cos(lon));
    vec4 world = modelMatrix * vec4(p, 1.);
    vFace = dot(normalize(mat3(modelMatrix) * p), normalize(cameraPosition - world.xyz));
    vUv = position.xy + .5;
    vShow = show;
    vId = id;
    vSeed = aMeta.w;
    vCell = aMeta.x;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const fragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec2 uGrid;
  uniform vec4 uCrop;
  uniform vec2 uInset;
  uniform float uReady;
  uniform float uBack;
  uniform float uSpot;
  uniform float uAsh;
  uniform float uHover;
  uniform float uHoverT;
  uniform float uHoverOut;
  uniform float uHoverOutT;
  varying vec2 vUv;
  varying float vFace;
  varying float vShow;
  varying float vId;
  varying float vSeed;
  varying float vCell;
  void main(){
    vec2 p = (vUv - .5) * vec2(9., 16.);
    float rad = 1.15;
    vec2 d = abs(p) - (vec2(4.5, 8.) - rad);
    float sd = length(max(d, 0.)) + min(max(d.x, d.y), 0.) - rad;
    float aa = max(fwidth(sd) * .75, 1e-4);
    float a = (1. - smoothstep(-aa, aa, sd)) * vShow;
    if (a < .01) discard;

    vec2 uv = vUv * uCrop.xy + uCrop.zw;
    float col = mod(vCell, uGrid.x);
    float row = floor(vCell / uGrid.x);
    // Stay a hair inside the cell, so the picture next door on the sheet never shows at the edge.
    vec2 inCell = mix(uInset, 1. - uInset, vec2(uv.x, 1. - uv.y));
    vec3 c = texture2D(uMap, (vec2(col, row) + inCell) / uGrid).rgb;
    c = mix(vec3(.09, .09, .1), c, uReady);

    float isHero = 1. - step(.5, vId);
    float hov = (1. - step(.5, abs(vId - uHover))) * uHoverT + (1. - step(.5, abs(vId - uHoverOut))) * uHoverOutT;
    float light = uBack > .5 ? .2 : mix(.5, 1., smoothstep(-.05, .55, vFace));
    c *= light * (1. + .12 * hov);

    // Ash: everything a little greyer and warmer; while the hero is spotlit the rest go to ash.
    float l = dot(c, vec3(.299, .587, .114));
    vec3 ash = vec3(l) * vec3(1., .97, .93);
    float others = uSpot * (1. - isHero);
    c = mix(c, ash, clamp(uAsh * (1. - isHero * uSpot) + others * .95, 0., 1.));
    c *= mix(1., .42, others);

    // A thin warm-white rim on the hero while it is the only reel.
    float ring = (1. - smoothstep(-.3, -.05, sd)) * smoothstep(-.7, -.4, sd);
    c = mix(c, vec3(1., .97, .9), ring * uSpot * isHero * (1. - uBack) * .9);
    gl_FragColor = vec4(c, a);
  }
`;

type Pass = { front: THREE.Mesh; back: THREE.Mesh; material: THREE.ShaderMaterial[] };

export type Frame = {
  yaw: number;
  pitch: number;
  /** Camera distance from the globe centre (radius 1). */
  dist: number;
  /** World units the globe is lifted, to clear the copy at the foot. */
  lift: number;
  reveal: number;
  spot: number;
  /** 0 = full colour, 1 = grey. */
  ash: number;
};

export class Globe {
  readonly tiles: Tile[];
  private rings: Ring[];
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 40);
  private group = new THREE.Group();
  private shared = {
    uReveal: { value: 0 },
    uHover: { value: -1 },
    uHoverT: { value: 0 },
    uHoverOut: { value: -1 },
    uHoverOutT: { value: 0 },
    uSpot: { value: 0 },
    uAsh: { value: 0.3 },
  };
  private heroPass: Pass;
  private heroTexture: THREE.Texture | null = null;
  private film: HTMLVideoElement;
  private filmPass: Pass;
  private atlasPass: Pass;
  private disposables: { dispose(): void }[] = [];
  width = 1;
  height = 1;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    this.renderer.setClearColor(0x000000, 0);
    const { tiles, rings } = layout();
    this.tiles = tiles;
    this.rings = rings;
    this.scene.add(this.group);

    const atlas = new THREE.TextureLoader().load(ATLAS.src, (t) => {
      t.needsUpdate = true;
      for (const m of this.atlasPass.material) m.uniforms.uReady.value = 1;
    });
    atlas.flipY = false;
    atlas.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    this.disposables.push(atlas);
    this.atlasPass = this.pass(
      tiles.filter((t) => t.kind === "atlas"),
      atlas,
      [ATLAS.cols, ATLAS.rows],
      0,
      0.5,
    );

    this.heroPass = this.pass([tiles[HERO_ID]], null, [1, 1], 0);

    // Every moving tile is a cell of one video. Until it plays they show its first frame,
    // a picture of the same sheet, and keep showing it if the video never starts.
    const first = new THREE.TextureLoader().load(FILMS.poster, (t) => {
      t.needsUpdate = true;
      for (const m of this.filmPass.material) m.uniforms.uReady.value = 1;
    });
    first.flipY = false;
    this.disposables.push(first);
    this.filmPass = this.pass(
      tiles.filter((t) => t.kind === "video"),
      first,
      [FILMS.cols, FILMS.rows],
      0,
      1,
    );
    const v = document.createElement("video");
    Object.assign(v, { src: FILMS.src, muted: true, loop: true, playsInline: true, preload: "none" });
    v.setAttribute("playsinline", "");
    this.film = v;
    const moving = new THREE.VideoTexture(v);
    moving.flipY = false;
    this.disposables.push(moving);
    const swap = () => {
      for (const m of this.filmPass.material) {
        m.uniforms.uMap.value = moving;
        m.uniforms.uReady.value = 1;
      }
    };
    // Swap once a frame has really been shown, so the tiles never blink black.
    if ("requestVideoFrameCallback" in v) v.requestVideoFrameCallback(swap);
    else (v as HTMLVideoElement).addEventListener("timeupdate", swap, { once: true });
  }

  /** `inset` is how many sheet pixels to stay inside each cell. */
  private pass(list: Tile[], map: THREE.Texture | null, grid: [number, number], ready: number, inset = 0): Pass {
    const plane = new THREE.PlaneGeometry(1, 1, 4, 8);
    const geo = new THREE.InstancedBufferGeometry();
    geo.index = plane.index;
    geo.setAttribute("position", plane.getAttribute("position"));
    geo.instanceCount = list.length;
    geo.setAttribute(
      "aTile",
      new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap((t) => [t.lon, t.lat, TILE_W, TILE_H])), 4),
    );
    geo.setAttribute(
      "aMeta",
      new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap((t) => [t.kind === "atlas" ? t.cell : t.kind === "video" ? t.video : 0, t.id, t.dist, t.seed])), 4),
    );
    this.disposables.push(plane, geo);
    const make = (back: boolean) => {
      const m = new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
        side: back ? THREE.BackSide : THREE.FrontSide,
        uniforms: {
          ...this.shared,
          uMap: { value: map },
          uGrid: { value: new THREE.Vector2(...grid) },
          uCrop: { value: new THREE.Vector4(1, 1, 0, 0) },
          uInset: { value: new THREE.Vector2(inset / CELL_PX[0], inset / CELL_PX[1]) },
          uReady: { value: map ? ready : 0 },
          uBack: { value: back ? 1 : 0 },
        },
      });
      this.disposables.push(m);
      const mesh = new THREE.Mesh(geo, m);
      mesh.frustumCulled = false;
      mesh.renderOrder = back ? 0 : 1;
      this.group.add(mesh);
      return { mesh, m };
    };
    const b = make(true);
    const f = make(false);
    return { front: f.mesh, back: b.mesh, material: [b.m, f.m] };
  }

  /** The hero tile shows whatever the full-screen hero is showing: a video or its poster. */
  setHeroSource(el: HTMLVideoElement | HTMLImageElement | null) {
    this.heroTexture?.dispose();
    this.heroTexture = null;
    if (!el) return;
    const tex = el instanceof HTMLVideoElement ? new THREE.VideoTexture(el) : new THREE.Texture(el);
    tex.flipY = false;
    tex.needsUpdate = true;
    this.heroTexture = tex;
    const fit = () => {
      const w = el instanceof HTMLVideoElement ? el.videoWidth : el.naturalWidth;
      const h = el instanceof HTMLVideoElement ? el.videoHeight : el.naturalHeight;
      if (!w || !h) return false;
      // object-fit: cover into 9:16, centred, the same crop the DOM hero lands on.
      const va = w / h;
      const ta = 9 / 16;
      const crop = va > ta ? new THREE.Vector4(ta / va, 1, (1 - ta / va) / 2, 0) : new THREE.Vector4(1, va / ta, 0, (1 - va / ta) / 2);
      for (const m of this.heroPass.material) {
        m.uniforms.uMap.value = tex;
        m.uniforms.uCrop.value = crop;
        m.uniforms.uReady.value = 1;
      }
      tex.needsUpdate = true;
      return true;
    };
    if (!fit()) el.addEventListener(el instanceof HTMLVideoElement ? "loadeddata" : "load", () => fit(), { once: true });
  }

  /** Start (or stop) the moving tiles; their video stays unloaded until the globe is near. */
  playReels(on: boolean) {
    const v = this.film;
    if (on && v.paused) {
      v.preload = "auto";
      v.play().catch(() => {});
    } else if (!on && !v.paused) v.pause();
  }

  resize(w: number, h: number) {
    this.width = w;
    this.height = h;
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  /** Camera distance at which the whole globe sits in frame, with room for the copy. */
  fitDistance() {
    const half = THREE.MathUtils.degToRad(FOV / 2);
    const hHalf = Math.atan(Math.tan(half) * this.camera.aspect);
    const narrow = this.camera.aspect < 0.8;
    const a = Math.min(half * 0.62, hHalf * (narrow ? 0.94 : 0.82));
    return 1 / Math.sin(a);
  }

  /** Camera distance at which the hero tile fills about this share of the screen. */
  closeDistance(share: number) {
    const t = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const byH = TILE_H / (2 * t * share);
    const byW = TILE_W / (2 * t * this.camera.aspect * share);
    return 1 + Math.max(byH, byW);
  }

  render(f: Frame) {
    this.easeHover();
    this.shared.uReveal.value = f.reveal;
    this.shared.uSpot.value = f.spot;
    this.shared.uAsh.value = f.ash;
    this.group.rotation.set(f.pitch, f.yaw, 0, "XYZ");
    this.group.position.set(0, f.lift, 0);
    this.camera.position.set(0, f.lift * 0.35, f.dist);
    this.camera.lookAt(0, f.lift * 0.35, 0);
    this.group.updateMatrixWorld(true);
    this.camera.updateMatrixWorld(true);
    this.renderer.render(this.scene, this.camera);
  }

  /** Point at a card (-1 for none). It eases up over a few frames; the one before eases back down. */
  setHover(id: number) {
    const u = this.shared;
    if (id === u.uHover.value) return;
    if (u.uHover.value >= 0 && u.uHoverT.value > u.uHoverOutT.value * 0.5) {
      u.uHoverOut.value = u.uHover.value;
      u.uHoverOutT.value = u.uHoverT.value;
    }
    u.uHover.value = id;
    u.uHoverT.value = 0;
  }

  private hoverAt = 0;
  private easeHover() {
    const now = performance.now();
    const dt = this.hoverAt ? Math.min(0.05, (now - this.hoverAt) / 1000) : 0;
    this.hoverAt = now;
    const k = 1 - Math.exp(-dt * 14); // about a quarter of a second
    const u = this.shared;
    u.uHoverT.value += ((u.uHover.value >= 0 ? 1 : 0) - u.uHoverT.value) * k;
    u.uHoverOutT.value -= u.uHoverOutT.value * k;
    if (u.uHoverOutT.value < 0.002) u.uHoverOut.value = -1;
  }

  private local(lon: number, lat: number) {
    return new THREE.Vector3(Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon));
  }

  /** The hero tile's box on screen, in CSS pixels (uses the last rendered pose). */
  heroRect() {
    return this.tileRect(HERO_ID);
  }

  /** Any tile's box on screen, in CSS pixels (uses the last rendered pose). */
  tileRect(id: number) {
    const t = this.tiles[id];
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [u, v] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5], [0, 0.5], [0, -0.5]]) {
      const p = this.local(t.lon + (u * TILE_W) / Math.cos(t.lat), t.lat + v * TILE_H);
      p.applyMatrix4(this.group.matrixWorld).project(this.camera);
      const x = (p.x * 0.5 + 0.5) * this.width;
      const y = (0.5 - p.y * 0.5) * this.height;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }

  /** The tile under a screen point, or -1. */
  pick(x: number, y: number) {
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2((x / this.width) * 2 - 1, 1 - (y / this.height) * 2), this.camera);
    const inv = this.group.matrixWorld.clone().invert();
    const r = ray.ray.clone().applyMatrix4(inv);
    const hit = r.intersectSphere(new THREE.Sphere(new THREE.Vector3(), 1), new THREE.Vector3());
    if (!hit) return -1;
    const lat = Math.asin(THREE.MathUtils.clamp(hit.y, -1, 1));
    const lon = Math.atan2(hit.x, hit.z);
    const j = Math.floor((lat + Math.PI / 2) / CELL_H);
    const ring = this.rings[j];
    if (!ring || Math.abs(lat - ring.lat) > TILE_H / 2) return -1;
    const step = (Math.PI * 2) / ring.n;
    const i = ((Math.round(wrap(lon - ring.lon0) / step) % ring.n) + ring.n) % ring.n;
    const t = this.tiles.find((k) => k.ring === j && k.col === i);
    if (!t) return -1;
    if (Math.abs(wrap(lon - t.lon) * Math.cos(t.lat)) > TILE_W / 2) return -1;
    return t.id;
  }

  dispose() {
    this.playReels(false);
    this.film.removeAttribute("src");
    this.heroTexture?.dispose();
    for (const d of this.disposables) d.dispose();
    this.renderer.dispose();
  }
}
