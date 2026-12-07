import { prisma, toPlain } from '@/lib/db';
import { adminRoute, json, readJson } from '@/lib/http';
import { invalidate } from '@/lib/data';
import { postPayload } from '@/lib/payloads';

const LIST = { id: true, title: true, slug: true, excerpt: true, coverImage: true, tags: true, published: true, publishedAt: true, readingMinutes: true, createdAt: true, updatedAt: true };

// List (without article bodies) and create.
export const GET = adminRoute(async () => json({ items: toPlain(await prisma.post.findMany({ select: LIST, orderBy: [{ updatedAt: 'desc' }] })) }));

export const POST = adminRoute(async (req) => {
  const row = await prisma.post.create({ data: postPayload(await readJson(req), null) });
  invalidate('posts');
  return json({ item: toPlain(row) }, 201);
});
