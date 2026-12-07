'use client';

import { useEffect, useState } from 'react';

// Types and erases each role in turn. Screen readers get the full list once.
export default function TypingRoles({ roles = [] }) {
  const [text, setText] = useState(roles[0] || '');
  useEffect(() => {
    if (roles.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let i = 0;
    let n = roles[0].length;
    let deleting = true;
    let t;
    const tick = () => {
      const word = roles[i];
      if (deleting) {
        n -= 1;
        if (n <= 0) { deleting = false; i = (i + 1) % roles.length; n = 0; }
      } else {
        n += 1;
        if (n >= roles[i].length) { deleting = true; setText(roles[i]); t = setTimeout(tick, 1800); return; }
      }
      setText((deleting ? word : roles[i]).slice(0, Math.max(0, n)));
      t = setTimeout(tick, deleting ? 35 : 70);
    };
    t = setTimeout(tick, 2200);
    return () => clearTimeout(t);
  }, [roles]);
  return (
    <span className="inline-flex items-center">
      <span className="sr-only">{roles.join(', ')}</span>
      <span aria-hidden="true" className="gradient-text animate-gradient-x">{text || ' '}</span>
      <span aria-hidden="true" className="ml-1 inline-block h-[1em] w-[3px] translate-y-[2px] animate-blink rounded bg-aqua-400" />
    </span>
  );
}
