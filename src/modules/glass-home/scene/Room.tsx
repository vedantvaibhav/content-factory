'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BackSide, ShaderMaterial } from 'three';

import { glassStore } from '../lib/store';
import { useVisible } from './useVisible';

const vertexShader = /* glsl */ `
  void main() {
    gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uReveal;
  uniform float uPixelRatio;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }

  // The field of dots, flat on the screen: a square dot every PITCH CSS px,
  // soft grey (at most about 28% white on screen), no colour.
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

    return vec3(0.78, 0.8, 0.86) * dot1 * level;
  }

  void main() {
    // Just the dots on black: nothing of the cards' pictures behind them.
    vec3 colour = dots(gl_FragCoord.xy) * uReveal;

    gl_FragColor = vec4(colour, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/**
 * The room: a dark box seen from inside, filled with a fine field of grey
 * dots that breathe. It stays the same while the cards go by: nothing of
 * their pictures spills onto it.
 */
export function Room() {
  const { W, H } = useVisible();
  const ref = useRef<ShaderMaterial>(null);

  const roomW = Math.max(W * 1.45, H * 2.1);
  const roomH = H * 1.42;
  const depth = H * 3.4;
  const backZ = -H * 1.25;

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uReveal: { value: 0 },
      uPixelRatio: { value: 1 },
    }),
    []
  );

  useFrame(({ clock, gl }) => {
    const m = ref.current;
    if (!m) return;
    const u = m.uniforms;
    u.uTime.value = clock.elapsedTime;
    u.uPixelRatio.value = gl.getPixelRatio();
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
