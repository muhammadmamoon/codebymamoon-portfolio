'use client';

import { useState } from 'react';
import clsx from 'clsx';
import { GripVertical, ArrowUp, ArrowDown } from 'lucide-react';

// Reorder by drag & drop (desktop) or the arrow buttons (touch/keyboard).
export default function SortableList({ items, onReorder, render }) {
  const [dragId, setDragId] = useState(null);
  const [overId, setOverId] = useState(null);
  const move = (from, to) => {
    if (to < 0 || to >= items.length || from === to) return;
    const next = [...items];
    const [x] = next.splice(from, 1);
    next.splice(to, 0, x);
    onReorder(next);
  };
  return (
    <ul className="divide-y divide-white/[0.06]">
      {items.map((it, i) => (
        <li key={it._id} draggable onDragStart={() => setDragId(it._id)} onDragEnd={() => { setDragId(null); setOverId(null); }}
          onDragOver={(e) => { e.preventDefault(); setOverId(it._id); }}
          onDrop={(e) => { e.preventDefault(); const from = items.findIndex((x) => x._id === dragId); move(from, i); setDragId(null); setOverId(null); }}
          className={clsx('flex items-center gap-3 px-3 py-3 transition sm:px-4', dragId === it._id && 'opacity-40', overId === it._id && dragId !== it._id && 'bg-brand-500/10')}>
          <span className="hidden cursor-grab text-slate-600 active:cursor-grabbing sm:block" aria-hidden="true"><GripVertical className="h-4 w-4" /></span>
          <div className="flex flex-col">
            <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} className="rounded p-0.5 text-slate-500 hover:text-white disabled:opacity-20" aria-label="Move up"><ArrowUp className="h-3.5 w-3.5" /></button>
            <button type="button" onClick={() => move(i, i + 1)} disabled={i === items.length - 1} className="rounded p-0.5 text-slate-500 hover:text-white disabled:opacity-20" aria-label="Move down"><ArrowDown className="h-3.5 w-3.5" /></button>
          </div>
          {render(it, i)}
        </li>
      ))}
    </ul>
  );
}
