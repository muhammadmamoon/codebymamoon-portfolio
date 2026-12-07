import { prisma, toPlain, parseId } from '@/lib/db';
import { adminRoute, ApiError, json, readJson } from '@/lib/http';
import { invalidate } from '@/lib/data';
import { postPayload } from '@/lib/payloads';

async function find(rawId) {
  const id = parseId(rawId);
  const row = id && (await prisma.post.findUnique({ where: { id } }));
  if (!row) throw new ApiError(404, 'Article not found.');
  return row;
}

export const GET = adminRoute(async (req, { params }) => json({ item: toPlain(await find(params.id)) }));

export const PUT = adminRoute(async (req, { params }) => {
  const current = await find(params.id);
  const row = await prisma.post.update({ where: { id: current.id }, data: postPayload(await readJson(req), current) });
  invalidate('posts');
  return json({ item: toPlain(row) });
});

// { published: true | false } — publish / move back to draft.
export const PATCH = adminRoute(async (req, { params }) => {
  const current = await find(params.id);
  const published = Boolean((await readJson(req)).published);
  const row = await prisma.post.update({
    where: { id: current.id },
    data: { published, publishedAt: published ? current.publishedAt || new Date() : current.publishedAt },
    select: { id: true, published: true, publishedAt: true },
  });
  invalidate('posts');
  return json({ item: toPlain(row) });
});

export const DELETE = adminRoute(async (req, { params }) => {
  const current = await find(params.id);
  await prisma.post.delete({ where: { id: current.id } });
  invalidate('posts');
  return json({ ok: true });
});
