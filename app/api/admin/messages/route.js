import { prisma, toPlain } from '@/lib/db';
import { adminRoute, json } from '@/lib/http';

// ?status=all|unread|read|replied&q=&page=1
export const GET = adminRoute(async (req) => {
  const sp = req.nextUrl.searchParams;
  const status = sp.get('status') || 'all';
  const q = (sp.get('q') || '').trim().slice(0, 80);
  const page = Math.max(1, Number(sp.get('page')) || 1);
  const limit = 20;
  const where = {};
  if (['unread', 'read', 'replied'].includes(status)) where.status = status;
  // MySQL's default utf8mb4 collation is case-insensitive, so `contains` matches any case.
  if (q) where.OR = ['name', 'email', 'phone', 'details', 'service'].map((f) => ({ [f]: { contains: q } }));
  const [items, total, unread] = await Promise.all([
    prisma.message.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit, omit: { userAgent: true } }),
    prisma.message.count({ where }),
    prisma.message.count({ where: { status: 'unread' } }),
  ]);
  return json({ items: toPlain(items), total, unread, page, pages: Math.max(1, Math.ceil(total / limit)) });
});
