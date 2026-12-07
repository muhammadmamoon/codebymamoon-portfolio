import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ExternalLink, GitBranch, CheckCircle2, ArrowUpRight } from 'lucide-react';
import { getProjectBySlug, getProjects } from '@/lib/data';
import { categoryLabel } from '@/lib/constants';
import { SITE_URL } from '@/lib/config';
import { abs } from '@/lib/seo';
import { Reveal } from '@/components/site/Reveal';

export const revalidate = 600;

export async function generateStaticParams() {
  return (await getProjects()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = await getProjectBySlug(slug);
  if (!p) return { title: 'Project not found' };
  const images = [{ url: p.coverImage ? abs(p.coverImage) : `${SITE_URL}/og`, alt: p.title }];
  return {
    title: p.title,
    description: p.summary,
    alternates: { canonical: `/projects/${p.slug}` },
    openGraph: { type: 'article', title: p.title, description: p.summary, url: `${SITE_URL}/projects/${p.slug}`, images },
    twitter: { card: 'summary_large_image', title: p.title, description: p.summary, images: images.map((i) => i.url) },
  };
}

export default async function ProjectPage({ params }) {
  const { slug } = await params;
  const p = await getProjectBySlug(slug);
  if (!p) notFound();
  const others = (await getProjects()).filter((x) => x.slug !== p.slug).slice(0, 3);
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: p.title,
    description: p.summary,
    url: `${SITE_URL}/projects/${p.slug}`,
    image: p.coverImage ? abs(p.coverImage) : undefined,
    creator: { '@id': `${SITE_URL}/#person` },
    keywords: (p.techStack || []).join(', '),
    dateCreated: p.year || undefined,
  };
  const crumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Projects', item: `${SITE_URL}/#projects` },
      { '@type': 'ListItem', position: 3, name: p.title, item: `${SITE_URL}/projects/${p.slug}` },
    ],
  };
  return (
    <article className="relative pb-24 pt-32 sm:pt-40">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([ld, crumbs]).replace(/</g, '\\u003c') }} />
      <div className="aurora pointer-events-none absolute inset-x-0 top-0 -z-10 h-[600px]" />
      <div className="container-x max-w-5xl">
        <Link href="/#projects" className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-[var(--fg)]"><ArrowLeft className="h-4 w-4" /> All projects</Link>
        <p className="mt-8 text-xs font-bold uppercase tracking-[0.18em] text-brand-400">{categoryLabel(p.category)}{p.year ? ` · ${p.year}` : ''}{p.client ? ` · ${p.client}` : ''}</p>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-6xl">{p.title}</h1>
        <p className="mt-5 max-w-3xl text-lg leading-relaxed text-muted">{p.summary}</p>
        <div className="mt-6 flex flex-wrap gap-2">{(p.techStack || []).map((t) => <span key={t} className="chip">{t}</span>)}</div>
        <div className="mt-8 flex flex-wrap gap-3">
          {p.liveUrl && <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">Live demo <ExternalLink className="h-4 w-4" /></a>}
          {p.repoUrl && <a href={p.repoUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost"><GitBranch className="h-4 w-4" /> Code / case study</a>}
          <Link href="/#contact" className="btn-ghost">Start a similar project <ArrowUpRight className="h-4 w-4" /></Link>
        </div>
        {p.coverImage && (
          <div className="relative mt-12 aspect-[16/9] overflow-hidden rounded-3xl border border-line shadow-glow">
            <Image src={p.coverImage} alt={p.title} fill priority sizes="(max-width: 1100px) 100vw, 1024px" className="object-cover" />
          </div>
        )}
        <div className="mt-14 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <Reveal className="space-y-8">
            {p.description && <div><h2 className="font-display text-2xl font-bold">Overview</h2><p className="mt-3 whitespace-pre-line leading-relaxed text-muted">{p.description}</p></div>}
            {p.challenge && <div><h2 className="font-display text-2xl font-bold">The challenge</h2><p className="mt-3 whitespace-pre-line leading-relaxed text-muted">{p.challenge}</p></div>}
            {p.solution && <div><h2 className="font-display text-2xl font-bold">The solution</h2><p className="mt-3 whitespace-pre-line leading-relaxed text-muted">{p.solution}</p></div>}
          </Reveal>
          {p.results?.length > 0 && (
            <Reveal delay={0.1}>
              <div className="glass rounded-3xl p-6 shadow-card lg:sticky lg:top-28">
                <h2 className="font-display text-xl font-bold">Results</h2>
                <ul className="mt-4 space-y-3">{p.results.map((r) => <li key={r} className="flex items-start gap-2.5 text-sm"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />{r}</li>)}</ul>
              </div>
            </Reveal>
          )}
        </div>
        {p.gallery?.length > 0 && (
          <div className="mt-14 grid gap-5 sm:grid-cols-2">
            {p.gallery.map((g, i) => (
              <div key={g} className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-line">
                <Image src={g} alt={`${p.title} screenshot ${i + 1}`} fill sizes="(max-width: 640px) 100vw, 500px" className="object-cover" />
              </div>
            ))}
          </div>
        )}
        {others.length > 0 && (
          <div className="mt-20 border-t border-line pt-12">
            <h2 className="font-display text-2xl font-bold">More projects</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-3">
              {others.map((o) => (
                <Link key={o.slug} href={`/projects/${o.slug}`} data-cursor="View" className="group overflow-hidden rounded-2xl border border-line bg-[var(--bg-soft)] transition hover:-translate-y-1 hover:shadow-glow">
                  <div className="relative aspect-[16/10] bg-ink-900">{o.coverImage && <Image src={o.coverImage} alt={o.title} fill sizes="320px" className="object-cover transition duration-700 group-hover:scale-105" />}</div>
                  <p className="p-4 font-semibold">{o.title}</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
