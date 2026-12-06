'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Euler, MathUtils, Quaternion, type BufferGeometry, type Group, type Mesh } from 'three';

import content from '../content/glass-home.json';
import { MARK, MARK_SHAPE } from '../lib/layout';
import { MARK_SPECTRUM } from '../lib/palette';
import { glassStore } from '../lib/store';
import { stageAt } from '../lib/timeline';
import { makeMarkMaterial, setMarkTime, type MarkGlass, type MarkMaterial } from './mark-material';
import { useVisible } from './useVisible';

const CARDS = content.cards.length;
export const MARK_MODEL = '/models/glass-home/shopos-mark-v3.glb';
/**
 * The model's origin is the star's centre, mid-depth; the whole mark (star and
 * beam) is 1 tall and 0.136 deep, blown up like glass: every edge a round
 * tube, every point a rounded tip (scripts/glass-home/inflate_mark.py). Moved so the mark's own middle is the pivot
 * and its front face sits on the room's middle plane: there it is exactly the
 * size the loader's drawing and the sheet's outline are drawn at.
 */
const MODEL_OFFSET: [number, number, number] = [0, 0.076, -0.068];
/** The widest the mark may be on the hero: 80% of the screen's width. */
const MARK_MAX_WIDTH = 0.8 / (MARK_SHAPE.w / MARK_SHAPE.h);

/**
 * The mark's glass, after an inflated glass bolt: clear and dark where it
 * shows the room, the light split into a full spectrum along its tubes and
 * edges (dispersion and a thin-film sheen), never a colour of its own.
 */
const GLOSS: MarkGlass = {
  rim: 2.4,
  rimChroma: 1,
  iridescence: 1,
  roughness: 0.02,
  shine: 3.6,
  dispersion: 14,
  filmRange: [260, 980],
};

const euler = new Euler();
const scratch = {
  hero: new Quaternion(),
  float: new Quaternion(),
  edge: new Quaternion(),
  out: new Quaternion(),
};

/**
 * The ShopOS mark in clear glass. It faces out on the hero, turns free from
 * the first scroll, stands edge-on and set back behind the cards, comes back
 * and shrinks away with the last card, before the white sheet rises.
 */
export function Mark({ reduceMotion }: { reduceMotion: boolean }) {
  const { W, H } = useVisible();
  // On a narrow screen the mark is as wide as the screen allows, not as tall.
  const unit = Math.min(H, (W * MARK_MAX_WIDTH) / MARK.hero);
  const { nodes } = useGLTF(MARK_MODEL);
  const group = useRef<Group>(null);
  const star = useRef<Mesh>(null);
  const beam = useRef<Mesh>(null);

  const parts = useMemo(() => {
    // Smooth all over: the blown glass has no hard edges for normals to crease at.
    const geometry = (name: string): BufferGeometry => {
      const g = (nodes[name] as Mesh).geometry.clone();
      g.computeVertexNormals();
      return g;
    };
    return { star: geometry('star'), beam: geometry('beam') };
  }, [nodes]);
  const materials = useMemo(
    () => ({
      // Clear, glossy glass, no colour of its own: a thin-film rainbow over
      // its face and a spectrum caught at its edges, turning slowly.
      star: makeMarkMaterial(MARK_SPECTRUM, GLOSS),
      beam: makeMarkMaterial(MARK_SPECTRUM, GLOSS),
    }),
    []
  );
  useEffect(
    () => () => {
      for (const g of Object.values(parts)) g.dispose();
      for (const m of Object.values(materials)) m.dispose();
    },
    [parts, materials]
  );

  useFrame(({ clock, size }, delta) => {
    const g = group.current;
    if (!g) return;
    const t = reduceMotion ? 0 : clock.elapsedTime;
    const s = glassStore.s;
    const st = stageAt(s, CARDS);

    // Facing out, leaning a little with the pointer.
    scratch.hero.setFromEuler(
      euler.set(
        -glassStore.pointerY * 0.12,
        glassStore.pointerX * 0.2 + Math.sin(t * 0.5) * 0.05,
        0
      )
    );
    // Free: turning on every axis, pushed along by the scroll.
    scratch.float.setFromEuler(
      euler.set(
        0.55 * Math.sin(t * 0.35 + s * 2.6),
        t * 0.45 + s * 4.2,
        0.35 * Math.sin(t * 0.27 + s * 1.7)
      )
    );
    // Behind the cards: upright, spinning slowly on its axis.
    scratch.edge.setFromEuler(euler.set(0, t * 0.5 + s * 2.2 + Math.PI / 2, 0));

    scratch.out.copy(scratch.hero).slerp(scratch.float, MathUtils.smootherstep(st.float, 0, 1));
    scratch.out.slerp(scratch.edge, MathUtils.smootherstep(st.recede, 0, 1));
    g.quaternion.slerp(scratch.out, 1 - Math.exp(-delta * 9));

    // After the last card it shrinks away with the cards; nothing comes back.
    // On a portrait screen a card is too narrow to stand in front of it, so
    // there it shrinks away as the cards arrive instead of peeking over them.
    const away = Math.max(st.gone, size.width < size.height ? st.recede : 0);
    g.visible = away < 1;
    g.scale.setScalar(
      MathUtils.lerp(MathUtils.lerp(MARK.hero, MARK.float, st.float), MARK.recede, st.recede) *
        (1 - MathUtils.smootherstep(away, 0, 1)) *
        unit
    );
    // Set back and a little up, so its tip shows over the centred card.
    g.position.set(0, st.recede * H * 0.2, -st.recede * H * 0.55);

    for (const mesh of [star.current, beam.current]) {
      if (mesh) setMarkTime(mesh.material as MarkMaterial, t);
    }
  });

  return (
    <group ref={group}>
      <group position={MODEL_OFFSET}>
        <mesh ref={star} geometry={parts.star} material={materials.star} />
        <mesh ref={beam} geometry={parts.beam} material={materials.beam} />
      </group>
    </group>
  );
}

useGLTF.preload(MARK_MODEL);
