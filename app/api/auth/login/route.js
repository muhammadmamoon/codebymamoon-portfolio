import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';
import { connectDB, prisma } from '@/lib/db';
import { ApiError, clientIp, errorResponse, rateLimit, readJson } from '@/lib/http';
import { signSession, sessionCookie } from '@/lib/auth';

// Equalises response time for unknown emails (no user enumeration by timing).
let dummyHash = null;
const dummy = async () => (dummyHash ||= await bcrypt.hash('timing-guard', 12));

export async function POST(req) {
  try {
    rateLimit(`login:${clientIp(req)}`, 10, 60_000);
    const body = await readJson(req);
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    if (!email || !password) throw new ApiError(400, 'Enter your email and password.');
    await connectDB();
    const user = await prisma.adminUser.findUnique({ where: { email } });
    const bad = new ApiError(401, 'Incorrect email or password.');
    if (!user) { await bcrypt.compare(password, await dummy()); throw bad; }
    if (user.lockedUntil && user.lockedUntil > new Date()) throw new ApiError(423, 'Too many failed attempts. Try again in 15 minutes.');
    if (!(await bcrypt.compare(password, user.passwordHash))) {
      const fails = user.failedLogins + 1;
      await prisma.adminUser.update({ where: { id: user.id }, data: fails >= 5 ? { failedLogins: 0, lockedUntil: new Date(Date.now() + 15 * 60_000) } : { failedLogins: fails } });
      throw bad;
    }
    await prisma.adminUser.update({ where: { id: user.id }, data: { failedLogins: 0, lockedUntil: null, lastLoginAt: new Date() } });
    const res = NextResponse.json({ ok: true, name: user.name });
    res.cookies.set(sessionCookie(await signSession(user)));
    return res;
  } catch (err) {
    return errorResponse(err);
  }
}
