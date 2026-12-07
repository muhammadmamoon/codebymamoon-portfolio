import { prisma, toPlain } from '@/lib/db';
import { adminRoute, json } from '@/lib/http';

export const GET = adminRoute(async () => {
  const since = new Date(Date.now() - 30 * 86400000);
  const [projects, featured, services, unread, total, last30, posts, drafts, faqs, recent] = await Promise.all([
    prisma.project.count(),
    prisma.project.count({ where: { featured: true } }),
    prisma.service.count(),
    prisma.message.count({ where: { status: 'unread' } }),
    prisma.message.count(),
    prisma.message.count({ where: { createdAt: { gte: since } } }),
    prisma.post.count({ where: { published: true } }),
    prisma.post.count({ where: { published: false } }),
    prisma.faq.count({ where: { isActive: true } }),
    prisma.message.findMany({ orderBy: { createdAt: 'desc' }, take: 5, select: { id: true, name: true, email: true, service: true, budget: true, status: true, createdAt: true } }),
  ]);
  return json({ projects, featured, services, unread, messages: total, last30, posts, drafts, faqs, recent: toPlain(recent) });
});
