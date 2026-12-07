import { PenLine } from 'lucide-react';
import { getPosts, getProfile } from '@/lib/data';
import { SITE_URL } from '@/lib/config';
import BlogGrid from '@/components/site/BlogGrid';
import CalendlyButton from '@/components/site/CalendlyButton';

export const revalidate = 600;

export const metadata = {
  title: 'Blog — Automation, SAP Business One & Web Development',
  description: 'Practical articles on n8n automation, AI agents, SAP Business One (HANA & SQL), Crystal Reports, ERP integrations and Next.js development.',
  alternates: { canonical: '/blog', types: { 'application/rss+xml': `${SITE_URL}/blog/rss.xml` } },
  openGraph: { type: 'website', url: `${SITE_URL}/blog`, title: 'Blog · CodeByMamoon', description: 'Practical articles on automation, SAP Business One and modern web development.', images: [`${SITE_URL}/og`] },
};

export default async function BlogPage() {
  const [posts, profile] = await Promise.all([getPosts(), getProfile()]);
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'CodeByMamoon Blog',
    url: `${SITE_URL}/blog`,
    author: { '@id': `${SITE_URL}/#person` },
    blogPost: posts.slice(0, 20).map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: `${SITE_URL}/blog/${p.slug}`, datePublished: p.publishedAt })),
  };
  return (
    <section className="relative pb-24 pt-32 sm:pt-40">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <div className="aurora pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px]" />
      <div className="container-x">
        <div className="max-w-3xl">
          <p className="eyebrow animate-fade-up"><PenLine className="h-3.5 w-3.5" /> Blog & articles</p>
          <h1 className="section-title mt-5">Notes on automation, ERP & <span className="gradient-text">building fast software.</span></h1>
          <p className="mt-5 text-lg text-muted">Practical guides from real projects — n8n and AI agents, SAP Business One, Crystal Reports, integrations and Next.js.</p>
        </div>
        <div className="mt-12">
          {posts.length ? <BlogGrid posts={posts} /> : (
            <div className="glass rounded-3xl p-12 text-center">
              <p className="font-display text-xl font-bold">New articles are on the way.</p>
              <p className="mt-2 text-muted">Meanwhile, ask {profile.name} anything about your project.</p>
              <CalendlyButton className="btn-primary mt-6">Book a Call</CalendlyButton>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
