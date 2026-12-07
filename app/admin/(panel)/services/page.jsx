'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import clsx from 'clsx';
import { Plus, Pencil, Trash2, Layers } from 'lucide-react';
import { api, invalidate, setCached, useResource } from '@/lib/admin-client';
import { SERVICE_ICONS, slugify } from '@/lib/constants';
import { ServiceIcon, ACCENTS } from '@/components/icons';
import { Badge, Button, Card, ConfirmDialog, EmptyState, Field, Input, Modal, PageHeader, Skeleton, Textarea, Toggle, useToast } from '@/components/admin/ui';
import SortableList from '@/components/admin/SortableList';

const URL_KEY = '/api/admin/services';
const EMPTY = { title: '', slug: '', icon: 'Sparkles', summary: '', features: [], pricing: '', engagement: '', accent: 'violet', published: true };

export default function Page() {
  return <Suspense><ServicesPage /></Suspense>;
}

function ServicesPage() {
  const toast = useToast();
  const router = useRouter();
  const params = useSearchParams();
  const { data } = useResource(URL_KEY);
  const items = data?.items;
  const [edit, setEdit] = useState(null);
  const [del, setDel] = useState(null);
  useEffect(() => { if (params.get('new') === '1') { setEdit({ ...EMPTY }); router.replace('/admin/services'); } }, [params, router]);

  const update = (fn) => setCached(URL_KEY, (d) => ({ ...d, items: fn(d.items) }));
  const reorder = async (next) => {
    update(() => next);
    try { await api(`${URL_KEY}/reorder`, { method: 'POST', body: { ids: next.map((x) => x._id) } }); } catch (e) { toast.error(e.message); invalidate(URL_KEY); }
  };
  const quick = async (s, patch) => {
    update((l) => l.map((x) => (x._id === s._id ? { ...x, ...patch } : x)));
    try { await api(`${URL_KEY}/${s._id}`, { method: 'PATCH', body: patch }); } catch (e) { toast.error(e.message); invalidate(URL_KEY); }
  };
  const remove = async () => {
    await api(`${URL_KEY}/${del._id}`, { method: 'DELETE' });
    update((l) => l.filter((x) => x._id !== del._id));
    invalidate('/api/admin/stats');
    toast.success('Service deleted.');
    setDel(null);
  };

  return (
    <>
      <PageHeader title="Services" description="What you offer, in the order shown on the website. Drag to reorder."
        actions={<Button onClick={() => setEdit({ ...EMPTY })}><Plus className="h-4 w-4" /> Add service</Button>} />
      <Card>
        {!items ? <div className="space-y-2 p-4">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-16" />)}</div> : items.length === 0 ? (
          <EmptyState icon={Layers} title="No services" text="Add the services you want clients to hire you for." action={<Button onClick={() => setEdit({ ...EMPTY })}><Plus className="h-4 w-4" /> Add service</Button>} />
        ) : (
          <SortableList items={items} onReorder={reorder} render={(s) => (
            <>
              <span className={clsx('grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-white', (ACCENTS[s.accent] || ACCENTS.violet).icon)}><ServiceIcon name={s.icon} className="h-5 w-5" /></span>
              <button type="button" onClick={() => setEdit(s)} className="min-w-0 flex-1 text-left">
                <p className="truncate font-semibold text-white">{s.title}</p>
                <p className="truncate text-xs text-slate-500">{s.features.length} deliverables{s.pricing ? ` · ${s.pricing}` : ''}</p>
              </button>
              {!s.published && <Badge color="amber">Hidden</Badge>}
              <label className="hidden items-center gap-2 text-xs text-slate-400 sm:flex">Live<Toggle checked={s.published} onChange={(v) => quick(s, { published: v })} label="Published" /></label>
              <button type="button" onClick={() => setEdit(s)} className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white" aria-label="Edit"><Pencil className="h-4 w-4" /></button>
              <button type="button" onClick={() => setDel(s)} className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-rose-400" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
            </>
          )} />
        )}
      </Card>
      {edit && <ServiceEditor initial={edit} onClose={() => setEdit(null)} onSaved={(item, isNew) => { update((l) => (isNew ? [...l, item] : l.map((x) => (x._id === item._id ? item : x)))); invalidate('/api/admin/stats'); setEdit(null); }} />}
      <ConfirmDialog open={Boolean(del)} title="Delete service?" text={`“${del?.title}” will be removed from the website and the contact form.`} onConfirm={remove} onClose={() => setDel(null)} />
    </>
  );
}

function ServiceEditor({ initial, onClose, onSaved }) {
  const toast = useToast();
  const [s, setS] = useState({ ...initial, featuresText: (initial.features || []).join('\n') });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial._id));
  const set = (k, v) => setS((x) => ({ ...x, [k]: v }));
  const isNew = !initial._id;
  const save = async () => {
    setBusy(true);
    setErrors({});
    try {
      const body = { ...s, features: s.featuresText.split('\n').map((x) => x.trim()).filter(Boolean) };
      const r = await api(isNew ? URL_KEY : `${URL_KEY}/${s._id}`, { method: isNew ? 'POST' : 'PUT', body });
      toast.success(isNew ? 'Service added.' : 'Service updated.');
      onSaved(r.item, isNew);
    } catch (e) { setErrors(e.details || {}); toast.error(e.message); } finally { setBusy(false); }
  };
  return (
    <Modal open onClose={onClose} wide title={isNew ? 'Add service' : `Edit: ${initial.title}`}
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={save} loading={busy}>{isNew ? 'Create service' : 'Save changes'}</Button></>}>
      <div className="grid gap-6 md:grid-cols-[1fr_260px]">
        <div className="space-y-4">
          <Field label="Title" error={errors.title}><Input value={s.title} autoFocus maxLength={120} onChange={(e) => { set('title', e.target.value); if (!slugTouched) set('slug', slugify(e.target.value)); }} /></Field>
          <Field label="Slug" error={errors.slug}><Input value={s.slug} onChange={(e) => { setSlugTouched(true); set('slug', slugify(e.target.value)); }} /></Field>
          <Field label="Summary" hint={`${s.summary.length}/400`}><Textarea rows={3} value={s.summary} maxLength={400} onChange={(e) => set('summary', e.target.value)} /></Field>
          <Field label="Deliverables (one per line)"><Textarea rows={7} value={s.featuresText} onChange={(e) => set('featuresText', e.target.value)} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Pricing" hint="e.g. From $300 per workflow"><Input value={s.pricing} maxLength={80} onChange={(e) => set('pricing', e.target.value)} /></Field>
            <Field label="Engagement model" hint="e.g. Fixed price or monthly retainer"><Input value={s.engagement} maxLength={160} onChange={(e) => set('engagement', e.target.value)} /></Field>
          </div>
        </div>
        <div className="space-y-5">
          <div>
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">Icon</span>
            <div className="grid grid-cols-4 gap-2">
              {SERVICE_ICONS.map((n) => (
                <button key={n} type="button" onClick={() => set('icon', n)} title={n} aria-label={n} aria-pressed={s.icon === n}
                  className={clsx('grid aspect-square place-items-center rounded-xl border transition', s.icon === n ? 'border-brand-400 bg-brand-500/20 text-white' : 'border-white/10 text-slate-400 hover:text-white')}>
                  <ServiceIcon name={n} className="h-5 w-5" />
                </button>
              ))}
            </div>
          </div>
          <div>
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">Accent colour</span>
            <div className="flex gap-2">
              {Object.entries(ACCENTS).map(([k, a]) => (
                <button key={k} type="button" onClick={() => set('accent', k)} aria-label={k} aria-pressed={s.accent === k}
                  className={clsx('h-9 w-9 rounded-full bg-gradient-to-br ring-offset-2 ring-offset-ink-900 transition', a.icon, s.accent === k && 'ring-2 ring-white')} />
              ))}
            </div>
          </div>
          <label className="flex items-center justify-between rounded-xl border border-white/[0.07] p-4 text-sm text-slate-200">Visible on website<Toggle checked={s.published} onChange={(v) => set('published', v)} label="Published" /></label>
        </div>
      </div>
    </Modal>
  );
}
