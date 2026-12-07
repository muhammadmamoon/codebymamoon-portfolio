import { SITE_URL } from '@/lib/config';
import { getPosts, getProjects } from '@/lib/data';

export default async function sitemap() {
  const [projects, posts] = await Promise.all([getProjects(), getPosts()]);
  const newest = (list, f) => list.reduce((d, x) => (x[f] && new Date(x[f]) > d ? new Date(x[f]) : d), new Date('2026-01-01'));
  const site = new Date(Math.max(newest(projects, 'updatedAt'), newest(posts, 'updatedAt')));
  const img = (u) => (u ? { images: [u.startsWith('http') ? u : `${SITE_URL}${u}`] } : {});
  return [
    { url: SITE_URL, lastModified: site, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/blog`, lastModified: newest(posts, 'updatedAt'), changeFrequency: 'weekly', priority: 0.8 },
    ...posts.map((p) => ({ url: `${SITE_URL}/blog/${p.slug}`, lastModified: new Date(p.updatedAt || p.publishedAt), changeFrequency: 'monthly', priority: 0.7, ...img(p.coverImage) })),
    ...projects.map((p) => ({ url: `${SITE_URL}/projects/${p.slug}`, lastModified: p.updatedAt ? new Date(p.updatedAt) : site, changeFrequency: 'monthly', priority: p.featured ? 0.8 : 0.7, ...img(p.coverImage) })),
  ];
}
