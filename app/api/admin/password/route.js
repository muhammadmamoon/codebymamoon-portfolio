import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { adminRoute, ApiError, readJson } from '@/lib/http';
import { signSession, sessionCookie } from '@/lib/auth';

// Change password: signs out every other session (token version bump).
export const POST = adminRoute(async (req, { admin }) => {
  const b = await readJson(req);
  const user = await prisma.adminUser.findUnique({ where: { id: admin.id } });
  if (!(await bcrypt.compare(String(b.current || ''), user.passwordHash))) throw new ApiError(400, 'Current password is incorrect.', { current: 'Incorrect' });
  const next = String(b.next || '');
  if (next.length < 10 || !/[A-Za-z]/.test(next) || !/\d/.test(next)) throw new ApiError(400, 'Use at least 10 characters with letters and numbers.', { next: 'Too weak' });
  const updated = await prisma.adminUser.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(next, 12), tokenVersion: { increment: 1 } } });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(sessionCookie(await signSession(updated)));
  return res;
});
