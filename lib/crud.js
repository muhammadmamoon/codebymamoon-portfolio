import { adminRoute, ApiError, json, readJson } from './http.js';
import { prisma, toPlain, parseId } from './db.js';
import { invalidate } from './data.js';

// Builds list/create, item get/update/patch/delete and reorder handlers for an
// ordered Prisma model (projects, services, faqs, …).
export function crud(model, { toPayload, tag, label, patchable = [], orderBy = [{ order: 'asc' }, { id: 'desc' }], listSelect }) {
  const db = () => prisma[model];
  const notFound = () => new ApiError(404, `${label} not found.`);
  const find = async (rawId) => {
    const id = parseId(rawId);
    if (!id) throw notFound();
    const row = await db().findUnique({ where: { id } });
    if (!row) throw notFound();
    return row;
  };
  return {
    find,
    list: adminRoute(async () => json({ items: toPlain(await db().findMany({ orderBy, ...(listSelect ? { select: listSelect } : {}) })) })),
    create: adminRoute(async (req) => {
      const data = toPayload(await readJson(req), null);
      const last = await db().findFirst({ orderBy: { order: 'desc' }, select: { order: true } });
      const row = await db().create({ data: { ...data, order: (last?.order || 0) + 1 } });
      invalidate(tag);
      return json({ item: toPlain(row) }, 201);
    }),
    get: adminRoute(async (req, { params }) => json({ item: toPlain(await find(params.id)) })),
    update: adminRoute(async (req, { params }) => {
      const current = await find(params.id);
      const row = await db().update({ where: { id: current.id }, data: toPayload(await readJson(req), current) });
      invalidate(tag);
      return json({ item: toPlain(row) });
    }),
    // Quick toggles (featured / published / isActive) without sending the whole record.
    patch: adminRoute(async (req, { params }) => {
      const current = await find(params.id);
      const b = await readJson(req);
      const data = {};
      for (const k of patchable) if (k in b) data[k] = Boolean(b[k]);
      const row = await db().update({ where: { id: current.id }, data });
      invalidate(tag);
      return json({ item: toPlain(row) });
    }),
    remove: adminRoute(async (req, { params }) => {
      const current = await find(params.id);
      await db().delete({ where: { id: current.id } });
      invalidate(tag);
      return json({ ok: true });
    }),
    // { ids: [...] } in the new order — one transaction.
    reorder: adminRoute(async (req) => {
      const { ids } = await readJson(req);
      const nums = Array.isArray(ids) ? ids.map(parseId) : [];
      if (!nums.length || nums.some((n) => !n)) throw new ApiError(400, 'Invalid order.');
      await prisma.$transaction(nums.map((id, i) => db().updateMany({ where: { id }, data: { order: i + 1 } })));
      invalidate(tag);
      return json({ ok: true });
    }),
  };
}
