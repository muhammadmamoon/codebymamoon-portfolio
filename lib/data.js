import { unstable_cache, revalidateTag, revalidatePath } from 'next/cache';
import { connectDB, prisma, toPlain } from './db.js';
import { DEFAULT_PROFILE, DEFAULT_SERVICES, DEFAULT_SETTINGS, DEFAULT_PROJECTS, DEFAULT_FAQS } from './seed.js';

// Public data is cached (Next data cache, tagged) so pages render without touching
// MySQL. Admin saves call invalidate(...) and the site updates on the next request.
const opts = (tag) => ({ tags: [tag], revalidate: 3600 });

const cachedProfile = unstable_cache(async () => { await connectDB(); return toPlain(await prisma.profile.findUnique({ where: { key: 'main' } })); }, ['profile-sql-v1'], opts('profile'));
const cachedSettings = unstable_cache(async () => { await connectDB(); return toPlain(await prisma.settings.findUnique({ where: { key: 'site' } })); }, ['settings-sql-v1'], opts('settings'));
const cachedServices = unstable_cache(async () => { await connectDB(); return toPlain(await prisma.service.findMany({ where: { published: true }, orderBy: [{ order: 'asc' }, { id: 'asc' }] })); }, ['services-sql-v1'], opts('services'));
const cachedProjects = unstable_cache(async () => { await connectDB(); return toPlain(await prisma.project.findMany({ where: { published: true }, orderBy: [{ order: 'asc' }, { id: 'desc' }] })); }, ['projects-sql-v1'], opts('projects'));
const cachedFaqs = unstable_cache(async () => { await connectDB(); return toPlain(await prisma.faq.findMany({ where: { isActive: true }, orderBy: [{ order: 'asc' }, { id: 'asc' }], select: { id: true, question: true, answer: true, keywords: true } })); }, ['faqs-sql-v1'], opts('faqs'));
// Blog list without the article bodies (small and fast).
const cachedPosts = unstable_cache(async () => {
  await connectDB();
  return toPlain(await prisma.post.findMany({
    where: { published: true },
    orderBy: [{ publishedAt: 'desc' }, { id: 'desc' }],
    select: { id: true, title: true, slug: true, excerpt: true, coverImage: true, tags: true, publishedAt: true, updatedAt: true, readingMinutes: true },
  }));
}, ['posts-sql-v1'], opts('posts'));
const cachedPost = unstable_cache(async (slug) => {
  await connectDB();
  return toPlain(await prisma.post.findFirst({ where: { slug, published: true } }));
}, ['post-sql-v1'], opts('posts'));

// If the database is unreachable, fall back to the built-in defaults (not cached),
// so the public site never shows an error page.
async function safe(fn, fallback, label) {
  try {
    return (await fn()) || fallback;
  } catch (err) {
    console.error(`[data] ${label}: ${err.message}`);
    return fallback;
  }
}

export const getProfile = () => safe(cachedProfile, DEFAULT_PROFILE, 'profile');
export const getSettings = () => safe(cachedSettings, DEFAULT_SETTINGS, 'settings');
export const getServices = () => safe(cachedServices, DEFAULT_SERVICES, 'services');
export const getProjects = () => safe(cachedProjects, DEFAULT_PROJECTS, 'projects');
export const getFaqs = () => safe(cachedFaqs, DEFAULT_FAQS, 'faqs');
export const getPosts = () => safe(cachedPosts, [], 'posts');
export const getPostBySlug = (slug) => safe(() => cachedPost(slug), null, 'post');

export async function getProjectBySlug(slug) {
  const all = await getProjects();
  return all.find((p) => p.slug === slug) || null;
}

export function invalidate(...tags) {
  for (const t of tags) revalidateTag(t);
  revalidatePath('/', 'layout');
}
