'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import clsx from 'clsx';
import { LayoutDashboard, UserRound, FolderKanban, Layers, Inbox, Search, KeyRound, LogOut, ExternalLink, Menu, X, PenLine, CircleHelp } from 'lucide-react';
import { api, preload, useResource } from '@/lib/admin-client';

// Each nav item preloads the data its page needs on hover/focus, so tab switches render instantly.
export const NAV = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, data: '/api/admin/stats' },
  { href: '/admin/profile', label: 'Profile & Hero', icon: UserRound, data: '/api/admin/profile' },
  { href: '/admin/projects', label: 'Projects', icon: FolderKanban, data: '/api/admin/projects' },
  { href: '/admin/services', label: 'Services', icon: Layers, data: '/api/admin/services' },
  { href: '/admin/blog', label: 'Blog / Articles', icon: PenLine, data: '/api/admin/posts' },
  { href: '/admin/faqs', label: 'FAQs & Chat bot', icon: CircleHelp, data: '/api/admin/faqs' },
  { href: '/admin/messages', label: 'Inbox', icon: Inbox, data: '/api/admin/messages?status=all&page=1' },
  { href: '/admin/seo', label: 'SEO & Settings', icon: Search, data: '/api/admin/settings' },
  { href: '/admin/account', label: 'Account & Email', icon: KeyRound, data: '/api/admin/me' },
];

export default function AdminShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { data: stats } = useResource('/api/admin/stats');
  const { data: me } = useResource('/api/admin/me');

  useEffect(() => setOpen(false), [pathname]);
  // Warm every tab's data and route shortly after the panel opens.
  useEffect(() => {
    const t = setTimeout(() => NAV.forEach((n) => { preload(n.data); router.prefetch(n.href); }), 400);
    return () => clearTimeout(t);
  }, [router]);

  const logout = async () => {
    await api('/api/auth/logout', { method: 'POST' }).catch(() => {});
    window.location.href = '/admin/login';
  };

  const nav = (
    <nav className="flex flex-1 flex-col gap-1 p-3" aria-label="Admin">
      {NAV.map((n) => {
        const active = n.href === '/admin' ? pathname === '/admin' : pathname.startsWith(n.href);
        return (
          <Link key={n.href} href={n.href} prefetch onMouseEnter={() => preload(n.data)} onFocus={() => preload(n.data)}
            className={clsx('flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition', active ? 'bg-gradient-to-r from-brand-600/30 to-transparent text-white ring-1 ring-inset ring-brand-500/30' : 'text-slate-400 hover:bg-white/5 hover:text-white')}>
            <n.icon className={clsx('h-4 w-4', active && 'text-brand-300')} />
            <span className="flex-1">{n.label}</span>
            {n.href === '/admin/messages' && stats?.unread > 0 && <span className="rounded-full bg-flare-500 px-2 py-0.5 text-[11px] font-bold text-white">{stats.unread}</span>}
          </Link>
        );
      })}
      <div className="mt-auto space-y-1 border-t border-white/[0.07] pt-3">
        <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-400 hover:bg-white/5 hover:text-white"><ExternalLink className="h-4 w-4" /> View website</a>
        <button type="button" onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-400 hover:bg-white/5 hover:text-white"><LogOut className="h-4 w-4" /> Sign out</button>
      </div>
    </nav>
  );

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-white/[0.07] bg-ink-950 lg:flex">
        <Brand email={me?.admin?.email} />
        {nav}
      </aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button type="button" className="absolute inset-0 bg-black/60" aria-label="Close menu" onClick={() => setOpen(false)} />
          <aside className="relative flex h-full w-72 flex-col border-r border-white/[0.07] bg-ink-950"><Brand email={me?.admin?.email} />{nav}</aside>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-white/[0.07] bg-ink-950/80 px-4 py-3 backdrop-blur lg:hidden">
          <button type="button" onClick={() => setOpen((o) => !o)} className="rounded-lg p-2 text-slate-300 hover:bg-white/10" aria-label="Menu">{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
          <span className="font-display font-bold text-white">CodeByMamoon Admin</span>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}

function Brand({ email }) {
  return (
    <div className="flex items-center gap-3 border-b border-white/[0.07] px-5 py-5">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 via-aqua-500 to-flare-500 text-xs font-black text-white">{'</>'}</span>
      <div className="min-w-0">
        <p className="font-display text-sm font-bold text-white">CodeByMamoon</p>
        <p className="truncate text-xs text-slate-500">{email || 'Admin panel'}</p>
      </div>
    </div>
  );
}
