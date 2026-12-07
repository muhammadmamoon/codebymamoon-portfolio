'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';

// Buttery smooth scrolling (Lenis). Skipped for users who prefer reduced motion
// and on touch devices, where native momentum scrolling is already smooth.
export default function SmoothScroll() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    if (reduce || coarse) return undefined;
    const lenis = new Lenis({ duration: 1.1, easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)), autoRaf: true, anchors: { offset: -80 } });
    window.__lenis = lenis;
    return () => { lenis.destroy(); window.__lenis = null; };
  }, []);
  return null;
}
