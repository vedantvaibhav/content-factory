import { Color, MeshPhysicalMaterial } from 'three';

type Uniforms = { uTime: { value: number } };
export type MarkMaterial = MeshPhysicalMaterial & { userData: { uniforms: Uniforms } };

export interface MarkMetal {
  /** The metal's own colour: a neutral grey, so the reflections stay grey. */
  body: string;
  /** How much of it is metal (1) rather than smoked glass (0). */
  metalness: number;
  /** How much of the room shows through it, 0..1 (only the glass part lets light in). */
  transmission: number;
  /** The grey the light takes on passing through it: a smoked glass, no hue. */
  smoke: string;
  roughness: number;
  /** How strongly it reflects the lights round it. */
  shine: number;
  /** How bright the light caught at the edges is. */
  rim: number;
}

/**
 * Smoked glass and steel for the mark, no colour beyond grey. It shows the
 * studio's long lights as glossy streaks, lets the dark room through (how
 * much is set by transmission), and catches a grey sheen at its edges
 * that runs from steel to near white, turning slowly.
 */
export function makeMarkMaterial(
  greys: readonly string[],
  { body, metalness, transmission, smoke, roughness, shine, rim }: MarkMetal
): MarkMaterial {
  const uniforms: Uniforms = { uTime: { value: 0 } };
  const material = new MeshPhysicalMaterial({
    color: body,
    metalness,
    roughness,
    transmission,
    thickness: 0.5,
    ior: 1.5,
    attenuationColor: smoke,
    attenuationDistance: 0.5,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
    envMapIntensity: shine,
  }) as MarkMaterial;
  material.userData.uniforms = uniforms;

  const stops = greys.map((hex) => new Color(hex)); // linear
  const vec = (c: Color) => `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`;
  const n = stops.length;
  // The run closes back onto its first grey, so the bands have no seam.
  const ramp = Array.from({ length: n }, (_, i) => {
    const mix = `mix(${vec(stops[i])}, ${vec(stops[(i + 1) % n])}, t - ${i}.0)`;
    return i < n - 1 ? `if (t < ${i + 1}.0) return ${mix};` : `return ${mix};`;
  }).join('\n      ');

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vMarkAt;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMarkAt = position;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime;
        varying vec3 vMarkAt;
        vec3 ghRamp(float t) {
          ${ramp}
        }`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        // A grey sheen at the edges, as brushed steel shows against the dark.
        float ghFacing = abs(dot(normalize(vNormal), normalize(vViewPosition)));
        // Banded across each tube (by how it faces you and which way it
        // points), so it reads as a graded metal, never one flat ring.
        vec3 ghN = normalize(vNormal);
        float ghBand = fract(ghFacing * 0.9 + dot(ghN, vec3(0.55, 0.8, 0.2)) * 0.8 + dot(vMarkAt, vec3(1.3, 0.9, 0.0)) + uTime * 0.025);
        totalEmissiveRadiance += ghRamp(ghBand * ${n}.0) * pow(1.0 - ghFacing, 2.2) * ${rim.toFixed(3)};`
      );
  };
  return material;
}

/** Seconds, to turn the sheen slowly (held still under reduced motion). */
export function setMarkTime(material: MarkMaterial, seconds: number): void {
  material.userData.uniforms.uTime.value = seconds;
}
