'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import clsx from 'clsx';
import { Plus, Pencil, Trash2, ExternalLink, PenLine, Search } from 'lucide-react';
import { api, invalidate, setCached, useResource } from '@/lib/admin-client';
import { Badge, Button, Card, ConfirmDialog, EmptyState, Input, PageHeader, Skeleton, Toggle, useToast } from '@/components/admin/ui';

const KEY = '/api/admin/posts';
const fmt = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');

export default function BlogAdminPage() {
  const toast = useToast();
  const { data } = useResource(KEY);
  const [filter, setFilter] = useState('all');
  const [q, setQ] = useState('');
  const [del, setDel] = useState(null);
  const items = data?.items;
  const shown = useMemo(() => (items || []).filter((p) => (filter === 'all' || (filter === 'published' ? p.published : !p.published))
    && (!q || `${p.title} ${(p.tags || []).join(' ')}`.toLowerCase().includes(q.toLowerCase()))), [items, filter, q]);
  const counts = { all: items?.length || 0, published: items?.filter((p) => p.published).length || 0, drafts: items?.filter((p) => !p.published).length || 0 };

  const togglePublish = async (p, published) => {
    setCached(KEY, (d) => ({ ...d, items: d.items.map((x) => (x._id === p._id ? { ...x, published, publishedAt: published ? x.publishedAt || new Date().toISOString() : x.publishedAt } : x)) }));
    try {
      await api(`${KEY}/${p._id}`, { method: 'PATCH', body: { published } });
      toast.success(published ? 'Published — it is live on /blog.' : 'Moved to drafts.');
      invalidate('/api/admin/stats');
    } catch (e) { toast.error(e.message); invalidate(KEY); }
  };
  const remove = async () => {
    await api(`${KEY}/${del._id}`, { method: 'DELETE' });
    setCached(KEY, (d) => ({ ...d, items: d.items.filter((x) => x._id !== del._id) }));
    invalidate('/api/admin/stats');
    toast.success('Article deleted.');
    setDel(null);
  };

  return (
    <>
      <PageHeader title="Blog / Articles" description="Write in Markdown, save drafts, publish when ready."
        actions={<Link href="/admin/blog/new" className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 px-4 text-sm font-semibold text-white hover:brightness-110"><Plus className="h-4 w-4" /> New article</Link>} />
      <Card>
        <div className="flex flex-wrap items-center gap-2 border-b border-white/[0.07] p-3">
          <div className="flex rounded-xl bg-white/5 p-1">
            {[['all', 'All'], ['published', 'Published'], ['drafts', 'Drafts']].map(([id, label]) => (
              <button key={id} type="button" onClick={() => setFilter(id)} className={clsx('rounded-lg px-3 py-1.5 text-sm font-medium transition', filter === id ? 'bg-brand-600 text-white' : 'text-slate-400 hover:text-white')}>
                {label} <span className="opacity-60">{counts[id]}</span>
              </button>
            ))}
          </div>
          <div className="relative ml-auto w-full sm:w-64">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search title or tag" className="!pl-9" aria-label="Search articles" />
          </div>
        </div>
        {!items ? <div className="space-y-2 p-4">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-16" />)}</div> : shown.length === 0 ? (
          <EmptyState icon={PenLine} title={items.length ? 'No articles match' : 'No articles yet'} text={items.length ? 'Try another filter.' : 'Share what you know — articles help you rank on Google and win clients.'}
            action={!items.length && <Link href="/admin/blog/new" className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white"><Plus className="h-4 w-4" /> Write the first article</Link>} />
        ) : (
          <ul className="divide-y divide-white/[0.06]">
            {shown.map((p) => (
              <li key={p._id} className="flex items-center gap-3 px-3 py-3 sm:px-4">
                <div className="relative hidden h-12 w-20 shrink-0 overflow-hidden rounded-lg bg-ink-950 sm:block">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {p.coverImage && <img src={p.coverImage} alt="" className="h-full w-full object-cover" loading="lazy" />}
                </div>
                <Link href={`/admin/blog/${p._id}`} className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-white">{p.title}</p>
                  <p className="truncate text-xs text-slate-500">{p.published ? `Published ${fmt(p.publishedAt)}` : `Draft · edited ${fmt(p.updatedAt)}`} · {p.readingMinutes} min{(p.tags || []).length ? ` · ${p.tags.join(', ')}` : ''}</p>
                </Link>
                <Badge color={p.published ? 'green' : 'amber'}>{p.published ? 'Published' : 'Draft'}</Badge>
                <label className="hidden items-center gap-2 text-xs text-slate-400 md:flex" title="Published">Live<Toggle checked={p.published} onChange={(v) => togglePublish(p, v)} label="Published" /></label>
                {p.published && <a href={`/blog/${p.slug}`} target="_blank" rel="noopener noreferrer" className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white" aria-label="View on site"><ExternalLink className="h-4 w-4" /></a>}
                <Link href={`/admin/blog/${p._id}`} className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white" aria-label="Edit"><Pencil className="h-4 w-4" /></Link>
                <button type="button" onClick={() => setDel(p)} className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-rose-400" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <ConfirmDialog open={Boolean(del)} title="Delete article?" text={`“${del?.title}” will be removed${del?.published ? ' from your blog' : ''}. This cannot be undone.`} onConfirm={remove} onClose={() => setDel(null)} />
    </>
  );
}
