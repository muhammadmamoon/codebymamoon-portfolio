import { SignJWT, jwtVerify } from 'jose';

// Edge-safe (used by middleware.js): no Node-only imports here.
export const SESSION_COOKIE = 'cbm_admin';
const MAX_AGE = 60 * 60 * 12; // 12 hours

function secret() {
  const s = process.env.JWT_SECRET || '';
  if (s.length < 32) {
    if (process.env.NODE_ENV === 'production') throw new Error('JWT_SECRET must be set (32+ characters) in production.');
    return new TextEncoder().encode('dev-only-insecure-secret-change-me-0123456789');
  }
  return new TextEncoder().encode(s);
}

export async function signSession(user) {
  return new SignJWT({ uid: String(user.id), tv: user.tokenVersion || 0, email: user.email })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());
}

export async function verifySession(token) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ['HS256'] });
    return payload;
  } catch {
    return null;
  }
}

export function sessionCookie(token) {
  return {
    name: SESSION_COOKIE,
    value: token,
    httpOnly: true,
    sameSite: 'lax',
    secure: (process.env.COOKIE_SECURE ?? (process.env.NODE_ENV === 'production' ? 'true' : 'false')) === 'true',
    path: '/',
    maxAge: MAX_AGE,
  };
}
