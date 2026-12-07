'use client';

import Link from 'next/link';
import { FolderKanban, Layers, Inbox, Star, Plus, UserRound, Search, ArrowRight, Mail, PenLine } from 'lucide-react';
import { useResource } from '@/lib/admin-client';
import { Badge, Card, PageHeader, Skeleton } from '@/components/admin/ui';

const ago = (d) => {
  const s = (Date.now() - new Date(d)) / 1000;
  if (s < 3600) return `${Math.max(1, Math.round(s / 60))}m ago`;
  if (s < 86400) return `${Math.round(s / 3600)}h ago`;
  return `${Math.round(s / 86400)}d ago`;
};

export default function Dashboard() {
  const { data } = useResource('/api/admin/stats');
  const tiles = [
    { label: 'Total projects', value: data?.projects, sub: data ? `${data.featured} featured` : '', icon: FolderKanban, href: '/admin/projects', tone: 'from-brand-500 to-brand-700' },
    { label: 'Total services', value: data?.services, sub: 'shown on the site', icon: Layers, href: '/admin/services', tone: 'from-aqua-400 to-brand-600' },
    { label: 'Published articles', value: data?.posts, sub: data ? `${data.drafts} draft${data.drafts === 1 ? '' : 's'} · ${data.faqs} active FAQs` : '', icon: PenLine, href: '/admin/blog', tone: 'from-amber-400 to-flare-500' },
    { label: 'Unread messages', value: data?.unread, sub: data ? `${data.messages} total · ${data.last30} in 30 days` : '', icon: Inbox, href: '/admin/messages', tone: 'from-flare-400 to-brand-600' },
  ];
  const shortcuts = [
    { label: 'Write an article', href: '/admin/blog/new', icon: PenLine },
    { label: 'Add a project', href: '/admin/projects?new=1', icon: Plus },
    { label: 'Update profile photo & hero', href: '/admin/profile', icon: UserRound },
    { label: 'Add a service', href: '/admin/services?new=1', icon: Star },
    { label: 'Edit SEO settings', href: '/admin/seo', icon: Search },
  ];
  return (
    <>
      <PageHeader title="Dashboard" description="Everything on codebymamoon.com at a glance." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map((t) => (
          <Link key={t.label} href={t.href} className="group">
            <Card className="relative overflow-hidden p-5 transition group-hover:border-brand-500/40">
              <div className={`absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br ${t.tone} opacity-20 blur-xl`} />
              <div className={`grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br ${t.tone} text-white`}><t.icon className="h-5 w-5" /></div>
              <p className="mt-4 text-sm text-slate-400">{t.label}</p>
              {data ? <p className="font-display text-4xl font-bold text-white">{t.value}</p> : <Skeleton className="mt-2 h-9 w-16" />}
              <p className="mt-1 text-xs text-slate-500">{t.sub}</p>
            </Card>
          </Link>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-white">Latest inquiries</h2>
            <Link href="/admin/messages" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-300 hover:text-brand-200">Open inbox <ArrowRight className="h-4 w-4" /></Link>
          </div>
          {!data ? [0, 1, 2].map((i) => <Skeleton key={i} className="mb-2 h-14" />) : data.recent.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">No messages yet. Inquiries from the contact form will appear here.</p>
          ) : (
            <ul className="divide-y divide-white/[0.06]">
              {data.recent.map((m) => (
                <li key={m._id}>
                  <Link href={`/admin/messages?open=${m._id}`} className="flex items-center gap-3 py-3 hover:opacity-90">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/5 text-slate-300"><Mail className="h-4 w-4" /></span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-white">{m.name} <span className="font-normal text-slate-500">· {m.email}</span></p>
                      <p className="truncate text-xs text-slate-400">{m.service || 'General inquiry'}{m.budget ? ` · ${m.budget}` : ''}</p>
                    </div>
                    <div className="text-right">
                      <Badge color={m.status === 'unread' ? 'red' : m.status === 'replied' ? 'green' : 'slate'}>{m.status}</Badge>
                      <p className="mt-1 text-[11px] text-slate-500">{ago(m.createdAt)}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card className="p-5">
          <h2 className="mb-4 font-display text-lg font-bold text-white">Quick shortcuts</h2>
          <div className="space-y-2">
            {shortcuts.map((s) => (
              <Link key={s.href} href={s.href} className="flex items-center gap-3 rounded-xl border border-white/[0.07] px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-brand-500/40 hover:bg-white/[0.03]">
                <s.icon className="h-4 w-4 text-brand-300" /> {s.label} <ArrowRight className="ml-auto h-4 w-4 text-slate-500" />
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
