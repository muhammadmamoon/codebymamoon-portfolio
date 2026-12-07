'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import clsx from 'clsx';
import { Search, Mail, MessageCircle, Copy, Check, Trash2, Reply, MailOpen, Inbox, ChevronLeft, ChevronRight, CircleAlert, ArrowLeft } from 'lucide-react';
import { api, invalidate, setCached, useDebounced, useResource } from '@/lib/admin-client';
import { Badge, Button, Card, ConfirmDialog, EmptyState, Input, PageHeader, Skeleton, useToast } from '@/components/admin/ui';

const TABS = [['all', 'All'], ['unread', 'Unread'], ['read', 'Read'], ['replied', 'Replied']];
const fmt = (d) => new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export default function Page() {
  return <Suspense><MessagesPage /></Suspense>;
}

function MessagesPage() {
  const toast = useToast();
  const params = useSearchParams();
  const [status, setStatus] = useState('all');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const dq = useDebounced(q, 300);
  const key = `/api/admin/messages?status=${status}&page=${page}${dq ? `&q=${encodeURIComponent(dq)}` : ''}`;
  const { data } = useResource(key);
  const [openId, setOpenId] = useState(params.get('open'));
  const [selected, setSelected] = useState([]);
  const [confirm, setConfirm] = useState(null);
  const [copied, setCopied] = useState('');

  useEffect(() => { setPage(1); setSelected([]); }, [status, dq]);
  const items = data?.items;
  const open = useMemo(() => items?.find((m) => m._id === openId) || null, [items, openId]);

  const patchLocal = (ids, patch) => setCached(key, (d) => ({ ...d, items: d.items.map((m) => (ids.includes(m._id) ? { ...m, ...patch } : m)) }));
  const refreshCounts = () => { invalidate('/api/admin/stats'); invalidate('/api/admin/messages'); };

  const setMsgStatus = async (m, s) => {
    patchLocal([m._id], { status: s });
    try { await api(`/api/admin/messages/${m._id}`, { method: 'PATCH', body: { status: s } }); refreshCounts(); } catch (e) { toast.error(e.message); }
  };
  // Opening an unread message marks it as read.
  useEffect(() => { if (open && open.status === 'unread') setMsgStatus(open, 'read'); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [open?._id]);

  const bulk = async (action) => {
    try {
      await api('/api/admin/messages/bulk', { method: 'POST', body: { ids: selected, action } });
      toast.success(action === 'delete' ? `${selected.length} deleted.` : `${selected.length} marked ${action}.`);
      if (action === 'delete' && selected.includes(openId)) setOpenId(null);
      setSelected([]);
      refreshCounts();
    } catch (e) { toast.error(e.message); }
  };
  const remove = async (m) => {
    await api(`/api/admin/messages/${m._id}`, { method: 'DELETE' });
    setCached(key, (d) => ({ ...d, items: d.items.filter((x) => x._id !== m._id), total: d.total - 1 }));
    setOpenId(null);
    refreshCounts();
    toast.success('Message deleted.');
  };
  const copy = async (text, what) => {
    try { await navigator.clipboard.writeText(text); setCopied(what); setTimeout(() => setCopied(''), 1500); } catch { toast.error('Copy failed.'); }
  };
  const wa = (phone) => `https://wa.me/${phone.replace(/[^\d]/g, '')}`;

  return (
    <>
      <PageHeader title="Inbox" description={data ? `${data.unread} unread · ${data.total} in this view` : 'Contact form submissions'} />
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 border-b border-white/[0.07] p-3">
          <div className="flex rounded-xl bg-white/5 p-1">
            {TABS.map(([id, label]) => (
              <button key={id} type="button" onClick={() => setStatus(id)} className={clsx('rounded-lg px-3 py-1.5 text-sm font-medium transition', status === id ? 'bg-brand-600 text-white' : 'text-slate-400 hover:text-white')}>
                {label}{id === 'unread' && data?.unread ? <span className="ml-1.5 rounded-full bg-flare-500 px-1.5 text-[10px] font-bold text-white">{data.unread}</span> : null}
              </button>
            ))}
          </div>
          <div className="relative ml-auto w-full sm:w-64">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email, text" className="!pl-9" aria-label="Search messages" />
          </div>
        </div>
        {selected.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-b border-white/[0.07] bg-brand-500/10 px-4 py-2 text-sm">
            <span className="font-semibold text-white">{selected.length} selected</span>
            <Button size="sm" variant="secondary" onClick={() => bulk('read')}>Mark read</Button>
            <Button size="sm" variant="secondary" onClick={() => bulk('unread')}>Mark unread</Button>
            <Button size="sm" variant="secondary" onClick={() => bulk('replied')}>Mark replied</Button>
            <Button size="sm" variant="danger" onClick={() => setConfirm({ bulk: true })}>Delete</Button>
            <button type="button" onClick={() => setSelected([])} className="ml-auto text-xs text-slate-400 hover:text-white">Clear</button>
          </div>
        )}
        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div className={clsx('border-white/[0.07] lg:border-r', open && 'hidden lg:block')}>
            {!items ? <div className="space-y-2 p-3">{[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-16" />)}</div> : items.length === 0 ? (
              <EmptyState icon={Inbox} title={q ? 'No matches' : 'No messages here'} text={q ? 'Try another search.' : 'New inquiries from your contact form will appear here.'} />
            ) : (
              <ul className="max-h-[70vh] divide-y divide-white/[0.06] overflow-y-auto">
                {items.map((m) => (
                  <li key={m._id} className={clsx('flex items-start gap-3 px-3 py-3 transition', openId === m._id ? 'bg-brand-500/10' : 'hover:bg-white/[0.03]')}>
                    <input type="checkbox" className="mt-1.5 h-4 w-4 accent-brand-500" checked={selected.includes(m._id)} onChange={(e) => setSelected((s) => (e.target.checked ? [...s, m._id] : s.filter((x) => x !== m._id)))} aria-label={`Select message from ${m.name}`} />
                    <button type="button" onClick={() => setOpenId(m._id)} className="min-w-0 flex-1 text-left">
                      <div className="flex items-center gap-2">
                        {m.status === 'unread' && <span className="h-2 w-2 shrink-0 rounded-full bg-flare-500" aria-label="Unread" />}
                        <p className={clsx('truncate text-sm', m.status === 'unread' ? 'font-bold text-white' : 'font-medium text-slate-200')}>{m.name}</p>
                        <span className="ml-auto shrink-0 text-[11px] text-slate-500">{new Date(m.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
                      </div>
                      <p className="truncate text-xs text-slate-400">{m.service || 'General inquiry'}{m.budget ? ` · ${m.budget}` : ''}</p>
                      <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">{m.details}</p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {data && data.pages > 1 && (
              <div className="flex items-center justify-between border-t border-white/[0.07] px-3 py-2 text-xs text-slate-400">
                <span>Page {data.page} of {data.pages}</span>
                <div className="flex gap-1">
                  <Button size="sm" variant="ghost" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} aria-label="Previous page"><ChevronLeft className="h-4 w-4" /></Button>
                  <Button size="sm" variant="ghost" disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)} aria-label="Next page"><ChevronRight className="h-4 w-4" /></Button>
                </div>
              </div>
            )}
          </div>
          <div className={clsx(!open && 'hidden lg:block')}>
            {!open ? (
              <EmptyState icon={MailOpen} title="Select a message" text="Click a message to read it, reply, copy contact details or mark it as replied." />
            ) : (
              <div className="p-5 sm:p-6">
                <button type="button" onClick={() => setOpenId(null)} className="mb-4 inline-flex items-center gap-1 text-sm text-slate-400 hover:text-white lg:hidden"><ArrowLeft className="h-4 w-4" /> Back</button>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-xl font-bold text-white">{open.name}</h2>
                    <p className="text-xs text-slate-500">{fmt(open.createdAt)}</p>
                  </div>
                  <Badge color={open.status === 'unread' ? 'red' : open.status === 'replied' ? 'green' : 'slate'}>{open.status}</Badge>
                </div>
                <dl className="mt-5 grid gap-3 sm:grid-cols-2">
                  <Detail label="Email" value={open.email} action={<CopyBtn on={() => copy(open.email, 'email')} done={copied === 'email'} />} />
                  <Detail label="Phone / WhatsApp" value={open.phone || '—'} action={open.phone && <CopyBtn on={() => copy(open.phone, 'phone')} done={copied === 'phone'} />} />
                  <Detail label="Service" value={open.service || '—'} />
                  <Detail label="Budget" value={open.budget || '—'} />
                </dl>
                <div className="mt-5 whitespace-pre-wrap rounded-2xl bg-ink-950/60 p-4 text-sm leading-relaxed text-slate-200">{open.details}</div>
                {!open.emailSent && open.emailError && (
                  <p className="mt-3 flex items-start gap-2 text-xs text-amber-300"><CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Email alert was not sent: {open.emailError}</p>
                )}
                <div className="mt-6 flex flex-wrap gap-2">
                  <a href={`mailto:${open.email}?subject=${encodeURIComponent('Re: your project inquiry — CodeByMamoon')}`} onClick={() => setMsgStatus(open, 'replied')} className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 px-4 text-sm font-semibold text-white hover:brightness-110"><Reply className="h-4 w-4" /> Reply by email</a>
                  {open.phone && <a href={wa(open.phone)} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-500"><MessageCircle className="h-4 w-4" /> WhatsApp</a>}
                  {open.status !== 'replied' ? <Button variant="secondary" onClick={() => setMsgStatus(open, 'replied')}><Check className="h-4 w-4" /> Mark replied</Button> : <Button variant="secondary" onClick={() => setMsgStatus(open, 'read')}>Mark not replied</Button>}
                  <Button variant="secondary" onClick={() => { setMsgStatus(open, 'unread'); setOpenId(null); }}><Mail className="h-4 w-4" /> Mark unread</Button>
                  <Button variant="ghost" onClick={() => setConfirm({ msg: open })} className="hover:!text-rose-400"><Trash2 className="h-4 w-4" /> Delete</Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>
      <ConfirmDialog open={Boolean(confirm)} title={confirm?.bulk ? `Delete ${selected.length} messages?` : 'Delete this message?'} text="Deleted messages cannot be recovered."
        onConfirm={async () => { if (confirm.bulk) await bulk('delete'); else await remove(confirm.msg); setConfirm(null); }} onClose={() => setConfirm(null)} />
    </>
  );
}

function Detail({ label, value, action }) {
  return (
    <div className="rounded-xl border border-white/[0.07] px-3 py-2.5">
      <dt className="text-[11px] uppercase tracking-wider text-slate-500">{label}</dt>
      <dd className="mt-0.5 flex items-center justify-between gap-2 break-words text-sm font-medium text-white [overflow-wrap:anywhere]">{value}{action}</dd>
    </div>
  );
}
const CopyBtn = ({ on, done }) => (
  <button type="button" onClick={on} className="shrink-0 rounded-md p-1 text-slate-400 hover:bg-white/10 hover:text-white" aria-label="Copy">{done ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}</button>
);
