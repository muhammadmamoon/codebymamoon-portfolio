import { NextResponse } from 'next/server';
import { SESSION_COOKIE, verifySession } from './lib/auth.js';

// Protects every /admin page and /api/admin endpoint. The login page and
// login API stay public. Full user checks (token version) happen in the API layer.
export async function middleware(req) {
  const { pathname } = req.nextUrl;
  if (pathname === '/admin/login') {
    const s = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
    return s ? NextResponse.redirect(new URL('/admin', req.url)) : NextResponse.next();
  }
  const session = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
  if (session) return NextResponse.next();
  if (pathname.startsWith('/api/')) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
  const url = new URL('/admin/login', req.url);
  if (pathname !== '/admin') url.searchParams.set('next', pathname);
  return NextResponse.redirect(url);
}

export const config = { matcher: ['/admin/:path*', '/api/admin/:path*'] };
