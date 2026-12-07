import { ApiError } from './http.js';
import { PROJECT_CATEGORIES, SERVICE_ICONS } from './constants.js';
import { str, list, url, bool, slugFrom, required } from './validate.js';

export function projectPayload(b) {
  const title = required(str(b.title, 140), 'title', 'Title');
  const category = PROJECT_CATEGORIES.some((c) => c.id === b.category) ? b.category : null;
  if (!category) throw new ApiError(400, 'Choose a category.', { category: 'Required' });
  return {
    title,
    slug: slugFrom(b.slug, title),
    category,
    summary: str(b.summary, 400),
    description: str(b.description, 10000),
    challenge: str(b.challenge, 4000),
    solution: str(b.solution, 4000),
    results: list(b.results, 12, 200),
    client: str(b.client, 100),
    year: str(b.year, 10),
    coverImage: url(b.coverImage, 'coverImage'),
    gallery: (Array.isArray(b.gallery) ? b.gallery : []).slice(0, 12).map((g, i) => url(g, `gallery[${i}]`)).filter(Boolean),
    techStack: list(b.techStack, 20, 40),
    liveUrl: url(b.liveUrl, 'liveUrl'),
    repoUrl: url(b.repoUrl, 'repoUrl'),
    featured: bool(b.featured),
    published: b.published === undefined ? true : bool(b.published),
  };
}

export function servicePayload(b) {
  const title = required(str(b.title, 120), 'title', 'Title');
  return {
    title,
    slug: slugFrom(b.slug, title),
    icon: SERVICE_ICONS.includes(b.icon) ? b.icon : 'Sparkles',
    summary: str(b.summary, 400),
    features: list(b.features, 15, 160),
    pricing: str(b.pricing, 80),
    engagement: str(b.engagement, 160),
    accent: ['violet', 'aqua', 'flare', 'amber', 'emerald'].includes(b.accent) ? b.accent : 'violet',
    published: b.published === undefined ? true : bool(b.published),
  };
}

export const readingMinutes = (md) => Math.max(1, Math.round(String(md || '').replace(/[#*_`>\[\]()!|-]/g, ' ').split(/\s+/).filter(Boolean).length / 220));

// Blog post. `current` is the stored row when updating (keeps the original publish date).
export function postPayload(b, current) {
  const title = required(str(b.title, 200), 'title', 'Title');
  const content = String(b.content ?? '').slice(0, 200000);
  if (content.trim().length < 20) throw new ApiError(400, 'Write some content first (at least 20 characters).', { content: 'Too short' });
  const published = bool(b.published);
  return {
    title,
    slug: slugFrom(b.slug, title),
    excerpt: str(b.excerpt, 500),
    content,
    coverImage: url(b.coverImage, 'coverImage'),
    tags: list(b.tags, 12, 40),
    published,
    publishedAt: published ? (current?.publishedAt || new Date()) : (current?.publishedAt || null),
    readingMinutes: readingMinutes(content),
    metaTitle: str(b.metaTitle, 160),
    metaDescription: str(b.metaDescription, 320),
  };
}

export function faqPayload(b) {
  return {
    question: required(str(b.question, 255), 'question', 'Question'),
    answer: required(str(b.answer, 4000), 'answer', 'Answer'),
    keywords: list(b.keywords, 30, 40).map((k) => k.toLowerCase()),
    isActive: b.isActive === undefined ? true : bool(b.isActive),
  };
}
