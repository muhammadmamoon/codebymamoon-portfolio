'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, m } from 'framer-motion';
import { ArrowUpRight, Star } from 'lucide-react';
import { PROJECT_CATEGORIES, categoryLabel } from '@/lib/constants';
import dynamic from 'next/dynamic';

// The case-study modal is only downloaded when a visitor hovers or opens a project.
const loadModal = () => import('./ProjectModal');
const ProjectModal = dynamic(loadModal, { ssr: false });

export default function ProjectsShowcase({ projects }) {
  const [filter, setFilter] = useState('all');
  const [open, setOpenState] = useState(null);
  const [mounted, setMounted] = useState(false);
  const setOpen = (p) => { if (p) setMounted(true); setOpenState(p); };
  const tabs = useMemo(() => [{ id: 'all', label: 'All', n: projects.length }, ...PROJECT_CATEGORIES.map((c) => ({ ...c, n: projects.filter((p) => p.category === c.id).length }))], [projects]);
  const shown = useMemo(() => {
    const list = filter === 'all' ? projects : projects.filter((p) => p.category === filter);
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order);
  }, [projects, filter]);

  return (
    <>
      <div className="mb-10 flex flex-wrap gap-2" role="tablist" aria-label="Filter projects">
        {tabs.map((t) => (
          <button key={t.id} role="tab" aria-selected={filter === t.id} onClick={() => setFilter(t.id)} disabled={t.id !== 'all' && !t.n}
            className={`relative rounded-full border px-4 py-2 text-sm font-semibold transition disabled:opacity-40 ${filter === t.id ? 'border-transparent text-white' : 'border-line text-muted hover:text-[var(--fg)]'}`}>
            {filter === t.id && <m.span layoutId="proj-tab" className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-brand-600 to-aqua-500" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
            {t.label} <span className="ml-1 opacity-60">{t.n}</span>
          </button>
        ))}
      </div>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {shown.map((p, i) => (
            <m.li key={p._id || p.slug} initial={{ opacity: 0, y: 20, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.35, delay: Math.min(i, 6) * 0.04 }}>
              <button type="button" onClick={() => setOpen(p)} onPointerEnter={loadModal} onFocus={loadModal} data-cursor="View" aria-label={`Open case study: ${p.title}`}
                className="group flex h-full w-full flex-col overflow-hidden rounded-3xl border border-line bg-[var(--bg-soft)] text-left shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-glow">
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-ink-900">
                  {p.coverImage ? (
                    <Image src={p.coverImage} alt={p.title} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px" className="object-cover transition duration-700 group-hover:scale-105" />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-brand-600 via-aqua-500 to-flare-500" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-70" />
                  {p.featured && <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-300 backdrop-blur"><Star className="h-3 w-3 fill-current" /> Featured</span>}
                  <span className="absolute bottom-3 left-3 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">{categoryLabel(p.category)}</span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="flex items-start justify-between gap-3 font-display text-xl font-bold">
                    {p.title}
                    <ArrowUpRight className="h-5 w-5 shrink-0 text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-aqua-400" />
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{p.summary}</p>
                  <div className="mt-auto flex flex-wrap gap-1.5 pt-5">
                    {(p.techStack || []).slice(0, 4).map((t) => <span key={t} className="chip">{t}</span>)}
                    {(p.techStack || []).length > 4 && <span className="chip">+{p.techStack.length - 4}</span>}
                  </div>
                </div>
              </button>
            </m.li>
          ))}
        </AnimatePresence>
      </ul>
      {!shown.length && <p className="py-16 text-center text-muted">No projects in this category yet.</p>}
      {mounted && <ProjectModal project={open} onClose={() => setOpen(null)} />}
    </>
  );
}
