import { prisma, parseId } from '@/lib/db';
import { adminRoute, ApiError, json, readJson } from '@/lib/http';

const find = async (raw) => {
  const id = parseId(raw);
  const m = id && (await prisma.message.findUnique({ where: { id }, select: { id: true } }));
  if (!m) throw new ApiError(404, 'Message not found.');
  return m;
};

// { status: 'read' | 'unread' | 'replied' }
export const PATCH = adminRoute(async (req, { params }) => {
  const m = await find(params.id);
  const { status } = await readJson(req);
  if (!['unread', 'read', 'replied'].includes(status)) throw new ApiError(400, 'Invalid status.');
  await prisma.message.update({ where: { id: m.id }, data: { status } });
  return json({ ok: true, status });
});

export const DELETE = adminRoute(async (req, { params }) => {
  const m = await find(params.id);
  await prisma.message.delete({ where: { id: m.id } });
  return json({ ok: true });
});
