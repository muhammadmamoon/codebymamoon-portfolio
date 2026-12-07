import { prisma, parseId } from '@/lib/db';
import { adminRoute, ApiError, json, readJson } from '@/lib/http';

// { ids: [...], action: 'read' | 'unread' | 'replied' | 'delete' }
export const POST = adminRoute(async (req) => {
  const { ids, action } = await readJson(req);
  const nums = Array.isArray(ids) ? ids.map(parseId) : [];
  if (!nums.length || nums.length > 200 || nums.some((n) => !n)) throw new ApiError(400, 'Select at least one message.');
  if (action === 'delete') {
    const r = await prisma.message.deleteMany({ where: { id: { in: nums } } });
    return json({ ok: true, count: r.count });
  }
  if (!['read', 'unread', 'replied'].includes(action)) throw new ApiError(400, 'Invalid action.');
  const r = await prisma.message.updateMany({ where: { id: { in: nums } }, data: { status: action } });
  return json({ ok: true, count: r.count });
});
