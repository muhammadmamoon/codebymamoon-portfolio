'use client';

import { useEffect, useRef } from 'react';

// Custom cursor: a precise dot + a lagging ring that grows over links/buttons and
// morphs into a labelled bubble over project cards ([data-cursor="View"]).
// Elements with [data-magnetic] are gently pulled toward the pointer.
// Runs on a single requestAnimationFrame loop with transforms only (no layout work).
export default function Cursor() {
  const dot = useRef(null);
  const ring = useRef(null);
  const label = useRef(null);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduce) return undefined;
    const root = document.documentElement;
    root.classList.add('cursor-on');

    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ringPos = { ...pos };
    let state = 'default';
    let magnet = null;
    let visible = false;
    let raf = 0;

    const setState = (next, text = '') => {
      if (next === state && label.current.textContent === text) return;
      state = next;
      ring.current.dataset.state = next;
      dot.current.dataset.state = next;
      label.current.textContent = text;
    };

    const onMove = (e) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (!visible) { visible = true; ring.current.style.opacity = '1'; dot.current.style.opacity = '1'; Object.assign(ringPos, pos); }
      if (magnet) {
        const r = magnet.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.25;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.25;
        magnet.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      }
    };
    const onOver = (e) => {
      const t = e.target instanceof Element ? e.target : null;
      if (!t) return;
      const labelled = t.closest('[data-cursor]');
      const interactive = t.closest('a, button, [role="button"], label, summary, select');
      const text = t.closest('input, textarea, [contenteditable="true"]');
      if (labelled) setState('label', labelled.getAttribute('data-cursor'));
      else if (text) setState('text');
      else if (interactive) setState('hover');
      else setState('default');
      const m = t.closest('[data-magnetic]');
      if (m !== magnet) {
        if (magnet) magnet.style.transform = '';
        magnet = m;
        if (magnet) magnet.style.transition = 'transform .25s cubic-bezier(.2,.8,.2,1)';
      }
    };
    const onLeave = () => { visible = false; ring.current.style.opacity = '0'; dot.current.style.opacity = '0'; };
    const onDown = () => ring.current.classList.add('scale-75');
    const onUp = () => ring.current.classList.remove('scale-75');

    const loop = () => {
      ringPos.x += (pos.x - ringPos.x) * 0.18;
      ringPos.y += (pos.y - ringPos.y) * 0.18;
      dot.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
      ring.current.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove('cursor-on');
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onOver);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      if (magnet) magnet.style.transform = '';
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[100] hidden [@media(pointer:fine)]:block">
      <div ref={ring} data-state="default" className="cursor-ring fixed left-0 top-0 flex items-center justify-center rounded-full opacity-0 transition-[width,height,background-color,border-color,opacity] duration-300 ease-out">
        <span ref={label} className="text-[11px] font-bold uppercase tracking-widest text-white" />
      </div>
      <div ref={dot} data-state="default" className="cursor-dot fixed left-0 top-0 h-1.5 w-1.5 rounded-full opacity-0 transition-[width,height,opacity] duration-200" />
      <style>{`
        .cursor-ring { width: 36px; height: 36px; border: 1.5px solid rgba(139,124,255,.75); mix-blend-mode: normal; }
        .cursor-ring[data-state="hover"] { width: 56px; height: 56px; background: rgba(109,82,255,.12); border-color: rgba(34,211,238,.9); }
        .cursor-ring[data-state="label"] { width: 86px; height: 86px; background: linear-gradient(135deg, #6d52ff, #06b6d4); border-color: transparent; box-shadow: 0 10px 40px -8px rgba(109,82,255,.7); }
        .cursor-ring[data-state="text"] { width: 4px; height: 26px; border-radius: 2px; border-color: transparent; background: rgba(139,124,255,.8); }
        .cursor-dot { background: #8b7cff; }
        .cursor-dot[data-state="label"], .cursor-dot[data-state="text"] { opacity: 0 !important; }
      `}</style>
    </div>
  );
}
