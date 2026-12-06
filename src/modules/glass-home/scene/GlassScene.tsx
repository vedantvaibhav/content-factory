'use client';

import { Suspense, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';

import { CAMERA } from '../lib/layout';
import { glassStore } from '../lib/store';
import { Cards } from './Cards';
import { Mark } from './Mark';
import { Room } from './Room';
import { useVisible } from './useVisible';

/** The camera leans a little with the pointer (not while the loader's drawing is still up). */
function Rig({ reduceMotion }: { reduceMotion: boolean }) {
  const { H: height } = useVisible();
  useFrame(({ camera }, delta) => {
    const lean = reduceMotion ? 0 : glassStore.intro;
    const x = glassStore.pointerX * height * 0.035 * lean;
    const y = glassStore.pointerY * height * 0.025 * lean;
    const k = 1 - Math.exp(-delta * 3);
    camera.position.x += (x - camera.position.x) * k;
    camera.position.y += (y - camera.position.y) * k;
    camera.lookAt(0, 0, 0);
  });
  return null;
}

/** Tells the loader the model and pictures are in (it mounts once Suspense lets go). */
function Ready() {
  useEffect(() => {
    glassStore.ready = true;
    return () => {
      glassStore.ready = false;
    };
  }, []);
  return null;
}

/** The room, the glass mark, the type and the cards, behind the page's own layers. */
export function GlassScene({ reduceMotion }: { reduceMotion: boolean }) {
  return (
    <div className="gh-canvas" aria-hidden="true">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ fov: CAMERA.fov, near: 0.1, far: 80, position: [0, 0, CAMERA.z] }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#000000']} />
        <Rig reduceMotion={reduceMotion} />
        <Suspense fallback={null}>
          {/* What the glass reflects: a few long lights, like the bands on the walls. */}
          <Environment resolution={256} frames={1}>
            <Lightformer form="rect" intensity={5} position={[0, 4, 3]} scale={[9, 1.2, 1]} />
            {/* Two narrow strips behind the viewer, on the slant: the glossy
                streaks across the glass's face (the rest of it stays dark). */}
            <Lightformer
              form="rect"
              intensity={2.4}
              position={[-0.3, 0.4, 8]}
              rotation-z={-0.62}
              scale={[16, 0.3, 1]}
            />
            <Lightformer
              form="rect"
              intensity={2.2}
              position={[0.9, -0.6, 8]}
              rotation-z={-0.62}
              scale={[16, 0.14, 1]}
            />
            <Lightformer
              form="rect"
              intensity={3}
              position={[-5, 0.5, 2]}
              rotation-y={Math.PI / 2}
              scale={[7, 0.8, 1]}
            />
            <Lightformer
              form="rect"
              intensity={3}
              position={[5, -1, 2]}
              rotation-y={-Math.PI / 2}
              scale={[7, 0.8, 1]}
            />
            <Lightformer form="rect" intensity={1.5} position={[0, -4, 1]} scale={[8, 0.6, 1]} />
            {/* Coloured strips round it, as a lit studio has: the glass's
                tubes catch them as streaks of orange, blue and violet, the
                way an inflated glass bolt splits its light. Reflection only:
                the glass itself stays clear. */}
            <Lightformer
              form="rect"
              intensity={7}
              color="#ff8a3d"
              position={[-4, -1.5, 3]}
              rotation-y={Math.PI / 3}
              rotation-z={0.5}
              scale={[6, 0.35, 1]}
            />
            <Lightformer
              form="rect"
              intensity={7}
              color="#3d7bff"
              position={[4, 1.8, 3]}
              rotation-y={-Math.PI / 3}
              rotation-z={0.5}
              scale={[6, 0.35, 1]}
            />
            <Lightformer
              form="rect"
              intensity={6}
              color="#b44bff"
              position={[1.5, -3, 4]}
              rotation-x={-Math.PI / 4}
              scale={[7, 0.3, 1]}
            />
            <Lightformer
              form="rect"
              intensity={5}
              color="#3dffd0"
              position={[-2.5, 3, 4]}
              rotation-x={Math.PI / 4}
              scale={[5, 0.25, 1]}
            />
            <Lightformer
              form="ring"
              intensity={2}
              color="#b7a6ff"
              position={[2, 2, -5]}
              scale={3}
            />
          </Environment>
          <Room />
          <Mark reduceMotion={reduceMotion} />
          <Cards reduceMotion={reduceMotion} />
          <Ready />
        </Suspense>
      </Canvas>
    </div>
  );
}
