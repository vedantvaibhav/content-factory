import { Color, MeshPhysicalMaterial } from 'three';

type Uniforms = { uTime: { value: number } };
export type MarkMaterial = MeshPhysicalMaterial & { userData: { uniforms: Uniforms } };

export interface MarkGlass {
  /** How bright the light caught at the edges is. */
  rim: number;
  /** How much of the colour run the edge light carries (0 is white light). */
  rimChroma: number;
  /** The thin-film rainbow over the surface, 0..1. */
  iridescence: number;
  roughness: number;
  /** How strongly it reflects the lights round it. */
  shine: number;
  /** How far the glass splits light into its colours. */
  dispersion: number;
  /** The thin film's thickness range in nm: wider and thicker, more vivid bands. */
  filmRange: [number, number];
}

/**
 * Glass for the mark: clear, glossy and refracting, with no colour of its
 * own. The run of colours shows only in the light caught at its edges, split
 * into bands and turning slowly.
 */
export function makeMarkMaterial(
  colours: readonly string[],
  { rim, rimChroma, iridescence, roughness, shine, dispersion, filmRange }: MarkGlass
): MarkMaterial {
  const uniforms: Uniforms = { uTime: { value: 0 } };
  const material = new MeshPhysicalMaterial({
    color: '#ffffff',
    transmission: 1,
    thickness: 0.6,
    ior: 1.5,
    dispersion,
    roughness,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    iridescence,
    iridescenceIOR: 1.35,
    iridescenceThicknessRange: filmRange,
    envMapIntensity: shine,
  }) as MarkMaterial;
  material.userData.uniforms = uniforms;

  const stops = colours.map((hex) => new Color(hex)); // linear
  const vec = (c: Color) => `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`;
  const n = stops.length;
  // The run closes back onto its first colour, so the bands have no seam.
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
        // Light caught at the edges, as glass shows against the dark.
        float ghFacing = abs(dot(normalize(vNormal), normalize(vViewPosition)));
        // The edge light splits into bands across each tube (by how it faces
        // you and which way it points), as light does through a glass rod:
        // never one gradient round the whole piece.
        vec3 ghN = normalize(vNormal);
        float ghBand = fract(ghFacing * 0.9 + dot(ghN, vec3(0.55, 0.8, 0.2)) * 0.8 + dot(vMarkAt, vec3(1.3, 0.9, 0.0)) + uTime * 0.025);
        vec3 ghSplit = ghRamp(ghBand * ${n}.0);
        totalEmissiveRadiance += mix(vec3(1.0), ghSplit, ${rimChroma.toFixed(3)}) * pow(1.0 - ghFacing, 1.6) * ${rim.toFixed(3)};`
      );
  };
  return material;
}

/** Seconds, to turn the star's colours slowly (held still under reduced motion). */
export function setMarkTime(material: MarkMaterial, seconds: number): void {
  material.userData.uniforms.uTime.value = seconds;
}
