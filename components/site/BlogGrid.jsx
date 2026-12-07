'use client';

import { useMemo, useState } from 'react';
import BlogCard from './BlogCard';

// Tag filter + card grid for /blog (filters instantly in the browser).
export default function BlogGrid({ posts }) {
  const [tag, setTag] = useState('All');
  const tags = useMemo(() => {
    const count = {};
    for (const p of posts) for (const t of p.tags || []) count[t] = (count[t] || 0) + 1;
    return ['All', ...Object.keys(count).sort((a, b) => count[b] - count[a]).slice(0, 12)];
  }, [posts]);
  const shown = tag === 'All' ? posts : posts.filter((p) => (p.tags || []).includes(tag));
  return (
    <>
      {tags.length > 2 && (
        <div className="mb-10 flex flex-wrap gap-2" role="tablist" aria-label="Filter articles by topic">
          {tags.map((t) => (
            <button key={t} role="tab" aria-selected={tag === t} onClick={() => setTag(t)}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${tag === t ? 'border-transparent bg-gradient-to-r from-brand-600 to-aqua-500 text-white' : 'border-line text-muted hover:text-[var(--fg)]'}`}>
              {t}
            </button>
          ))}
        </div>
      )}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((p, i) => <BlogCard key={p.slug} post={p} priority={i < 3} />)}
      </div>
    </>
  );
}
