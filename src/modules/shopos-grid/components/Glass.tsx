"use client";

import { useEffect, useRef } from "react";

import { attachGlass } from "./shards.js";

/**
 * The glass over a cut-out (shards.js). Put it after the picture, in the same parent: it shows,
 * and the picture hides, only while the pointer is near.
 */
export function Glass() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    return c ? attachGlass(c) : undefined;
  }, []);
  return <canvas ref={ref} className="sg-glass" aria-hidden />;
}
