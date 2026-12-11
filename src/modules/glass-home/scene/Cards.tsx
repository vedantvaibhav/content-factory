'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import {
  MathUtils,
  PlaneGeometry,
  SRGBColorSpace,
  type Group,
  type Mesh,
  type MeshBasicMaterial,
  type Texture,
} from 'three';

import content from '../content/glass-home.json';
import { CARD } from '../lib/layout';
import { glassStore } from '../lib/store';
import { stageAt } from '../lib/timeline';
import { makeCardVideo, type CardVideo } from './cardVideo';
import { useVisible } from './useVisible';

const CARDS = content.cards.length;
/** Cards farther than this many places from the middle are off screen. */
const REACH = 1.8;
/** A card with a loop plays it this near the middle; otherwise it shows its poster. */
const PLAY_WITHIN = 1.3;
/** The loop's files (stem of .webm and .mp4) for the cards that have one. */
const LOOPS = content.cards.map((card) => ('video' in card ? (card.video as string) : null));
/** Only a card this near the middle answers the pointer. */
const HOVER_WITHIN = 0.35;

function prepare(textures: Texture | Texture[]) {
  for (const t of Array.isArray(textures) ? textures : [textures]) {
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
  }
}

/** The card's bend: how far toward the viewer a point at x (−1..1 across) stands. */
const bendAt = (x: number, width: number) => CARD.bend * width * x * x;

/** A sheet whose side edges bend a little toward the viewer, like a curved screen. */
function bentPlane(width: number, height: number): PlaneGeometry {
  const geometry = new PlaneGeometry(width, height, 24, 1);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    position.setZ(i, bendAt(position.getX(i) / (width / 2), width));
  }
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * The studios' cards in a flat row, all the same size; the scroll moves the
 * row one card a screen. Each card is one picture of what the studio does,
 * its logo on top (scripts/glass-home/compose_cards.py); a card with a
 * `video` plays that loop instead while it is at or next to the middle.
 */
export function Cards({ reduceMotion }: { reduceMotion: boolean }) {
  const { W, H } = useVisible();
  const posters = useTexture(
    content.cards.map((c) => c.poster),
    prepare
  );
  const group = useRef<Group>(null);
  const videos = useRef<(CardVideo | null)[]>(content.cards.map(() => null));
  useEffect(() => {
    const made = videos.current;
    return () => made.forEach((v) => v?.dispose());
  }, []);

  // On a narrow screen the card is as wide as the screen allows.
  const height = Math.min(CARD.height * H, (W * 0.86) / CARD.aspect);
  const width = height * CARD.aspect;
  const geometry = useMemo(() => bentPlane(width, height), [width, height]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const step = width * CARD.step;

  const lift = useRef(content.cards.map(() => 0));

  useFrame(({ clock }, delta) => {
    const g = group.current;
    if (!g) return;
    const st = stageAt(glassStore.s, CARDS);
    g.visible = st.cards > 0.001;
    const t = reduceMotion ? 0 : clock.elapsedTime;
    g.children.forEach((child, i) => {
      const card = child as Mesh;
      const d = i - st.index;
      const near = g.visible && Math.abs(d) < REACH;
      card.visible = near;

      // A card with a loop plays it by the middle and pauses elsewhere.
      const material = card.material as MeshBasicMaterial;
      const loop = LOOPS[i];
      if (loop && !reduceMotion && g.visible && Math.abs(d) < PLAY_WITHIN) {
        const video = (videos.current[i] ??= makeCardVideo(loop));
        video.play();
        if (video.ready() && material.map !== video.texture) {
          material.map = video.texture;
          material.needsUpdate = true;
        }
      } else {
        videos.current[i]?.pause();
      }
      if (!near) return;

      card.position.set(d * step, H * CARD.lift + Math.sin(t * 0.7 + i * 1.9) * H * 0.006, 0);
      card.rotation.set(0, CARD.yaw, 0);
      material.opacity = st.cards * (1 - MathUtils.smoothstep(Math.abs(d), 1.2, REACH));
      // Under the pointer the centred card comes forward a touch.
      const hovered = glassStore.hover === i && Math.abs(d) < HOVER_WITHIN;
      lift.current[i] = MathUtils.damp(lift.current[i], hovered ? 1 : 0, 10, delta);
      card.scale.setScalar(MathUtils.lerp(0.86, 1, st.cards) * (1 + 0.035 * lift.current[i]));
      card.position.z += H * 0.03 * lift.current[i];
    });
  });

  return (
    <group ref={group} visible={false}>
      {content.cards.map((card, i) => (
        <mesh
          key={card.id}
          geometry={geometry}
          renderOrder={2}
          onPointerMove={() => {
            const centred = Math.abs(i - stageAt(glassStore.s, CARDS).index) < HOVER_WITHIN;
            glassStore.hover = centred ? i : -1;
          }}
          onPointerOut={() => {
            if (glassStore.hover === i) glassStore.hover = -1;
          }}
          onClick={() => {
            if (glassStore.hover === i && card.link) {
              window.open(card.link, '_blank', 'noopener,noreferrer');
            }
          }}
        >
          <meshBasicMaterial map={posters[i]} toneMapped={false} transparent opacity={0} />
        </mesh>
      ))}
    </group>
  );
}
