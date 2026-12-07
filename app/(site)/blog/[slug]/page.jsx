import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Clock, CalendarDays, MessageCircle } from 'lucide-react';
import { getPostBySlug, getPosts, getProfile } from '@/lib/data';
import { renderArticle } from '@/lib/markdown';
import { SITE_URL } from '@/lib/config';
import { abs } from '@/lib/seo';
import { whatsappLink } from '@/lib/site-config';
import BlogCard, { fmtDate } from '@/components/site/BlogCard';
import ShareButtons from '@/components/site/ShareButtons';
import CalendlyButton from '@/components/site/CalendlyButton';

export const revalidate = 600;

export async function generateStaticParams() {
  return (await getPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = await getPostBySlug(slug);
  if (!p) return { title: 'Article not found', robots: { index: false } };
  const title = p.metaTitle || p.title;
  const description = p.metaDescription || p.excerpt;
  const image = p.coverImage ? abs(p.coverImage) : `${SITE_URL}/og`;
  return {
    title,
    description,
    keywords: p.tags,
    alternates: { canonical: `/blog/${p.slug}` },
    openGraph: { type: 'article', url: `${SITE_URL}/blog/${p.slug}`, title, description, publishedTime: p.publishedAt, modifiedTime: p.updatedAt, tags: p.tags, authors: [SITE_URL], images: [{ url: image, alt: p.title }] },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

export default async function ArticlePage({ params }) {
  const { slug } = await params;
  const p = await getPostBySlug(slug);
  if (!p) notFound();
  const [all, profile] = await Promise.all([getPosts(), getProfile()]);
  const { html, toc } = renderArticle(p.content);
  const related = all.filter((x) => x.slug !== p.slug)
    .map((x) => ({ x, score: (x.tags || []).filter((t) => (p.tags || []).includes(t)).length }))
    .sort((a, b) => b.score - a.score).slice(0, 3).map((r) => r.x);
  const url = `${SITE_URL}/blog/${p.slug}`;
  const ld = [{
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: p.title,
    description: p.metaDescription || p.excerpt,
    image: p.coverImage ? abs(p.coverImage) : `${SITE_URL}/og`,
    datePublished: p.publishedAt,
    dateModified: p.updatedAt,
    author: { '@type': 'Person', '@id': `${SITE_URL}/#person`, name: profile.name, url: SITE_URL },
    publisher: { '@id': `${SITE_URL}/#business` },
    mainEntityOfPage: url,
    keywords: (p.tags || []).join(', '),
    wordCount: String(p.content).split(/\s+/).length,
  }, {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
      { '@type': 'ListItem', position: 3, name: p.title, item: url },
    ],
  }];

  return (
    <article className="relative pb-24 pt-32 sm:pt-40">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <div className="aurora pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px]" />
      <div className="container-x max-w-5xl">
        <Link href="/blog" className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-[var(--fg)]"><ArrowLeft className="h-4 w-4" /> All articles</Link>
        <header className="mt-8 max-w-3xl">
          {p.tags?.length > 0 && <div className="flex flex-wrap gap-2">{p.tags.map((t) => <span key={t} className="chip">{t}</span>)}</div>}
          <h1 className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight sm:text-5xl">{p.title}</h1>
          {p.excerpt && <p className="mt-4 text-lg leading-relaxed text-muted">{p.excerpt}</p>}
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
            <span className="flex items-center gap-2">
              <span className="relative grid h-8 w-8 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-brand-500 to-aqua-500 text-xs font-bold text-white">
                {profile.avatarUrl ? <Image src={profile.avatarUrl} alt="" fill sizes="32px" className="object-cover" /> : (profile.name || 'M')[0]}
              </span>
              <span className="font-semibold text-[var(--fg)]">{profile.name}</span>
            </span>
            <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-4 w-4" /><time dateTime={p.publishedAt}>{fmtDate(p.publishedAt)}</time></span>
            <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" />{p.readingMinutes} min read</span>
          </div>
        </header>
        {p.coverImage && (
          <div className="relative mt-10 aspect-[16/9] overflow-hidden rounded-3xl border border-line shadow-glow">
            <Image src={p.coverImage} alt={p.title} fill priority fetchPriority="high" sizes="(max-width: 1100px) 100vw, 1024px" className="object-cover" />
          </div>
        )}
        <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_240px]">
          <div className="min-w-0">
            <div className="prose-article" dangerouslySetInnerHTML={{ __html: html }} />
            <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
              <ShareButtons url={url} title={p.title} />
              <span className="text-xs text-muted">Updated {fmtDate(p.updatedAt)}</span>
            </div>
            <div className="relative mt-10 overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-500 to-aqua-500 p-8 text-white shadow-glow">
              <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/20 blur-3xl" />
              <p className="font-display text-2xl font-bold">Want this built for your business?</p>
              <p className="mt-2 max-w-lg text-white/85">Tell me about your process — I will reply with a practical plan, timeline and quote.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <CalendlyButton className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-brand-700 hover:bg-white/90">Book a Call</CalendlyButton>
                <a href={whatsappLink(`Hi Mamoon, I read your article "${p.title}" and would like to discuss a project.`)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/40 px-5 py-2.5 text-sm font-bold text-white hover:bg-white/10"><MessageCircle className="h-4 w-4" /> WhatsApp</a>
              </div>
            </div>
          </div>
          {toc.length > 1 && (
            <aside className="hidden lg:block">
              <nav className="sticky top-28" aria-label="On this page">
                <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-muted">On this page</p>
                <ul className="space-y-2 border-l border-line text-sm">
                  {toc.map((t) => (
                    <li key={t.id}><a href={`#${t.id}`} className={`-ml-px block border-l border-transparent text-muted transition hover:border-brand-400 hover:text-[var(--fg)] ${t.level === 3 ? 'pl-7' : 'pl-4'}`}>{t.text}</a></li>
                  ))}
                </ul>
              </nav>
            </aside>
          )}
        </div>
        {related.length > 0 && (
          <div className="mt-20 border-t border-line pt-12">
            <h2 className="font-display text-2xl font-bold">Keep reading</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{related.map((r) => <BlogCard key={r.slug} post={r} />)}</div>
          </div>
        )}
      </div>
    </article>
  );
}
