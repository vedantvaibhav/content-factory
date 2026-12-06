'use client';

import { useThree } from '@react-three/fiber';

import { CAMERA } from '../lib/layout';

/**
 * How much of the room's middle (z = 0) the camera sees from its resting
 * place, in world units. Everything in the scene is sized from this, so it
 * frames the same on any screen. (R3F's own `viewport` is measured from where
 * the camera happens to be, which here is still pulled back for the loader.)
 */
export function useVisible(): { W: number; H: number } {
  const aspect = useThree((s) => s.size.width / s.size.height);
  const H = 2 * CAMERA.z * Math.tan((CAMERA.fov * Math.PI) / 360);
  return { W: H * aspect, H };
}
