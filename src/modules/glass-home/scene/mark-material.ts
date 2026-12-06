import { Color, MeshPhysicalMaterial } from 'three';

type Uniforms = { uTime: { value: number } };
export type MarkMaterial = MeshPhysicalMaterial & { userData: { uniforms: Uniforms } };

/**
 * Glass for the mark: clear, glossy and refracting, tinted by a run of
 * colours by `tint` (0 is clear glass) and lit from inside by `glow`.
 *
 * `around` turns the colours round the middle of the piece and slowly on (the
 * star); otherwise they run foot to tip (the beam, as the logo draws it).
 */
export function makeMarkMaterial(
  colours: readonly string[],
  around: boolean,
  { tint = 0.82, glow = 0.42, rim = 0.9 }: { tint?: number; glow?: number; rim?: number } = {}
): MarkMaterial {
  const uniforms: Uniforms = { uTime: { value: 0 } };
  const material = new MeshPhysicalMaterial({
    color: '#ffffff',
    transmission: 1,
    thickness: 0.6,
    ior: 1.5,
    dispersion: 5,
    roughness: 0.08,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    iridescence: 0.6,
    iridescenceIOR: 1.35,
    iridescenceThicknessRange: [120, 520],
    envMapIntensity: 2.4,
  }) as MarkMaterial;
  material.userData.uniforms = uniforms;

  const stops = colours.map((hex) => new Color(hex)); // linear
  const vec = (c: Color) => `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`;
  const n = stops.length;
  // `around` closes the loop back to the first colour; a run stops at the last.
  const spans = around ? n : n - 1;
  const ramp = Array.from({ length: spans }, (_, i) => {
    const mix = `mix(${vec(stops[i])}, ${vec(stops[(i + 1) % n])}, t - ${i}.0)`;
    return i < spans - 1 ? `if (t < ${i + 1}.0) return ${mix};` : `return ${mix};`;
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
        }
        vec3 ghColour() {
          ${
            around
              ? `float t = fract(atan(vMarkAt.y, vMarkAt.x) / 6.28318 + 0.35 * length(vMarkAt.xy) + uTime * 0.04) * ${spans}.0;`
              : // The beam hangs from -0.14 to -0.58 below the star's centre.
                `float t = clamp((vMarkAt.y + 0.58) / 0.44 + vMarkAt.x * 0.6, 0.0, 0.999) * ${spans}.0;`
          }
          return ghRamp(t);
        }`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec3 ghTint = ghColour();
        diffuseColor.rgb = mix(vec3(1.0), ghTint, ${tint.toFixed(3)});`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        totalEmissiveRadiance += ghTint * ${glow.toFixed(3)};
        // Light caught at the edges, as glass shows against the dark.
        float ghFacing = abs(dot(normalize(vNormal), normalize(vViewPosition)));
        totalEmissiveRadiance += mix(vec3(1.0), ghTint, 0.35) * pow(1.0 - ghFacing, 3.0) * ${rim.toFixed(3)};`
      );
  };
  return material;
}

/** Seconds, to turn the star's colours slowly (held still under reduced motion). */
export function setMarkTime(material: MarkMaterial, seconds: number): void {
  material.userData.uniforms.uTime.value = seconds;
}
