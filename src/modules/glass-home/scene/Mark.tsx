'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Euler, MathUtils, Quaternion, type BufferGeometry, type Group, type Mesh } from 'three';

import content from '../content/glass-home.json';
import { MARK, MARK_SHAPE, TITLE_MARK_BOTTOM } from '../lib/layout';
import { MARK_GREYS } from '../lib/palette';
import { glassStore } from '../lib/store';
import { stageAt } from '../lib/timeline';
import { makeMarkMaterial, setMarkTime, type MarkMetal, type MarkMaterial } from './mark-material';
import { useVisible } from './useVisible';

const CARDS = content.cards.length;
export const MARK_MODEL = '/models/glass-home/shopos-mark-v5.glb';
/**
 * The model's origin is the star's centre, mid-depth; the whole mark (star and
 * beam) is about 1 tall and 0.136 deep, blown up soft: every edge a near-half
 * round tube, every point a rounded tip, every inside corner (where the arms
 * meet) filled to a soft curve (scripts/glass-home/inflate_mark.py, run on v1
 * with its defaults). Moved so the mark's own middle is the pivot
 * and its front face sits on the room's middle plane: there it is exactly the
 * size the loader's drawing and the sheet's outline are drawn at.
 */
const MODEL_OFFSET: [number, number, number] = [0, 0.076, -0.068];
/** The widest the mark may be on the hero: 80% of the screen's width. */
const MARK_MAX_WIDTH = 0.8 / (MARK_SHAPE.w / MARK_SHAPE.h);

/**
 * The mark's finish: clear smoked glass with a steel sheen. Mostly see-through
 * (the dark room and its dots show through, bent), glossy enough to carry the
 * studio's long lights as crisp streaks, a grey sheen graded along its tubes.
 * No hue anywhere.
 */
const METAL: MarkMetal = {
  body: '#d2d6db',
  metalness: 0.2,
  transmission: 0.88,
  smoke: '#767b81',
  roughness: 0.035,
  shine: 2.8,
  rim: 0.8,
};

const euler = new Euler();
const scratch = {
  hero: new Quaternion(),
  float: new Quaternion(),
  edge: new Quaternion(),
  out: new Quaternion(),
};

/**
 * The ShopOS mark in clear smoked glass with a steel sheen. It faces out on
 * the hero, alone and big; at the first scroll it grows smaller and rises to
 * make room for the line under it; at the next it turns free where it is,
 * stands edge-on and set back behind the cards, and shrinks away with the
 * last card, before the white sheet rises.
 */
export function Mark({ reduceMotion }: { reduceMotion: boolean }) {
  const { W, H } = useVisible();
  // On a narrow screen the mark is as wide as the screen allows, not as tall.
  const unit = Math.min(H, (W * MARK_MAX_WIDTH) / MARK.hero);
  const { nodes } = useGLTF(MARK_MODEL);
  const group = useRef<Group>(null);
  const star = useRef<Mesh>(null);
  const beam = useRef<Mesh>(null);
  // The size and place it is easing toward; null until its first frame.
  const eased = useRef<{ scale: number; y: number; z: number } | null>(null);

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
      // Clear smoked glass with a steel sheen: glossy, see-through, grey only.
      star: makeMarkMaterial(MARK_GREYS, METAL),
      beam: makeMarkMaterial(MARK_GREYS, METAL),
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
    // At the title it is smaller, its bottom edge at TITLE_MARK_BOTTOM, clear
    // of the line. It turns free from right there, the same size and place,
    // then goes straight on to its place behind the cards: set back and a
    // little up, so its tip shows over the centred card.
    const title = MathUtils.smootherstep(st.title, 0, 1);
    const recede = MathUtils.smootherstep(st.recede, 0, 1);
    const titleY = H * (0.5 - TITLE_MARK_BOTTOM) + (MARK.title * unit) / 2;
    const scale =
      MathUtils.lerp(MathUtils.lerp(MARK.hero, MARK.title, title), MARK.recede, recede) *
      (1 - MathUtils.smootherstep(away, 0, 1)) *
      unit;
    const y = MathUtils.lerp(titleY * title, H * 0.2, recede);
    const z = -recede * H * 0.55;
    // Eased toward where the scroll says, so a flick of the wheel glides.
    const e = (eased.current ??= { scale, y, z });
    const ease = (from: number, to: number) => (reduceMotion ? to : MathUtils.damp(from, to, 7, delta));
    e.scale = ease(e.scale, scale);
    e.y = ease(e.y, y);
    e.z = ease(e.z, z);
    g.scale.setScalar(e.scale);
    g.position.set(0, e.y, e.z);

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
