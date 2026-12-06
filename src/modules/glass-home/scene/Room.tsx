'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import {
  BackSide,
  MathUtils,
  MirroredRepeatWrapping,
  ShaderMaterial,
  SRGBColorSpace,
  type Texture,
} from 'three';

import content from '../content/glass-home.json';
import { glassStore } from '../lib/store';
import { stageAt } from '../lib/timeline';
import { useVisible } from './useVisible';

const CARDS = content.cards.length;

const vertexShader = /* glsl */ `
  varying vec3 vWorld;
  varying vec3 vNormal;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vNormal = normal;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uLight;
  uniform float uImage;
  uniform float uMix;
  uniform float uReveal;
  uniform float uPixelRatio;
  uniform vec3 uRoom;   // the room's width, height and the back wall's z
  uniform sampler2D uTexA;
  uniform sampler2D uTexB;
  varying vec3 vWorld;
  varying vec3 vNormal;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }

  // The field of dots, flat on the screen: a square dot every PITCH CSS px,
  // soft grey (at most about 28% white on screen) with the odd one in colour.
  // A slow wave of brightness moves
  // through it; single dots blink out and back, and others twinkle up.
  const float PITCH = 28.0;
  vec3 dots(vec2 frag) {
    vec2 at = frag / uPixelRatio;
    vec2 cell = floor(at / PITCH);
    vec2 inCell = at - (cell + 0.5) * PITCH;
    float t = uTime;

    float wave = smoothstep(0.3, 0.9, noise(cell * 0.07 + vec2(t * 0.03, -t * 0.02)));
    // Linear light: 0.03 to 0.065 is about 19% to 28% white as you see it.
    float level = mix(0.03, 0.065, wave);
    // A soft blink: now and then a dot dims for a while at its own slow times.
    float phase = t * 0.12 + hash(cell) * 40.0;
    float rest = step(0.08, hash(cell + floor(phase) * 0.37));
    level *= mix(1.0, rest, smoothstep(0.0, 0.25, fract(phase)) * smoothstep(1.0, 0.75, fract(phase)));
    // And the twinkle: all the time, a few dots here and there flare up to
    // about four times as bright and fade back, each at its own moment.
    float tp = t * 0.4 + hash(cell + 5.0) * 60.0;
    float flare = step(0.95, hash(cell + floor(tp) * 1.31)) * sin(fract(tp) * 3.14159);
    level *= 1.0 + 3.0 * flare * flare;

    // A small dot, about two pixels across.
    float dot1 = step(abs(inCell.x), 1.0) * step(abs(inCell.y), 1.0);

    // A few dots in the mark's colours (one in fourteen), a touch brighter.
    float pick = hash(cell + 11.0);
    vec3 colour = vec3(0.78, 0.8, 0.86);
    if (pick > 0.93) {
      float k = hash(cell + 23.0);
      colour = k < 0.34 ? vec3(0.35, 0.42, 1.0) : (k < 0.67 ? vec3(0.85, 0.42, 1.0) : vec3(1.0, 0.7, 0.45));
      level *= 1.6;
    }
    return colour * dot1 * level;
  }

  void main() {
    vec3 p = vWorld;
    vec3 n = abs(vNormal);
    // The walls unfolded round the back one, for the card's picture across them all.
    float back = uRoom.z;
    vec2 unfolded = n.z > 0.5
      ? p.xy
      : (n.x > 0.5
          ? vec2(sign(p.x) * (uRoom.x * 0.5 + (p.z - back)), p.y)
          : vec2(p.x, sign(p.y) * (uRoom.y * 0.5 + (p.z - back))));

    // The centred card's picture as a dim, soft glow behind the dots.
    vec2 img = 0.5 + unfolded / (uRoom.xy * 1.35);
    vec3 picture = mix(texture2D(uTexA, img, 7.0).rgb, texture2D(uTexB, img, 7.0).rgb, uMix);
    picture *= picture;
    // Held low whatever the picture: a white card must not light the room grey.
    picture *= 0.045 / (0.22 + dot(picture, vec3(0.2126, 0.7152, 0.0722)));
    picture *= smoothstep(9.0, 2.0, distance(p, vec3(0.0, 0.0, back)));

    vec3 field = dots(gl_FragCoord.xy) * mix(1.0, 0.55, uImage);
    vec3 colour = vec3(0.0) + picture * uImage + field;
    colour *= uReveal;

    gl_FragColor = vec4(colour, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function prepare(textures: Texture | Texture[]) {
  for (const t of Array.isArray(textures) ? textures : [textures]) {
    t.colorSpace = SRGBColorSpace;
    t.wrapS = t.wrapT = MirroredRepeatWrapping;
  }
}

/**
 * The room: a dark box seen from inside, filled with a fine field of dots that
 * breathe. The centred card's picture glows dimly behind the dots while the
 * cards go by.
 */
export function Room() {
  const { W, H } = useVisible();
  const textures = useTexture(
    content.cards.map((c) => c.poster),
    prepare
  );
  const ref = useRef<ShaderMaterial>(null);

  const roomW = Math.max(W * 1.45, H * 2.1);
  const roomH = H * 1.42;
  const depth = H * 3.4;
  const backZ = -H * 1.25;

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uLight: { value: 1 },
      uImage: { value: 0 },
      uMix: { value: 0 },
      uReveal: { value: 0 },
      uRoom: { value: [1, 1, -1] as [number, number, number] },
      uPixelRatio: { value: 1 },
      uTexA: { value: null as Texture | null },
      uTexB: { value: null as Texture | null },
    }),
    []
  );

  useFrame(({ clock, gl }, delta) => {
    const m = ref.current;
    if (!m) return;
    const st = stageAt(glassStore.s, CARDS);
    const u = m.uniforms;
    u.uTime.value = clock.elapsedTime;
    u.uPixelRatio.value = gl.getPixelRatio();
    u.uRoom.value = [roomW, roomH, backZ];
    const i = MathUtils.clamp(st.index, 0, CARDS - 1);
    const a = Math.floor(i);
    u.uTexA.value = textures[a];
    u.uTexB.value = textures[Math.min(CARDS - 1, a + 1)];
    u.uMix.value = MathUtils.smoothstep(i - a, 0.25, 0.75);
    const damp = (key: string, to: number) => {
      u[key].value = MathUtils.damp(u[key].value as number, to, 6, delta);
    };
    damp('uImage', st.cards);
    damp('uLight', 1 - st.cards);
    u.uReveal.value = glassStore.intro;
  });

  return (
    <mesh position={[0, 0, backZ + depth / 2]}>
      <boxGeometry args={[roomW, roomH, depth]} />
      <shaderMaterial
        ref={ref}
        side={BackSide}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
      />
    </mesh>
  );
}
