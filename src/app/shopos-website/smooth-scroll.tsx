'use client';

import { ReactLenis } from 'lenis/react';
import 'lenis/dist/lenis.css';
import type { ReactNode } from 'react';

/**
 * Lenis for the ShopOS page alone: the page eases its scroll onto each card
 * and the ends of the white sheet through `useLenis`. Without it (reduced
 * motion) the page falls back to native scrolling.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  return (
    <ReactLenis root options={{ lerp: 0.12, smoothWheel: true }}>
      {children}
    </ReactLenis>
  );
}
