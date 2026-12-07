import { NextResponse } from 'next/server';
import { SESSION_COOKIE, verifySession } from './auth.js';
import { connectDB, prisma } from './db.js';

export class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export const json = (data, status = 200, headers) => NextResponse.json(data, { status, headers });

export async function readJson(req) {
  try { return await req.json(); } catch { throw new ApiError(400, 'Invalid request body.'); }
}

export function errorResponse(err) {
  if (err instanceof ApiError) return json({ error: err.message, details: err.details }, err.status);
  // Prisma: unique constraint
  if (err?.code === 'P2002') {
    const target = err.meta?.target;
    const field = (Array.isArray(target) ? target[0] : String(target || err.meta?.driverAdapterError?.cause?.constraint?.fields?.[0] || 'value')).replace(/^\w+_(\w+)_key$/, '$1');
    return json({ error: `That ${field} is already in use.`, details: { [field]: 'Already in use' } }, 409);
  }
  if (err?.code === 'P2025') return json({ error: 'Not found.' }, 404);
  if (err?.code === 'P1001' || err?.code === 'P1000' || /ECONNREFUSED|ER_ACCESS_DENIED|connect ETIMEDOUT/i.test(err?.message || '')) {
    console.error('[db]', err.message);
    return json({ error: 'Database connection failed. Check DATABASE_URL.' }, 503);
  }
  console.error('[api]', err);
  return json({ error: 'Something went wrong. Please try again.' }, 500);
}

export async function currentAdmin(req) {
  const s = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
  if (!s) return null;
  await connectDB();
  const user = await prisma.adminUser.findUnique({ where: { id: Number(s.uid) || 0 }, select: { id: true, email: true, name: true, tokenVersion: true } });
  if (!user || user.tokenVersion !== s.tv) return null;
  return user;
}

// Wrap admin API handlers: verifies the session against the database and maps errors.
export function adminRoute(handler) {
  return async (req, ctx) => {
    try {
      const admin = await currentAdmin(req);
      if (!admin) throw new ApiError(401, 'Your session has expired. Please sign in again.');
      const params = ctx?.params ? await ctx.params : {};
      return await handler(req, { admin, params });
    } catch (err) {
      return errorResponse(err);
    }
  };
}

// Small in-memory sliding-window limiter (per server instance).
const buckets = globalThis.__cbmRate || (globalThis.__cbmRate = new Map());
export function rateLimit(key, limit, windowMs) {
  const now = Date.now();
  const hits = (buckets.get(key) || []).filter((t) => now - t < windowMs);
  hits.push(now);
  buckets.set(key, hits);
  if (buckets.size > 5000) for (const [k, v] of buckets) if (!v.some((t) => now - t < windowMs)) buckets.delete(k);
  if (hits.length > limit) throw new ApiError(429, 'Too many requests. Please wait a minute and try again.');
}

export function clientIp(req) {
  return (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || req.headers.get('x-real-ip') || 'local';
}
