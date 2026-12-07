'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, m } from 'framer-motion';
import { X, ExternalLink, GitBranch, ChevronLeft, ChevronRight, CheckCircle2, ArrowUpRight } from 'lucide-react';
import { categoryLabel } from '@/lib/constants';

// Case-study modal: Esc / backdrop closes, focus is trapped and restored,
// smooth scrolling is paused while it is open.
export default function ProjectModal({ project, onClose }) {
  const panel = useRef(null);
  const [slide, setSlide] = useState(0);
  const images = project ? [project.coverImage, ...(project.gallery || [])].filter(Boolean) : [];

  useEffect(() => {
    if (!project) return undefined;
    setSlide(0);
    const prev = document.activeElement;
    window.__lenis?.stop();
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setSlide((s) => (images.length ? (s + 1) % images.length : 0));
      if (e.key === 'ArrowLeft') setSlide((s) => (images.length ? (s - 1 + images.length) % images.length : 0));
      if (e.key === 'Tab' && panel.current) {
        const f = panel.current.querySelectorAll('a[href], button:not([disabled])');
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener('keydown', onKey);
    setTimeout(() => panel.current?.querySelector('button')?.focus(), 50);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      window.__lenis?.start();
      prev?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project]);

  return (
    <AnimatePresence>
      {project && (
        <m.div className="fixed inset-0 z-[90] flex items-end justify-center p-0 sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button type="button" aria-label="Close case study" className="absolute inset-0 bg-ink-950/70 backdrop-blur-sm" onClick={onClose} tabIndex={-1} />
          <m.div ref={panel} role="dialog" aria-modal="true" aria-labelledby="pm-title" data-lenis-prevent
            className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-t-3xl border border-line bg-[var(--bg-soft)] shadow-2xl sm:rounded-3xl"
            initial={{ y: 60, opacity: 0, scale: 0.98 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 40, opacity: 0, scale: 0.98 }} transition={{ type: 'spring', damping: 28, stiffness: 260 }}>
            <button type="button" onClick={onClose} className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-black/50 text-white backdrop-blur hover:bg-black/70" aria-label="Close">
              <X className="h-5 w-5" />
            </button>
            {images.length > 0 && (
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-ink-900">
                <Image key={images[slide]} src={images[slide]} alt={`${project.title} screenshot ${slide + 1}`} fill sizes="(max-width: 900px) 100vw, 900px" className="object-cover" priority />
                {images.length > 1 && (
                  <>
                    <button type="button" onClick={() => setSlide((s) => (s - 1 + images.length) % images.length)} className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/50 text-white backdrop-blur" aria-label="Previous image"><ChevronLeft className="h-5 w-5" /></button>
                    <button type="button" onClick={() => setSlide((s) => (s + 1) % images.length)} className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/50 text-white backdrop-blur" aria-label="Next image"><ChevronRight className="h-5 w-5" /></button>
                    <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
                      {images.map((_, i) => <span key={i} className={`h-1.5 rounded-full transition-all ${i === slide ? 'w-6 bg-white' : 'w-1.5 bg-white/50'}`} />)}
                    </div>
                  </>
                )}
              </div>
            )}
            <div className="space-y-6 p-6 sm:p-10">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted">
                  <span className="text-brand-400">{categoryLabel(project.category)}</span>
                  {project.year && <span>· {project.year}</span>}
                  {project.client && <span>· {project.client}</span>}
                </div>
                <h3 id="pm-title" className="mt-2 font-display text-2xl font-bold sm:text-4xl">{project.title}</h3>
                <p className="mt-3 text-base leading-relaxed text-muted">{project.summary}</p>
              </div>
              {project.techStack?.length > 0 && <div className="flex flex-wrap gap-2">{project.techStack.map((t) => <span key={t} className="chip">{t}</span>)}</div>}
              {project.description && <p className="whitespace-pre-line leading-relaxed">{project.description}</p>}
              <div className="grid gap-4 sm:grid-cols-2">
                {project.challenge && <div className="rounded-2xl border border-line p-5"><h4 className="mb-2 text-sm font-bold uppercase tracking-widest text-flare-400">Challenge</h4><p className="whitespace-pre-line text-sm leading-relaxed text-muted">{project.challenge}</p></div>}
                {project.solution && <div className="rounded-2xl border border-line p-5"><h4 className="mb-2 text-sm font-bold uppercase tracking-widest text-aqua-400">Solution</h4><p className="whitespace-pre-line text-sm leading-relaxed text-muted">{project.solution}</p></div>}
              </div>
              {project.results?.length > 0 && (
                <ul className="grid gap-2 sm:grid-cols-2">
                  {project.results.map((r) => <li key={r} className="flex items-start gap-2 text-sm"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />{r}</li>)}
                </ul>
              )}
              <div className="flex flex-wrap gap-3 border-t border-line pt-6">
                {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">Live demo <ExternalLink className="h-4 w-4" /></a>}
                {project.repoUrl && <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost"><GitBranch className="h-4 w-4" /> Code / case study</a>}
                <Link href={`/projects/${project.slug}`} className="btn-ghost">Full case study page <ArrowUpRight className="h-4 w-4" /></Link>
              </div>
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
